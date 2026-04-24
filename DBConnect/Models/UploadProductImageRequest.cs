using Microsoft.AspNetCore.Http;

namespace DBConnect.Models
{
    public class UploadProductImageRequest
    {
        public IFormFile File { get; set; }
        public int ProductId { get; set; }
    }
}