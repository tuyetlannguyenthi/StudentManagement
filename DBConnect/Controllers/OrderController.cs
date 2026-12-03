using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using DBConnect.Services;

namespace DBConnect.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly N8nWebhookClient _n8nWebhookClient;

        public OrderController(AppDbContext context, N8nWebhookClient n8nWebhookClient)
        {
            _context = context;
            _n8nWebhookClient = n8nWebhookClient;
        }

        // Get all orders
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetAll()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .AsNoTracking()
                .ToListAsync();

            return Ok(orders);
        }

        // Get order by ID
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Order>> Get(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .AsNoTracking()
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            return Ok(order);
        }

        // Create an order from server-side prices and stock.
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<Order>> Create([FromBody] CreateOrderRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (request.Items == null || request.Items.Count == 0)
                return BadRequest("Order must contain at least one item.");

            var userIdValue = User.FindFirstValue("id");
            if (!int.TryParse(userIdValue, out var userId))
                return Unauthorized();

            var paymentMethod = request.PaymentMethod.Trim().ToUpperInvariant();
            if (paymentMethod != "COD" && paymentMethod != "VNPAY")
                return BadRequest("Unsupported payment method.");

            var requestedItems = request.Items
                .GroupBy(item => item.ProductId)
                .Select(group => new { ProductId = group.Key, Quantity = group.Sum(item => item.Quantity) })
                .ToList();

            if (requestedItems.Any(item => item.ProductId <= 0 || item.Quantity <= 0))
                return BadRequest("Product IDs and quantities must be positive.");

            await using var tx = await _context.Database.BeginTransactionAsync();

            try
            {
                var productIds = requestedItems.Select(item => item.ProductId).ToList();
                var products = await _context.Products
                    .AsNoTracking()
                    .Where(product => productIds.Contains(product.Id) && product.Status == 1)
                    .ToDictionaryAsync(product => product.Id);

                if (products.Count != productIds.Count)
                    return BadRequest("One or more products are unavailable.");

                var orderDetails = new List<OrderDetail>();
                decimal subtotal = 0;
                foreach (var item in requestedItems)
                {
                    var product = products[item.ProductId];
                    var expectedPrice = request.Items
                        .Where(requested => requested.ProductId == item.ProductId)
                        .Select(requested => requested.ExpectedUnitPrice)
                        .FirstOrDefault(price => price.HasValue);
                    if (expectedPrice.HasValue && expectedPrice.Value != product.Price)
                        return Conflict($"The price of {product.Name} has changed. Refresh the cart and try again.");

                    var stockUpdated = await _context.Products
                        .Where(current => current.Id == item.ProductId &&
                                          current.Status == 1 &&
                                          current.Quantity >= item.Quantity)
                        .ExecuteUpdateAsync(update => update
                            .SetProperty(current => current.Quantity, current => current.Quantity - item.Quantity));

                    if (stockUpdated == 0)
                        return Conflict($"Not enough stock for product {product.Name}.");

                    orderDetails.Add(new OrderDetail
                    {
                        ProductId = product.Id,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price
                    });
                    subtotal += item.Quantity * product.Price;
                }

                var shippingFee = subtotal >= 500000m ? 0m : 30000m;
                var order = new Order
                {
                    UserId = userId,
                    RecipientName = request.RecipientName.Trim(),
                    RecipientPhone = request.RecipientPhone.Trim(),
                    ShippingAddress = request.ShippingAddress.Trim(),
                    ShippingCity = request.ShippingCity.Trim(),
                    RecipientEmail = string.IsNullOrWhiteSpace(request.RecipientEmail)
                        ? null
                        : request.RecipientEmail.Trim(),
                    Note = string.IsNullOrWhiteSpace(request.Note) ? null : request.Note.Trim(),
                    PaymentMethod = paymentMethod,
                    PaymentStatus = "Pending",
                    ShippingFee = shippingFee,
                    Total = subtotal + shippingFee,
                    OrderDetails = orderDetails
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                await tx.CommitAsync();

                await _n8nWebhookClient.SendEventAsync("order.created", new
                {
                    orderId = order.Id,
                    order.Total,
                    order.Status,
                    order.PaymentMethod,
                    order.PaymentStatus,
                    items = orderDetails.Select(item => new { item.ProductId, item.Quantity })
                });

                return CreatedAtAction(nameof(Get), new { id = order.Id }, order);
            }
            catch (DbUpdateException)
            {
                await tx.RollbackAsync();
                throw;
            }
        }

        // Delete order
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            if (!string.Equals(order.Status, "Pending", StringComparison.OrdinalIgnoreCase) ||
                !string.Equals(order.PaymentStatus, "Pending", StringComparison.OrdinalIgnoreCase))
                return Conflict("Only unpaid pending orders can be deleted.");

            await using var tx = await _context.Database.BeginTransactionAsync();
            foreach (var item in order.OrderDetails)
            {
                await _context.Products
                    .Where(product => product.Id == item.ProductId)
                    .ExecuteUpdateAsync(update => update
                        .SetProperty(product => product.Quantity, product => product.Quantity + item.Quantity));
            }

            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();
            await tx.CommitAsync();

            return NoContent();
        }

        // Orders by user
        [HttpGet("user/{userId}")]
        public async Task<ActionResult<IEnumerable<Order>>> GetByUser(int userId)
        {
            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.OrderDetails)
                .ThenInclude(od => od.Product)
                .AsNoTracking()
                .ToListAsync();

            return Ok(orders);
        }

        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] StatusUpdateDto dto)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null) return NotFound();

            var currentStatus = order.Status.Trim().ToLowerInvariant() switch
            {
                "processing" => "pending",
                "shipped" => "shipping",
                _ => order.Status.Trim().ToLowerInvariant()
            };
            var requestedStatus = dto.Status?.Trim().ToLowerInvariant();
            var isCancellation = requestedStatus == "cancelled";
            var validTransition = currentStatus switch
            {
                "pending" => requestedStatus is "shipping" or "cancelled",
                "shipping" => requestedStatus == "completed",
                _ => false
            };

            if (!validTransition)
                return Conflict($"Order cannot transition from {currentStatus} to {dto.Status}.");

            if (isCancellation &&
                !string.Equals(order.PaymentStatus, "Pending", StringComparison.OrdinalIgnoreCase))
                return Conflict("A paid order cannot be cancelled without a refund.");

            await using var tx = await _context.Database.BeginTransactionAsync();
            if (isCancellation)
            {
                var details = await _context.OrderDetails
                    .Where(detail => detail.OrderId == order.Id)
                    .AsNoTracking()
                    .ToListAsync();

                foreach (var detail in details)
                {
                    await _context.Products
                        .Where(product => product.Id == detail.ProductId)
                        .ExecuteUpdateAsync(update => update
                            .SetProperty(product => product.Quantity, product => product.Quantity + detail.Quantity));
                }
            }

            order.Status = requestedStatus == "shipping" ? "Shipping" :
                requestedStatus == "completed" ? "Completed" : "Cancelled";
            if (requestedStatus == "completed" &&
                string.Equals(order.PaymentMethod, "COD", StringComparison.OrdinalIgnoreCase))
                order.PaymentStatus = "Paid";
            await _context.SaveChangesAsync();
            await tx.CommitAsync();

            await _n8nWebhookClient.SendEventAsync("order.status_changed", new
            {
                orderId = order.Id,
                order.Status,
                order.PaymentMethod,
                order.PaymentStatus
            });

            return NoContent();
        }
    }

    public class StatusUpdateDto
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }

    public class CreateOrderRequest
    {
        [Required, MinLength(1)]
        public List<CreateOrderItemRequest> Items { get; set; } = new();

        [Required, StringLength(100)]
        public string RecipientName { get; set; } = string.Empty;

        [Required, Phone, StringLength(20)]
        public string RecipientPhone { get; set; } = string.Empty;

        [Required, StringLength(500)]
        public string ShippingAddress { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string ShippingCity { get; set; } = string.Empty;

        [EmailAddress, StringLength(100)]
        public string? RecipientEmail { get; set; }

        [StringLength(500)]
        public string? Note { get; set; }

        [Required]
        public string PaymentMethod { get; set; } = string.Empty;
    }

    public class CreateOrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Range(0, double.MaxValue)]
        public decimal? ExpectedUnitPrice { get; set; }
    }
}