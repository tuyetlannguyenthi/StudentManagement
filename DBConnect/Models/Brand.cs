using System.ComponentModel.DataAnnotations;

namespace DBConnect.Models
{
    public class Brand
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }
        public string? LogoUrl { get; set; }
        public string? Country { get; set; }
        public int Status { get; set; } = 1;

        public List<Product> Products { get; set; } = new List<Product>();
    }
}
