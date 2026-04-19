using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DBConnect.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AddressController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AddressController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetByUser(int userId)
        {
            var addresses = await _context.Addresses
                .Where(a => a.UserId == userId)
                .AsNoTracking()
                .ToListAsync();

            return Ok(addresses);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Address a)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // ensure user exists
            var userExists = await _context.Users.AnyAsync(u => u.Id == a.UserId);
            if (!userExists)
                return BadRequest("User not found.");

            // if new address is default, unset others for this user
            if (a.IsDefault)
            {
                var otherDefaults = await _context.Addresses
                    .Where(x => x.UserId == a.UserId && x.IsDefault)
                    .ToListAsync();

                foreach (var od in otherDefaults)
                {
                    od.IsDefault = false;
                }
            }

            _context.Addresses.Add(a);
            await _context.SaveChangesAsync();

            // Return created addresses for the user (GetByUser returns list)
            return CreatedAtAction(nameof(GetByUser), new { userId = a.UserId }, a);
        }
    }
}
