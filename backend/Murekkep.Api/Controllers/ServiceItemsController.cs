using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/service-items")]
public class ServiceItemsController : ControllerBase
{
    private readonly IServiceItemService _serviceItemService;

    public ServiceItemsController(IServiceItemService serviceItemService)
    {
        _serviceItemService = serviceItemService;
    }

    // GET /api/v1/service-items  — Tüm roller okuyabilir
    [HttpGet]
    public async Task<ActionResult<List<ServiceItemDto>>> GetAll([FromQuery] bool activeOnly = true)
    {
        var items = await _serviceItemService.GetAllAsync(activeOnly);
        return Ok(items);
    }

    // POST /api/v1/service-items
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateServiceItemRequest req)
    {
        var result = await _serviceItemService.CreateAsync(req);
        return CreatedAtAction(nameof(GetAll), new { id = result.Id }, result);
    }

    // PUT /api/v1/service-items/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateServiceItemRequest req)
    {
        try
        {
            await _serviceItemService.UpdateAsync(id, req);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // DELETE /api/v1/service-items/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _serviceItemService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpGet("export-excel")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ExportExcel()
    {
        var fileBytes = await _serviceItemService.ExportExcelAsync();
        return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"Stok_Hizmet_Listesi_{DateTime.Now:yyyyMMdd}.xlsx");
    }

    [HttpPost("import-excel")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ImportExcel(Microsoft.AspNetCore.Http.IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("Geçerli bir Excel dosyası yükleyin.");
        }

        using var stream = file.OpenReadStream();
        await _serviceItemService.ImportExcelAsync(stream);

        return Ok("Stok başarıyla içe aktarıldı/güncellendi.");
    }
}
