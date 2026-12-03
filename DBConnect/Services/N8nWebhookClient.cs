using System.Net.Http.Json;

namespace DBConnect.Services;

public sealed class N8nWebhookClient
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<N8nWebhookClient> _logger;

    public N8nWebhookClient(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<N8nWebhookClient> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendEventAsync(string eventType, object data)
    {
        var webhookUrl = _configuration["N8n:WebhookUrl"];
        if (string.IsNullOrWhiteSpace(webhookUrl))
        {
            _logger.LogInformation("Skipped n8n event {EventType}: webhook URL is not configured", eventType);
            return;
        }

        if (!Uri.TryCreate(webhookUrl, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            _logger.LogError("Skipped n8n event {EventType}: configured webhook URL is invalid", eventType);
            return;
        }

        using var request = new HttpRequestMessage(HttpMethod.Post, uri)
        {
            Content = JsonContent.Create(new
            {
                eventId = Guid.NewGuid(),
                eventType,
                occurredAt = DateTimeOffset.UtcNow,
                data
            })
        };
        request.Headers.Add("X-Store-Event", eventType);

        var webhookToken = _configuration["N8n:WebhookToken"];
        if (!string.IsNullOrWhiteSpace(webhookToken))
            request.Headers.Add("X-Webhook-Token", webhookToken);

        try
        {
            using var response = await _httpClient.SendAsync(request);
            if (!response.IsSuccessStatusCode)
                _logger.LogWarning(
                    "n8n rejected event {EventType} with HTTP status {StatusCode}",
                    eventType,
                    (int)response.StatusCode);
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Could not deliver n8n event {EventType}", eventType);
        }
        catch (OperationCanceledException exception)
        {
            _logger.LogError(exception, "Timed out delivering n8n event {EventType}", eventType);
        }
    }
}
