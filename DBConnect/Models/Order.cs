using System.ComponentModel.DataAnnotations;

namespace DBConnect.Models
{
    public class Order
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public decimal Total { get; set; }
        public decimal ShippingFee { get; set; }
        public string Status { get; set; } = "Pending"; // Pending, Shipping, Completed, Cancelled
        [Required, StringLength(100)]
        public string RecipientName { get; set; } = string.Empty;
        [Required, StringLength(20)]
        public string RecipientPhone { get; set; } = string.Empty;
        [Required, StringLength(500)]
        public string ShippingAddress { get; set; } = string.Empty;
        [Required, StringLength(100)]
        public string ShippingCity { get; set; } = string.Empty;
        [EmailAddress, StringLength(100)]
        public string? RecipientEmail { get; set; }
        [StringLength(500)]
        public string? Note { get; set; }
        [Required, StringLength(20)]
        public string PaymentMethod { get; set; } = "COD";
        [Required, StringLength(20)]
        public string PaymentStatus { get; set; } = "Pending";

        public User? User { get; set; }
        public List<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
    }
}