using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize(Roles = "Admin,ClientManager")]
[ApiController]
[Route("api/v1/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("excel")]
    public async Task<IActionResult> GetExcelReport([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        var start = startDate ?? new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1);
        var end = endDate ?? new DateTime(DateTime.Today.Year, DateTime.Today.Month, DateTime.DaysInMonth(DateTime.Today.Year, DateTime.Today.Month));

        var fileBytes = await _reportService.GenerateExcelReportAsync(start, end);

        var fileName = $"Brief_Raporu_{start:yyyyMMdd}_{end:yyyyMMdd}.xlsx";
        return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }

    // GET /api/v1/reports/stats
    [HttpGet("stats")]
    public async Task<ActionResult<ReportStatsDto>> GetStats([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        var start = startDate ?? new DateTime(DateTime.Today.Year, 1, 1);
        var end = endDate ?? DateTime.Today;
        var result = await _reportService.GetStatsAsync(start, end);
        return Ok(result);
    }

    [HttpGet("client-pdf/{clientId}")]
    public async Task<IActionResult> GetPdfReport(int clientId, [FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        try
        {
            var start = startDate ?? new DateTime(DateTime.Today.Year, 1, 1);
            var end = endDate ?? new DateTime(DateTime.Today.Year, 12, 31);

            var fileBytes = await _reportService.GenerateClientPdfReportAsync(clientId, start, end);

            var fileName = $"Musteri_Raporu_{clientId}_{start:yyyyMMdd}_{end:yyyyMMdd}.pdf";
            return File(fileBytes, "application/pdf", fileName);
        }
        catch (KeyNotFoundException)
        {
            return NotFound("Müşteri bulunamadı.");
        }
    }
}
