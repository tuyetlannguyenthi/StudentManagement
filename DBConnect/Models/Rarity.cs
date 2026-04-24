using System.ComponentModel.DataAnnotations;

namespace DBConnect.Models
{
    public class Rarity
    {
        public int Id { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty; // Common, Rare, SSR...

        public int Level { get; set; } // độ hiếm (1-5 hoặc 1-10)

        public List<Product>? Products { get; set; }
    }
}