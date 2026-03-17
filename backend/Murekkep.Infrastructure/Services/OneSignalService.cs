using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Murekkep.Application.Interfaces;

namespace Murekkep.Infrastructure.Services;

public class OneSignalService : IOneSignalService
{
    private readonly IConfiguration _configuration;
    private readonly HttpClient _httpClient;

    public OneSignalService(IConfiguration configuration, HttpClient httpClient)
    {
        _configuration = configuration;
        _httpClient = httpClient;
    }

    public async Task SendNotificationAsync(string userId, string title, string message, string? url = null)
    {
        var appId = _configuration["OneSignal:AppId"];
        var apiKey = _configuration["OneSignal:RestApiKey"];

        if (string.IsNullOrEmpty(appId) || string.IsNullOrEmpty(apiKey) || appId == "YOUR_ONESIGNAL_APP_ID")
            return;

        var requestBody = new
        {
            app_id = appId,
            include_external_user_ids = new[] { userId },
            headings = new { en = title, tr = title },
            contents = new { en = message, tr = message },
            url = url
        };

        var json = JsonSerializer.Serialize(requestBody);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        _httpClient.DefaultRequestHeaders.Clear();
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Basic {apiKey}");

        try 
        {
            await _httpClient.PostAsync("https://onesignal.com/api/v1/notifications", content);
        }
        catch (Exception ex)
        {
            // Log error but don't crash the main process
            Console.WriteLine($"OneSignal Error: {ex.Message}");
        }
    }
}
