using System.ComponentModel.DataAnnotations;

namespace DBConnect.Models
{
    public class Category
    {
        public int Id { get; set; }

        [Required, StringLength(100)]
        public string Name { get; set; } = null!;

        public string? Description { get; set; }
        public string? ImageUrl { get; set; }
        public int Status { get; set; } = 1;

        public ICollection<Product>? Products { get; set; }
    }
}