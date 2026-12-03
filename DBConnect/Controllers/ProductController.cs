using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DBConnect.Data;
using DBConnect.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.IO;

namespace DBConnect.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<ProductController> _logger;

        public ProductController(AppDbContext context, ILogger<ProductController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET /api/product
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int? categoryId,
            [FromQuery] int? brandId,
            [FromQuery] string? search,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice,
            [FromQuery] string? sort = "newest")
        {
            var query = _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.Rarity)
                .Include(p => p.ProductImages)
                .Where(p => p.Status == 1)
                .AsNoTracking();

            if (categoryId.HasValue)
                query = query.Where(p => p.CategoryId == categoryId.Value);

            if (brandId.HasValue)
                query = query.Where(p => p.BrandId == brandId.Value);

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(p => p.Name.Contains(search));

            if (minPrice.HasValue)
                query = query.Where(p => p.Price >= minPrice.Value);

            if (maxPrice.HasValue)
                query = query.Where(p => p.Price <= maxPrice.Value);

            query = sort switch
            {
                "price_asc"  => query.OrderBy(p => p.Price),
                "price_desc" => query.OrderByDescending(p => p.Price),
                "name"       => query.OrderBy(p => p.Name),
                _            => query.OrderByDescending(p => p.Id)
            };

            var products = await query.ToListAsync();
            return Ok(products);
        }

        // GET /api/product/admin (all including inactive)
        [HttpGet("admin")]
        public async Task<IActionResult> GetAllAdmin()
        {
            var products = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.Rarity)
                .Include(p => p.ProductImages)
                .AsNoTracking()
                .OrderByDescending(p => p.Id)
                .ToListAsync();
            return Ok(products);
        }

        // GET /api/product/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.Rarity)
                .Include(p => p.ProductImages)
                .Include(p => p.Reviews)
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return NotFound();

            return Ok(product);
        }

        // GET /api/product/category/{categoryId}
        [HttpGet("category/{categoryId}")]
        public async Task<IActionResult> GetByCategory(int categoryId)
        {
            var products = await _context.Products
                .Where(p => p.CategoryId == categoryId && p.Status == 1)
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.ProductImages)
                .Include(p => p.Rarity)
                .AsNoTracking()
                .ToListAsync();
            return Ok(products);
        }

        // GET /api/product/brand/{brandId}
        [HttpGet("brand/{brandId}")]
        public async Task<IActionResult> GetByBrand(int brandId)
        {
            var products = await _context.Products
                .Where(p => p.BrandId == brandId && p.Status == 1)
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.ProductImages)
                .Include(p => p.Rarity)
                .AsNoTracking()
                .ToListAsync();
            return Ok(products);
        }

        // POST /api/product
        [HttpPost]
        public async Task<IActionResult> Create([FromForm] Product product, IFormFile? imageFile)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (product.CategoryId <= 0) return BadRequest("Danh mục không hợp lệ");
            if (product.RarityId <= 0) product.RarityId = 1;

            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == product.CategoryId);
            if (!categoryExists) return BadRequest("Danh mục không tồn tại");

            if (product.BrandId.HasValue)
            {
                var brandExists = await _context.Brands.AnyAsync(b => b.Id == product.BrandId.Value);
                if (!brandExists) return BadRequest("Thương hiệu không tồn tại");
            }

            var rarityExists = await _context.Rarities.AnyAsync(r => r.Id == product.RarityId);
            if (!rarityExists) return BadRequest("Độ hiếm không tồn tại");

            if (imageFile != null && imageFile.Length > 0 && !IsSupportedImage(imageFile))
                return BadRequest("Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, JPEG, PNG, WEBP.");

            product.ProductImages = new List<ProductImage>();
            product.CartItems = new List<CartItem>();
            product.Reviews = new List<Review>();

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            if (imageFile != null && imageFile.Length > 0)
            {
                var fileName = await SaveImageToDisk(imageFile);
                var productImage = new ProductImage
                {
                    ProductId = product.Id,
                    Url = "/images/" + fileName,
                    IsMain = true
                };

                _context.ProductImages.Add(productImage);
                await _context.SaveChangesAsync();
            }

            var created = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.Rarity)
                .Include(p => p.ProductImages)
                .AsNoTracking()
                .FirstAsync(p => p.Id == product.Id);

            _logger.LogInformation("Created product {Id}", product.Id);
            return CreatedAtAction(nameof(GetById), new { id = product.Id }, created);
        }

        // PUT /api/product/{id} (json/no-file update)
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] Product updated)
        {
            return await UpdateInternal(id, updated, null);
        }

        // POST /api/product/{id}/update-form (multipart update with optional image)

        [HttpPost("{id:int}/update-form")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UpdateForm(
            int id,
            [FromForm] Product updated,
            IFormFile? imageFile)
        {
            return await UpdateInternal(id, updated, imageFile);
        }


        private async Task<IActionResult> UpdateInternal(int id, Product updated, IFormFile? imageFile)
        {
            if (imageFile != null && imageFile.Length > 0 && !IsSupportedImage(imageFile))
                return BadRequest("Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, JPEG, PNG, WEBP.");

            var product = await _context.Products.Include(p => p.ProductImages).FirstOrDefaultAsync(x => x.Id == id);
            if (product == null) return NotFound();

            product.Name = updated.Name;
            product.Description = updated.Description;
            product.Price = updated.Price;
            product.Quantity = updated.Quantity;
            product.CategoryId = updated.CategoryId;
            product.BrandId = updated.BrandId;
            product.RarityId = updated.RarityId;
            product.Status = updated.Status;

            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == product.CategoryId);
            if (!categoryExists) return BadRequest("Danh mục không tồn tại");

            if (product.BrandId.HasValue)
            {
                var brandExists = await _context.Brands.AnyAsync(b => b.Id == product.BrandId.Value);
                if (!brandExists) return BadRequest("Thương hiệu không tồn tại");
            }

            var rarityExists = await _context.Rarities.AnyAsync(r => r.Id == product.RarityId);
            if (!rarityExists) return BadRequest("Độ hiếm không tồn tại");

            if (imageFile != null && imageFile.Length > 0)
            {
                var fileName = await SaveImageToDisk(imageFile);

                var oldMain = product.ProductImages.FirstOrDefault(x => x.IsMain);
                if (oldMain != null)
                {
                    TryDeleteImageFromDisk(oldMain.Url);
                    _context.ProductImages.Remove(oldMain);
                }

                var productImage = new ProductImage
                {
                    ProductId = product.Id,
                    Url = "/images/" + fileName,
                    IsMain = true
                };
                _context.ProductImages.Add(productImage);
            }

            await _context.SaveChangesAsync();
            _logger.LogInformation("Updated product {Id}", id);
            return NoContent();
        }

        // DELETE /api/product/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products
                .Include(p => p.CartItems)
                .Include(p => p.ProductImages)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null) return NotFound();
            if (product.CartItems.Any())
                return BadRequest("Không thể xóa sản phẩm đang có trong giỏ hàng");

            var hasOrderHistory = await _context.OrderDetails.AnyAsync(detail => detail.ProductId == id);
            var hasReviews = await _context.Reviews.AnyAsync(review => review.ProductId == id);
            var hasWishlists = await _context.Wishlists.AnyAsync(wishlist => wishlist.ProductId == id);
            if (hasOrderHistory || hasReviews || hasWishlists)
            {
                product.Status = 0;
                await _context.SaveChangesAsync();
                _logger.LogInformation("Deactivated product {Id} to preserve related history", id);
                return NoContent();
            }

            // Delete associated images from disk
            foreach (var img in product.ProductImages)
            {
                var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot",
                    img.Url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
                if (System.IO.File.Exists(filePath))
                    System.IO.File.Delete(filePath);
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            _logger.LogInformation("Deleted product {Id}", id);
            return NoContent();
        }

        // DELETE /api/product/bulk
        [HttpDelete("bulk")]
        public async Task<IActionResult> DeleteMultiple([FromBody] List<int> ids)
        {
            if (ids == null || !ids.Any())
                return BadRequest("Danh sách id trống");

            var requestedIds = ids.Distinct().ToList();
            if (requestedIds.Any(id => id <= 0))
                return BadRequest("Danh sách id không hợp lệ");

            var products = await _context.Products
                .Include(p => p.CartItems)
                .Include(p => p.ProductImages)
                .Where(p => requestedIds.Contains(p.Id))
                .ToListAsync();

            if (products.Count != requestedIds.Count) return NotFound("Không tìm thấy đầy đủ sản phẩm cần xóa");
            if (products.Any(p => p.CartItems.Any()))
                return BadRequest("Có sản phẩm đang tồn tại trong giỏ hàng, không thể xóa hàng loạt.");

            var productIds = products.Select(product => product.Id).ToList();
            var retainedIds = await _context.OrderDetails
                .Where(detail => productIds.Contains(detail.ProductId))
                .Select(detail => detail.ProductId)
                .Union(_context.Reviews
                    .Where(review => productIds.Contains(review.ProductId))
                    .Select(review => review.ProductId))
                .Union(_context.Wishlists
                    .Where(wishlist => productIds.Contains(wishlist.ProductId))
                    .Select(wishlist => wishlist.ProductId))
                .Distinct()
                .ToListAsync();

            var retainedProducts = products.Where(product => retainedIds.Contains(product.Id)).ToList();
            foreach (var product in retainedProducts)
                product.Status = 0;

            var deletableProducts = products.Except(retainedProducts).ToList();
            foreach (var product in deletableProducts)
            {
                foreach (var img in product.ProductImages)
                {
                    TryDeleteImageFromDisk(img.Url);
                }
            }

            _context.Products.RemoveRange(deletableProducts);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private static bool IsSupportedImage(IFormFile file)
        {
            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            return ext == ".jpg" || ext == ".jpeg" || ext == ".png" || ext == ".webp";
        }

        private static async Task<string> SaveImageToDisk(IFormFile imageFile)
        {
            var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images");
            if (!Directory.Exists(uploadDir)) Directory.CreateDirectory(uploadDir);

            var fileName = Guid.NewGuid() + Path.GetExtension(imageFile.FileName);
            var filePath = Path.Combine(uploadDir, fileName);
            await using var stream = new FileStream(filePath, FileMode.Create);
            await imageFile.CopyToAsync(stream);
            return fileName;
        }

        private static void TryDeleteImageFromDisk(string? url)
        {
            if (string.IsNullOrWhiteSpace(url)) return;
            var filePath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }
    }
}