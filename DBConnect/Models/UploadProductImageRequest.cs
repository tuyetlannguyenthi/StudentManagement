using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace DBConnect.Models
{
    public class UploadProductImageRequest
    {
        [Required]
        public IFormFile File { get; set; } = null!;

        public int ProductId { get; set; }
    }
}