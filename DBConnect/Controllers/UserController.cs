using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
namespace DBConnect.Controllers
{

    // Class DTO để trả về dữ liệu rút gọn
    public class UserDto
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? FullName { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
    }

    // Class Request để nhận dữ liệu từ Swagger (chỉ các trường cần thiết)
    public class CreateUserRequest
    {
        [Required, StringLength(50)]
        public string Username { get; set; } = string.Empty;

        [Required, EmailAddress, StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required, MinLength(8)]
        public string Password { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Phone, StringLength(20)]
        public string? PhoneNumber { get; set; }

        [StringLength(500)]
        public string? Address { get; set; }
    }

    public class UpdateUserRequest
    {
        [Required]
        public int Id { get; set; }

        [Required, StringLength(50)]
        public string Username { get; set; } = string.Empty;

        [Required, EmailAddress, StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Phone, StringLength(20)]
        public string? PhoneNumber { get; set; }

        [StringLength(500)]
        public string? Address { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly PasswordHasher<User> _passwordHasher = new();

        public UserController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetAll()
        {
            var users = await _context.Users
                .AsNoTracking()
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    FullName = u.FullName,
                    PhoneNumber = _context.Addresses
                        .Where(a => a.UserId == u.Id && a.IsDefault)
                        .Select(a => a.PhoneNumber)
                        .FirstOrDefault(),
                    Address = _context.Addresses
                        .Where(a => a.UserId == u.Id && a.IsDefault)
                        .Select(a => a.DetailAddress)
                        .FirstOrDefault()
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<UserDto>> Get(int id)
        {
            var user = await _context.Users
                .AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    FullName = u.FullName,
                    PhoneNumber = _context.Addresses
                        .Where(a => a.UserId == u.Id && a.IsDefault)
                        .Select(a => a.PhoneNumber)
                        .FirstOrDefault(),
                    Address = _context.Addresses
                        .Where(a => a.UserId == u.Id && a.IsDefault)
                        .Select(a => a.DetailAddress)
                        .FirstOrDefault()
                })
                .FirstOrDefaultAsync();
            return user == null ? NotFound() : Ok(user);
        }
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.Username == dto.Username);

            if (user == null)
                return Unauthorized("Sai tài khoản hoặc mật khẩu");

            var passwordVerification = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password);
            if (passwordVerification == PasswordVerificationResult.Failed)
            {
                if (!string.Equals(user.PasswordHash, dto.Password, StringComparison.Ordinal))
                    return Unauthorized("Sai tài khoản hoặc mật khẩu");

                user.PasswordHash = _passwordHasher.HashPassword(user, dto.Password);
                await _context.SaveChangesAsync();
            }
            else if (passwordVerification == PasswordVerificationResult.SuccessRehashNeeded)
            {
                user.PasswordHash = _passwordHasher.HashPassword(user, dto.Password);
                await _context.SaveChangesAsync();
            }

            var secretKey = _configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(secretKey))
                return Problem("JWT signing key is not configured.", statusCode: StatusCodes.Status500InternalServerError);
            var key = Encoding.UTF8.GetBytes(secretKey);

            var tokenHandler = new JwtSecurityTokenHandler();
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
            new Claim("id", user.Id.ToString()),
            new Claim("username", user.Username),
            new Claim(ClaimTypes.Name, user.FullName ?? "")
        }),
                Expires = DateTime.UtcNow.AddHours(2),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);

            return Ok(new
            {
                token = tokenHandler.WriteToken(token),
                user = new
                {
                    user.Id,
                    user.Username,
                    user.FullName
                }
            });
        }

        [HttpPost]
        public async Task<ActionResult<UserDto>> Create([FromBody] CreateUserRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Password) ||
                string.IsNullOrWhiteSpace(request.FullName))
                return BadRequest("Username, Email và Password là bắt buộc.");

            var username = request.Username.Trim();
            var email = request.Email.Trim();
            var existed = await _context.Users.AnyAsync(u =>
                u.Username == username || u.Email == email);
            if (existed) return Conflict("Username hoặc Email đã tồn tại.");

            var user = new User
            {
                Username = username,
                Email = email,
                FullName = request.FullName.Trim()
            };
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            if (!string.IsNullOrWhiteSpace(request.PhoneNumber) || !string.IsNullOrWhiteSpace(request.Address))
            {
                _context.Addresses.Add(new Address
                {
                    UserId = user.Id,
                    FullName = user.FullName ?? user.Username,
                    PhoneNumber = request.PhoneNumber?.Trim() ?? string.Empty,
                    DetailAddress = request.Address?.Trim() ?? string.Empty,
                    IsDefault = true
                });
                await _context.SaveChangesAsync();
            }

            return Ok(new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                FullName = user.FullName,
                PhoneNumber = request.PhoneNumber,
                Address = request.Address
            });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest updated)
        {
            if (id != updated.Id) return BadRequest();

            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            user.Username = updated.Username;
            user.Email = updated.Email;
            user.FullName = updated.FullName;

            var defaultAddress = await _context.Addresses
                .FirstOrDefaultAsync(address => address.UserId == id && address.IsDefault);
            if (defaultAddress == null &&
                (!string.IsNullOrWhiteSpace(updated.PhoneNumber) || !string.IsNullOrWhiteSpace(updated.Address)))
            {
                defaultAddress = new Address { UserId = id, IsDefault = true };
                _context.Addresses.Add(defaultAddress);
            }

            if (defaultAddress != null)
            {
                defaultAddress.FullName = updated.FullName.Trim();
                defaultAddress.PhoneNumber = updated.PhoneNumber?.Trim() ?? string.Empty;
                defaultAddress.DetailAddress = updated.Address?.Trim() ?? string.Empty;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}