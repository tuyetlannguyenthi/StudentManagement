using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DBConnect.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RarityController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RarityController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _context.Rarities
                .AsNoTracking()
                .ToListAsync();

            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var item = await _context.Rarities
                .Include(r => r.Products)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (item == null) return NotFound();

            return Ok(item);
        }

        [HttpPost]
        public async Task<IActionResult> Create(Rarity model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            if (string.IsNullOrWhiteSpace(model.Name)) return BadRequest("Tên độ hiếm là bắt buộc.");
            _context.Rarities.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Rarity model)
        {
            var item = await _context.Rarities.FindAsync(id);
            if (item == null) return NotFound();
            if (string.IsNullOrWhiteSpace(model.Name)) return BadRequest("Tên độ hiếm là bắt buộc.");

            item.Name = model.Name;
            item.Level = model.Level;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.Rarities
                .Include(r => r.Products)
                .FirstOrDefaultAsync(r => r.Id == id);
            if (item == null) return NotFound();
            if (item.Products != null && item.Products.Any())
                return BadRequest("Không thể xóa độ hiếm đang có sản phẩm.");

            _context.Rarities.Remove(item);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}