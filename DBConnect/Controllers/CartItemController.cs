using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DBConnect.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CartItemController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CartItemController(AppDbContext context)
        {
            _context = context;
        }

        // Add or increase item in cart
        [HttpPost]
        public async Task<IActionResult> AddItem([FromBody] CartItem item)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (item.Quantity <= 0)
                return BadRequest("Quantity must be greater than 0");

            var cartExists = await _context.Carts.AnyAsync(c => c.Id == item.CartId);
            if (!cartExists)
                return BadRequest("Cart does not exist");

            var product = await _context.Products.FindAsync(item.ProductId);
            if (product == null)
                return BadRequest("Product does not exist");

            // If not enough stock, reject
            if (product.Quantity < item.Quantity)
                return BadRequest("Not enough stock for the product");

            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(i => i.CartId == item.CartId && i.ProductId == item.ProductId);

            if (existingItem != null)
            {
                var nextQty = existingItem.Quantity + item.Quantity;
                if (product.Quantity < nextQty)
                    return BadRequest("Not enough stock for the product");
                existingItem.Quantity = nextQty;
            }
            else
            {
                _context.CartItems.Add(item);
            }

            await _context.SaveChangesAsync();

            return Ok(item);
        }

        // Update quantity
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuantity(int id, [FromBody] CartItem updatedItem)
        {
            if (id != updatedItem.Id)
                return BadRequest("Id mismatch");

            var item = await _context.CartItems.FindAsync(id);
            if (item == null)
                return NotFound();

            if (updatedItem.Quantity <= 0)
                return BadRequest("Quantity must be greater than 0");

            var product = await _context.Products.FindAsync(item.ProductId);
            if (product == null)
                return BadRequest("Product does not exist");
            if (updatedItem.Quantity > product.Quantity)
                return BadRequest("Not enough stock for the product");

            item.Quantity = updatedItem.Quantity;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // Delete 1 item
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.CartItems.FindAsync(id);

            if (item == null)
                return NotFound();

            _context.CartItems.Remove(item);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // Get items by cart
        [HttpGet("cart/{cartId}")]
        public async Task<IActionResult> GetByCart(int cartId)
        {
            var items = await _context.CartItems
                .Where(i => i.CartId == cartId)
                .Include(i => i.Product)
                .AsNoTracking()
                .ToListAsync();

            return Ok(items);
        }

        // Increase quantity +1
        [HttpPut("increase/{id}")]
        public async Task<IActionResult> Increase(int id)
        {
            var item = await _context.CartItems.FindAsync(id);

            if (item == null)
                return NotFound();

            var product = await _context.Products.FindAsync(item.ProductId);
            if (product == null)
                return BadRequest("Product does not exist");
            if (item.Quantity + 1 > product.Quantity)
                return BadRequest("Not enough stock for the product");

            item.Quantity += 1;
            await _context.SaveChangesAsync();

            return Ok(item);
        }

        // Decrease quantity -1 (delete when <= 0)
        [HttpPut("decrease/{id}")]
        public async Task<IActionResult> Decrease(int id)
        {
            var item = await _context.CartItems.FindAsync(id);

            if (item == null)
                return NotFound();

            item.Quantity -= 1;

            if (item.Quantity <= 0)
            {
                _context.CartItems.Remove(item);
                await _context.SaveChangesAsync();
                return NoContent();
            }

            await _context.SaveChangesAsync();

            return Ok(item);
        }
    }
}