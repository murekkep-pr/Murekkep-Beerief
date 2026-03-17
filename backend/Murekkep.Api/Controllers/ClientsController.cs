using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize(Roles = "Admin,ClientManager")]
[ApiController]
[Route("api/v1/[controller]")]
public class ClientsController : ControllerBase
{
    private readonly IClientService _clientService;
    public ClientsController(IClientService clientService) { _clientService = clientService; }

    // GET /api/v1/clients
    [HttpGet]
    public async Task<ActionResult<PagedResult<ClientListDto>>> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 50, [FromQuery] string? search = null)
    {
        var result = await _clientService.GetAllAsync(page, pageSize, search);
        return Ok(result);
    }

    // GET /api/v1/clients/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<ClientDetailDto>> GetById(int id)
    {
        try
        {
            var dto = await _clientService.GetByIdAsync(id);
            return Ok(dto);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // POST /api/v1/clients
    [HttpPost]
    public async Task<ActionResult<ClientListDto>> Create([FromBody] CreateClientRequest req)
    {
        try
        {
            var result = await _clientService.CreateAsync(req);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT /api/v1/clients/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateClientRequest req)
    {
        try
        {
            await _clientService.UpdateAsync(id, req);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // DELETE /api/v1/clients/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _clientService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }
}
