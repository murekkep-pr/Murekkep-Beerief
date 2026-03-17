using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IAiService
{
    Task<string> GetAiSuggestionAsync(string text, List<string> actions);
}
