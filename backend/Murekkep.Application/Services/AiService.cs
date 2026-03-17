using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Murekkep.Application.Interfaces;

namespace Murekkep.Application.Services;

public class AiService : IAiService
{
    private const string FallbackMessage = "AI onerisi su anda olusturulamiyor. Lutfen daha sonra tekrar deneyin.";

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
            return "Islem yapilacak metin bulunamadi. Lutfen bir metin girin.";

        var actionDescriptions = actions.Select(a => a switch
        {
            "fix" => "- Noktalama ve imla hatalarini duzelt.",
            "improve" => "- Dili daha profesyonel ve etkileyici hale getir.",
            "suggest" => "- Alternatif ve yaratici bir anlatim sun.",
            "shorten" => "- Metni anlamini bozmadan kisalt.",
            "lengthen" => "- Metni daha detayli ve aciklayici hale getir.",
            _ => $"- {a} islemini uygula."
        });

        var combinedActions = string.Join("\n", actionDescriptions);

        var prompt = $@"Asagidaki metin uzerinde su islemleri uygula:
{combinedActions}

Kurallar:
1. Sadece duzeltilmis veya yeni metni don.
2. Metin disinda ekstra aciklama yapma.
3. Metni Turkce dil kurallarina uygun sekilde hazirla.

Metin:
{text}";

        try
        {
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={_apiKey}";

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
                return FallbackMessage;

            var responseJson = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(responseJson);

            var suggestedText = doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            return string.IsNullOrWhiteSpace(suggestedText)
                ? FallbackMessage
                : suggestedText.Trim();
        }
        catch
        {
            return FallbackMessage;
        }
    }
}
