using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/daily-schedule")]
public class DailyScheduleController : ControllerBase
{
    private readonly IDailyScheduleService _dailyScheduleService;

    public DailyScheduleController(IDailyScheduleService dailyScheduleService)
    {
        _dailyScheduleService = dailyScheduleService;
    }

    private int CurrentUserId => int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

    // GET /api/v1/daily-schedule  — Kendi günlük planı
    [HttpGet]
    public async Task<ActionResult<List<DailyScheduleDto>>> GetMine([FromQuery] DateTime? date = null)
    {
        var items = await _dailyScheduleService.GetMineAsync(CurrentUserId, date);
        return Ok(items);
    }

    // GET /api/v1/daily-schedule/agency  — Ajans iş planı (Admin, MT)
    [HttpGet("agency")]
    [Authorize(Roles = "Admin,ClientManager")]
    public async Task<ActionResult<List<object>>> GetAgency([FromQuery] DateTime? date = null)
    {
        var items = await _dailyScheduleService.GetAgencyAsync(date);
        return Ok(items);
    }

    // POST /api/v1/daily-schedule  — Günlük plana brief ekle
    [HttpPost]
    public async Task<IActionResult> Add([FromBody] AddToDailyScheduleRequest req)
    {
        try
        {
            await _dailyScheduleService.AddAsync(CurrentUserId, req);
            return Ok();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // DELETE /api/v1/daily-schedule/{id}  — Günlük plandan kaldır
    [HttpDelete("{id}")]
    public async Task<IActionResult> Remove(int id)
    {
        try
        {
            await _dailyScheduleService.RemoveAsync(CurrentUserId, id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}
