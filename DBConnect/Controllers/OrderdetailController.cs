using System.Threading.Tasks;
using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DBConnect.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrderDetailController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrderDetailController(AppDbContext context)
        {
            _context = context;
        }

        // ✅ Lấy chi tiết
        [HttpGet("{id:int}")]
        public async Task<ActionResult<OrderDetail>> Get(int id)
        {
            var od = await _context.OrderDetails
                .Include(d => d.Product)
                .AsNoTracking()
                .FirstOrDefaultAsync(d => d.Id == id);

            if (od == null)
                return NotFound();

            return Ok(od);
        }

        // ✅ Update số lượng (AN TOÀN)
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] OrderDetail updated)
        {
            if (id != updated.Id)
                return BadRequest("Id mismatch");

            var detail = await _context.OrderDetails
                .Include(d => d.Product)
                .Include(d => d.Order)
                .FirstOrDefaultAsync(d => d.Id == id);

            if (detail == null)
                return NotFound();

            if (detail.Order == null ||
                !string.Equals(detail.Order.Status, "Pending", StringComparison.OrdinalIgnoreCase) ||
                !string.Equals(detail.Order.PaymentStatus, "Pending", StringComparison.OrdinalIgnoreCase))
                return Conflict("Only pending unpaid orders can be changed.");

            if (updated.Quantity <= 0)
                return BadRequest("Quantity must be greater than 0");

            var product = await _context.Products.FindAsync(detail.ProductId);
            if (product == null)
                return BadRequest("Product not found");

            // 👉 hoàn lại kho cũ
            product.Quantity += detail.Quantity;

            // 👉 check kho đủ không
            if (product.Quantity < updated.Quantity)
                return BadRequest("Not enough stock");

            // 👉 trừ kho mới
            product.Quantity -= updated.Quantity;

            // 👉 update quantity
            detail.Quantity = updated.Quantity;

            // 👉 update total order
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefaultAsync(o => o.Id == detail.OrderId);

            if (order != null)
            {
                var orderDetails = await _context.OrderDetails
                    .Where(d => d.OrderId == detail.OrderId)
                    .ToListAsync();

                var subtotal = orderDetails.Sum(d => d.Quantity * d.UnitPrice);
                order.ShippingFee = subtotal >= 500000m ? 0m : 30000m;
                order.Total = subtotal + order.ShippingFee;
            }

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ✅ Xóa item khỏi order
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var detail = await _context.OrderDetails
                .Include(d => d.Product)
                .Include(d => d.Order)
                .FirstOrDefaultAsync(d => d.Id == id);

            if (detail == null)
                return NotFound();

            if (detail.Order == null ||
                !string.Equals(detail.Order.Status, "Pending", StringComparison.OrdinalIgnoreCase) ||
                !string.Equals(detail.Order.PaymentStatus, "Pending", StringComparison.OrdinalIgnoreCase))
                return Conflict("Only pending unpaid orders can be changed.");

            var remainingItems = await _context.OrderDetails.CountAsync(d => d.OrderId == detail.OrderId);
            if (remainingItems <= 1)
                return Conflict("An order must contain at least one item.");

            // 👉 hoàn lại kho
            if (detail.Product != null)
            {
                detail.Product.Quantity += detail.Quantity;
            }

            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefaultAsync(o => o.Id == detail.OrderId);

            _context.OrderDetails.Remove(detail);

            // 👉 update total
            if (order != null)
            {
                var subtotal = order.OrderDetails
                    .Where(d => d.Id != id)
                    .Sum(d => d.Quantity * d.UnitPrice);
                order.ShippingFee = subtotal >= 500000m ? 0m : 30000m;
                order.Total = subtotal + order.ShippingFee;
            }

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}