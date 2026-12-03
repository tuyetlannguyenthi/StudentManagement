using System.ComponentModel.DataAnnotations;

namespace DBConnect.Models
{
    public class Product
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        [Range(0, int.MaxValue)]
        public int Quantity { get; set; }

        public int CategoryId { get; set; }
        public Category? Category { get; set; }

        public int? BrandId { get; set; }
        public Brand? Brand { get; set; }

        public int RarityId { get; set; }
        public Rarity? Rarity { get; set; }

        public int Status { get; set; } = 1; // 1=Active, 0=Inactive

        public List<CartItem> CartItems { get; set; } = new List<CartItem>();
        public List<ProductImage> ProductImages { get; set; } = new();
        public List<Review> Reviews { get; set; } = new();
    }
}