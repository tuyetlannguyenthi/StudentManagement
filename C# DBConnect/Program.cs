// Ensure we bind to the desired default URL (fallback to old port 5201)
var envUrls = Environment.GetEnvironmentVariable("ASPNETCORE_URLS");
if (string.IsNullOrWhiteSpace(envUrls))
{
    // fallback to the original port used previously
    builder.WebHost.UseUrls("http://127.0.0.1:5201", "https://localhost:5202");
}
else
{
    builder.WebHost.UseUrls(envUrls.Split(';', StringSplitOptions.RemoveEmptyEntries));
}