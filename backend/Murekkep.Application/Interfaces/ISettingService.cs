using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface ISettingService
{
    Task<List<SettingDto>> GetAllAsync();
    Task<SettingDto?> GetByKeyAsync(string key);
    Task UpdateAsync(string key, UpdateSettingRequest req);
}
