using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DBConnect.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductImageController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductImageController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/productimage/product/1
        [HttpGet("product/{productId}")]
        public async Task<IActionResult> GetByProduct(int productId)
        {
            var images = await _context.ProductImages
                .Where(i => i.ProductId == productId)
                .ToListAsync();

            return Ok(images);
        }

        // POST: api/productimage
        [HttpPost]
        public async Task<IActionResult> Create(ProductImage img)
        {
            _context.ProductImages.Add(img);
            await _context.SaveChangesAsync();
            return Ok(img);
        }

        // POST: api/productimage/upload
        [HttpPost("upload")]
        public async Task<IActionResult> Upload([FromForm] UploadProductImageRequest request)
        {
            if (request == null || request.File == null || request.File.Length == 0)
                return BadRequest("No file");

            if (request.ProductId <= 0)
                return BadRequest("ProductId không hợp lệ");

            var productExists = await _context.Products
                .AnyAsync(p => p.Id == request.ProductId);

            if (!productExists)
                return BadRequest("ProductId không tồn tại");

            var fileName = Guid.NewGuid() + Path.GetExtension(request.File.FileName);

            var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/images");

            if (!Directory.Exists(uploadPath))
                Directory.CreateDirectory(uploadPath);

            var filePath = Path.Combine(uploadPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await request.File.CopyToAsync(stream);
            }

            var img = new ProductImage
            {
                Url = "/images/" + fileName,
                ProductId = request.ProductId,
                IsMain = false
            };

            _context.ProductImages.Add(img);
            await _context.SaveChangesAsync();

            return Ok(img);
        }
        [HttpPut("set-main/{id}")]
        public async Task<IActionResult> SetMain(int id)
        {
            var img = await _context.ProductImages.FirstOrDefaultAsync(x => x.Id == id);
            if (img == null) return NotFound();

            var oldMain = await _context.ProductImages
                .Where(x => x.ProductId == img.ProductId && x.IsMain)
                .ToListAsync();

            foreach (var i in oldMain)
                i.IsMain = false;

            img.IsMain = true;

            await _context.SaveChangesAsync();
            return Ok(img);
        }
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var img = await _context.ProductImages.FindAsync(id);
            if (img == null) return NotFound();

            if (!string.IsNullOrWhiteSpace(img.Url))
            {
                var filePath = Path.Combine(
                    Directory.GetCurrentDirectory(),
                    "wwwroot",
                    img.Url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
                if (System.IO.File.Exists(filePath))
                    System.IO.File.Delete(filePath);
            }

            _context.ProductImages.Remove(img);
            await _context.SaveChangesAsync();

            return Ok();
        }
    }
}