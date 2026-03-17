using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;

namespace Murekkep.Application.Services;

public class SettingService : ISettingService
{
    private readonly IUnitOfWork _uow;

    public SettingService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<List<SettingDto>> GetAllAsync()
    {
        return await _uow.SystemSettings.Query()
            .Select(s => new SettingDto(s.Key, s.Value, s.Description))
            .ToListAsync();
    }

    public async Task<SettingDto?> GetByKeyAsync(string key)
    {
        var setting = await _uow.SystemSettings.FirstOrDefaultAsync(s => s.Key == key);
        if (setting == null) return null;
        
        return new SettingDto(setting.Key, setting.Value, setting.Description);
    }

    public async Task UpdateAsync(string key, UpdateSettingRequest req)
    {
        var setting = await _uow.SystemSettings.FirstOrDefaultAsync(s => s.Key == key);
        
        if (setting == null)
        {
            await _uow.SystemSettings.AddAsync(new SystemSetting
            {
                Key = key,
                Value = req.Value,
                Description = req.Description
            });
        }
        else
        {
            setting.Value = req.Value;
            setting.Description = req.Description;
            _uow.SystemSettings.Update(setting);
        }
        
        await _uow.SaveChangesAsync();
    }
}
