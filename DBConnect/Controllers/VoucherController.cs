using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace DBConnect.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VoucherController : ControllerBase
    {
        private readonly AppDbContext _context;

        public VoucherController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _context.Vouchers.ToListAsync());

        [HttpPost]
        public async Task<IActionResult> Create(Voucher v)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            if (string.IsNullOrWhiteSpace(v.Code)) return BadRequest("Code là bắt buộc.");
            _context.Vouchers.Add(v);
            await _context.SaveChangesAsync();
            return Ok(v);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, Voucher model)
        {
            var v = await _context.Vouchers.FindAsync(id);
            if (v == null) return NotFound();
            if (string.IsNullOrWhiteSpace(model.Code)) return BadRequest("Code là bắt buộc.");

            v.Code = model.Code;
            v.DiscountValue = model.DiscountValue;
            v.IsPercentage = model.IsPercentage;
            v.ExpiryDate = model.ExpiryDate;
            v.UsageLimit = model.UsageLimit;
            v.IsActive = model.IsActive;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var v = await _context.Vouchers.FindAsync(id);
            if (v == null) return NotFound();

            _context.Vouchers.Remove(v);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
