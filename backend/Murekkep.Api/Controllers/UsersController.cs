using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/users")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly IWebHostEnvironment _env;

    public UsersController(IUserService userService, IWebHostEnvironment env)
    {
        _userService = userService;
        _env = env;
    }

    private int CurrentUserId => int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

    // GET /api/v1/users
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<PagedResult<UserListDto>>> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 50, [FromQuery] string? search = null)
    {
        var result = await _userService.GetAllAsync(page, pageSize, search);
        return Ok(result);
    }

    // GET /api/v1/users/team-eligible
    [HttpGet("team-eligible")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<ActionResult<List<UserListDto>>> GetTeamEligible()
    {
        var users = await _userService.GetTeamEligibleAsync();
        return Ok(users);
    }

    // GET /api/v1/users/{id}
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UserDetailDto>> GetById(int id)
    {
        try
        {
            var user = await _userService.GetByIdAsync(id);
            return Ok(user);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // GET /api/v1/users/me
    [HttpGet("me")]
    public async Task<ActionResult<UserDetailDto>> GetMe()
    {
        try
        {
            var user = await _userService.GetMeAsync(CurrentUserId);
            return Ok(user);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // POST /api/v1/users
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest req)
    {
        try
        {
            var result = await _userService.CreateAsync(req);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT /api/v1/users/me
    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateUserRequest req)
    {
        try
        {
            await _userService.UpdateMeAsync(CurrentUserId, req);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // PUT /api/v1/users/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest req)
    {
        try
        {
            await _userService.UpdateAsync(id, req);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // PATCH /api/v1/users/{id}/role
    [HttpPatch("{id}/role")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ChangeRole(int id, [FromBody] ChangeRoleRequest req)
    {
        try
        {
            await _userService.ChangeRoleAsync(id, req);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PATCH /api/v1/users/{id}/toggle-active
    [HttpPatch("{id}/toggle-active")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ToggleActive(int id)
    {
        try
        {
            var isActive = await _userService.ToggleActiveAsync(id);
            return Ok(new { isActive });
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // POST /api/v1/users/me/change-password
    [HttpPost("me/change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req)
    {
        try
        {
            await _userService.ChangePasswordAsync(CurrentUserId, req);
            return Ok(new { message = "Şifreniz başarıyla değiştirildi." });
        }
        catch (UnauthorizedAccessException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // POST /api/v1/users/me/avatar
    [HttpPost("me/avatar")]
    public async Task<IActionResult> UploadAvatar(IFormFile file)
    {
        if (file == null || file.Length == 0) return BadRequest("Dosya seçilmedi.");

        var uploadDir = Path.Combine(_env.WebRootPath ?? "wwwroot", "upload", "avatars");
        Directory.CreateDirectory(uploadDir);
        
        var ext = Path.GetExtension(file.FileName);
        var fileName = $"{Guid.NewGuid()}{ext}";
        var path = Path.Combine(uploadDir, fileName);

        await using var stream = System.IO.File.Create(path);
        await file.CopyToAsync(stream);

        var avatarUrl = $"upload/avatars/{fileName}";
        await _userService.UpdateAvatarAsync(CurrentUserId, avatarUrl);

        return Ok(new { avatarUrl });
    }
}
