using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/v1/[controller]")]
public class SettingsController : ControllerBase
{
    private readonly ISettingService _settingService;

    public SettingsController(ISettingService settingService)
    {
        _settingService = settingService;
    }

    [HttpGet]
    public async Task<ActionResult<List<SettingDto>>> GetAll()
    {
        var settings = await _settingService.GetAllAsync();
        return Ok(settings);
    }

    [HttpGet("{key}")]
    public async Task<ActionResult<SettingDto>> GetByKey(string key)
    {
        var setting = await _settingService.GetByKeyAsync(key);
        if (setting == null) return NotFound();
        return Ok(setting);
    }

    [HttpPut("{key}")]
    public async Task<IActionResult> Update(string key, [FromBody] UpdateSettingRequest req)
    {
        await _settingService.UpdateAsync(key, req);
        return NoContent();
    }
}
