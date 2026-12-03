using System.Security.Cryptography;
using System.Text;
using DBConnect.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DBConnect.Services;

namespace DBConnect.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VnPayController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;
        private readonly N8nWebhookClient _n8nWebhookClient;

        private const string SandboxUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

        public VnPayController(
            AppDbContext context,
            IConfiguration config,
            N8nWebhookClient n8nWebhookClient)
        {
            _context = context;
            _config = config;
            _n8nWebhookClient = n8nWebhookClient;
        }

        [HttpGet("availability")]
        [Authorize]
        public IActionResult CheckAvailability()
        {
            if (string.IsNullOrWhiteSpace(_config["VnPay:TmnCode"]) ||
                string.IsNullOrWhiteSpace(_config["VnPay:HashSecret"]))
                return Problem("VNPay credentials are not configured.", statusCode: StatusCodes.Status503ServiceUnavailable);

            return NoContent();
        }

        // POST /api/vnpay/create
        [HttpPost("create")]
        [Authorize]
        public async Task<IActionResult> CreatePayment([FromBody] VnPayRequest req)
        {
            if (!int.TryParse(User.FindFirst("id")?.Value, out var userId))
                return Unauthorized();

            var order = await _context.Orders
                .AsNoTracking()
                .FirstOrDefaultAsync(candidate => candidate.Id == req.OrderId && candidate.UserId == userId);

            if (order == null)
                return NotFound("Order not found.");
            if (!string.Equals(order.PaymentMethod, "VNPAY", StringComparison.OrdinalIgnoreCase))
                return BadRequest("This order is not configured for VNPay.");
            if (!string.Equals(order.Status, "Pending", StringComparison.OrdinalIgnoreCase) ||
                !string.Equals(order.PaymentStatus, "Pending", StringComparison.OrdinalIgnoreCase))
                return Conflict("Only pending unpaid orders can be paid.");

            var tmnCode = _config["VnPay:TmnCode"];
            var hashSecret = _config["VnPay:HashSecret"];
            if (string.IsNullOrWhiteSpace(tmnCode) || string.IsNullOrWhiteSpace(hashSecret))
                return Problem("VNPay credentials are not configured.", statusCode: StatusCodes.Status503ServiceUnavailable);

            var now = DateTime.Now;
            var vnpParams = new SortedDictionary<string, string>
            {
                ["vnp_Version"]     = "2.1.0",
                ["vnp_Command"]     = "pay",
                ["vnp_TmnCode"]     = tmnCode,
                ["vnp_Amount"]      = decimal.ToInt64(order.Total * 100m).ToString(),
                ["vnp_CurrCode"]    = "VND",
                ["vnp_TxnRef"]      = order.Id + "_" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
                ["vnp_OrderInfo"]   = "Thanh toan don hang #" + order.Id,
                ["vnp_OrderType"]   = "200004",
                ["vnp_Locale"]      = "vn",
                ["vnp_ReturnUrl"]   = _config["VnPay:ReturnUrl"] ?? "http://127.0.0.1:5201/api/VnPay/callback",
                ["vnp_IpAddr"]      = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1",
                ["vnp_CreateDate"]  = now.ToString("yyyyMMddHHmmss"),
                ["vnp_ExpireDate"]  = now.AddMinutes(15).ToString("yyyyMMddHHmmss"),
            };

            var queryString = BuildQueryString(vnpParams);
            var signature = HmacSha512(hashSecret, queryString);
            var paymentUrl = $"{_config["VnPay:Url"] ?? SandboxUrl}?{queryString}&vnp_SecureHash={signature}";

            return Ok(new { paymentUrl });
        }

        // GET /api/vnpay/callback
        [HttpGet("callback")]
        public async Task<IActionResult> VnPayCallback()
        {
            var queryParams = Request.Query
                .Where(k => k.Key.StartsWith("vnp_") && k.Key != "vnp_SecureHash" && k.Key != "vnp_SecureHashType")
                .OrderBy(k => k.Key)
                .ToDictionary(k => k.Key, k => k.Value.ToString());

            var hashSecret = _config["VnPay:HashSecret"];
            var receivedHash = Request.Query["vnp_SecureHash"].ToString();
            if (string.IsNullOrWhiteSpace(hashSecret) || string.IsNullOrWhiteSpace(receivedHash))
                return BadRequest(new { success = false, message = "Invalid payment signature." });

            var queryString = BuildQueryString(queryParams);
            var computedHash = HmacSha512(hashSecret, queryString);

            if (!computedHash.Equals(receivedHash, StringComparison.OrdinalIgnoreCase))
                return BadRequest(new { success = false, message = "Invalid signature" });

            var responseCode = Request.Query["vnp_ResponseCode"].ToString();
            var txnRef = Request.Query["vnp_TxnRef"].ToString();
            var amountText = Request.Query["vnp_Amount"].ToString();
            var orderIdText = txnRef.Split('_', 2)[0];
            if (!int.TryParse(orderIdText, out var orderId) ||
                !long.TryParse(amountText, out var amountInMinorUnits))
                return BadRequest(new { success = false, message = "Invalid payment response." });

            var order = await _context.Orders
                .FirstOrDefaultAsync(candidate => candidate.Id == orderId);
            if (order == null ||
                !string.Equals(order.PaymentMethod, "VNPAY", StringComparison.OrdinalIgnoreCase) ||
                amountInMinorUnits != decimal.ToInt64(order.Total * 100m))
                return BadRequest(new { success = false, message = "Payment does not match an order." });

            var success = responseCode == "00";
            if (success && string.Equals(order.PaymentStatus, "Pending", StringComparison.OrdinalIgnoreCase))
            {
                order.PaymentStatus = "Paid";
                await _context.SaveChangesAsync();
                await _n8nWebhookClient.SendEventAsync("payment.paid", new
                {
                    orderId = order.Id,
                    amount = order.Total,
                    paymentMethod = order.PaymentMethod,
                    order.PaymentStatus,
                    transactionReference = txnRef
                });
            }
            else if (!success)
            {
                await _n8nWebhookClient.SendEventAsync("payment.failed", new
                {
                    orderId = order.Id,
                    amount = order.Total,
                    paymentMethod = order.PaymentMethod,
                    responseCode
                });
            }

            var frontendUrl = _config["VnPay:FrontendReturnUrl"] ?? "http://127.0.0.1:5174/payment/result";
            var resultUrl = Microsoft.AspNetCore.WebUtilities.QueryHelpers.AddQueryString(frontendUrl, new Dictionary<string, string?>
            {
                ["method"] = "vnpay",
                ["orderId"] = order.Id.ToString(),
                ["vnp_ResponseCode"] = responseCode,
                ["vnp_TxnRef"] = txnRef,
                ["vnp_Amount"] = amountInMinorUnits.ToString()
            });

            return Redirect(resultUrl);
        }

        private static string BuildQueryString(IEnumerable<KeyValuePair<string, string>> parameters) =>
            string.Join("&", parameters.Select(pair =>
                $"{Uri.EscapeDataString(pair.Key)}={Uri.EscapeDataString(pair.Value)}"));

        private static string HmacSha512(string key, string data)
        {
            var keyBytes = Encoding.UTF8.GetBytes(key);
            var dataBytes = Encoding.UTF8.GetBytes(data);
            using var hmac = new HMACSHA512(keyBytes);
            var hash = hmac.ComputeHash(dataBytes);
            return BitConverter.ToString(hash).Replace("-", "").ToLower();
        }
    }

    public class VnPayRequest
    {
        public int OrderId { get; set; }
    }
}
