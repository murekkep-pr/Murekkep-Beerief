using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Murekkep.Application.Interfaces;

namespace Murekkep.Application.Services;

public class AiService : IAiService
{
    private readonly string _apiKey;
    private readonly HttpClient _httpClient;

    public AiService(IConfiguration configuration, IHttpClientFactory httpClientFactory)
    {
        _apiKey = configuration["Gemini:ApiKey"] ?? throw new ArgumentNullException("Gemini API Key missing");
        _httpClient = httpClientFactory.CreateClient();
    }

    public async Task<string> GetAiSuggestionAsync(string text, List<string> actions)
    {
        if (string.IsNullOrWhiteSpace(text))
            return "İşlem yapılacak metin bulunamadı. Lütfen bir metin girin.";

        var actionDescriptions = actions.Select(a => a switch
        {
            "fix" => "- Noktalama ve imla hatalarını düzelt.",
            "improve" => "- Dili daha profesyonel ve etkileyici hale getir.",
            "suggest" => "- Alternatif ve yaratıcı bir anlatım sun.",
            "shorten" => "- Metni anlamını bozmadan kısalt.",
            "lengthen" => "- Metni daha detaylı ve açıklayıcı hale getir.",
            _ => $"- {a} işlemini uygula."
        });

        var combinedActions = string.Join("\n", actionDescriptions);

        var prompt = $@"Aşağıdaki metin üzerinde şu işlemleri uygula:
{combinedActions}

Kurallar:
1. Sadece düzeltilmiş/yeni metni dön. 
2. Metin dışında 'Tabii', 'İşte önerim' gibi ekstra açıklama yapma.
3. Metni Türkçe karakterlere ve dil kurallarına uygun şekilde hazırla.

Metin:
{text}";

        var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={_apiKey}";
        
        var requestBody = new
        {
            contents = new[]
            {
                new { parts = new[] { new { text = prompt } } }
            }
        };

        var content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
        var response = await _httpClient.PostAsync(url, content);
        
        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            throw new Exception($"Gemini API error (Status: {response.StatusCode}): {error}");
        }

        var responseJson = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(responseJson);
        
        try 
        {
            var suggestedText = doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            return suggestedText?.Trim() ?? string.Empty;
        }
        catch (Exception ex)
        {
            throw new Exception($"Gemini response parsing error: {ex.Message}. Response: {responseJson}");
        }
    }
}
