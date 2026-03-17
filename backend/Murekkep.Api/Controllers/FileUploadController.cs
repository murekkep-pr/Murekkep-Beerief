using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/briefs/{briefId}/files")]
public class FileUploadController : ControllerBase
{
    private readonly IBriefService _briefService;
    private readonly IWebHostEnvironment _env;

    public FileUploadController(IBriefService briefService, IWebHostEnvironment env)
    {
        _briefService = briefService;
        _env = env;
    }

    private int CurrentUserId => int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
    private string CurrentUserRole => User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ?? "";

    private async Task<string> SaveFile(IFormFile file, string folder)
    {
        var uploadDir = Path.Combine(_env.WebRootPath ?? "wwwroot", "upload", folder);
        Directory.CreateDirectory(uploadDir);
        var ext = Path.GetExtension(file.FileName);
        var fileName = $"{Guid.NewGuid()}{ext}";
        var path = Path.Combine(uploadDir, fileName);
        await using var stream = System.IO.File.Create(path);
        await file.CopyToAsync(stream);
        return $"upload/{folder}/{fileName}";
    }

    private async Task<bool> ValidateBriefAccess(int briefId)
    {
        try
        {
            await _briefService.GetByIdAsync(briefId, CurrentUserId, CurrentUserRole);
            return true;
        }
        catch
        {
            return false;
        }
    }

    // POST /api/v1/briefs/{briefId}/files/work  — Grafiker çalışma yükleme
    [HttpPost("work")]
    [Authorize(Roles = "Designer")]
    public async Task<IActionResult> UploadWorkFile(int briefId, [FromForm] IFormFileCollection files, [FromForm] string? usedVisual)
    {
        if (!await ValidateBriefAccess(briefId)) return NotFound("Brief bulunamadı veya erişim reddedildi.");

        foreach (var file in files)
        {
            if (file.Length == 0) continue;
            var url = await SaveFile(file, "calismalar");
            await _briefService.AddWorkFileAsync(briefId, url, usedVisual, CurrentUserId);
        }

        return Ok(new { message = "Çalışma başarıyla yüklendi." });
    }

    // POST /api/v1/briefs/{briefId}/files/definition  — İş Tanımı belgesi yükleme
    [HttpPost("definition")]
    [Authorize(Roles = "Admin,ClientManager")]
    public async Task<IActionResult> UploadWorkDefinitionDoc(int briefId, [FromForm] IFormFileCollection files)
    {
        if (!await ValidateBriefAccess(briefId)) return NotFound("Brief bulunamadı veya erişim reddedildi.");

        foreach (var file in files)
        {
            if (file.Length == 0) continue;
            var url = await SaveFile(file, "istanimi");
            await _briefService.AddWorkDefinitionDocAsync(briefId, url);
        }
        return Ok(new { message = "Belge yüklendi." });
    }

    // POST /api/v1/briefs/{briefId}/files/example  — Örnek çalışma yükleme
    [HttpPost("example")]
    public async Task<IActionResult> UploadExampleWork(int briefId, [FromForm] IFormFileCollection files)
    {
        if (!await ValidateBriefAccess(briefId)) return NotFound("Brief bulunamadı veya erişim reddedildi.");

        foreach (var file in files)
        {
            if (file.Length == 0) continue;
            var url = await SaveFile(file, "ornekcalismalar");
            await _briefService.AddExampleWorkAsync(briefId, url, CurrentUserId);
        }
        return Ok(new { message = "Örnek çalışma yüklendi." });
    }

    // POST /api/v1/briefs/{briefId}/files/creative-idea-file  — Yaratıcı fikir belgesi
    [HttpPost("creative-idea-file")]
    public async Task<IActionResult> UploadCreativeIdeaFile(int briefId, IFormFile file)
    {
        if (!await ValidateBriefAccess(briefId)) return NotFound("Brief bulunamadı veya erişim reddedildi.");

        if (file == null || file.Length == 0) return BadRequest("Dosya boş.");
        var url = await SaveFile(file, "fikirler");
        return Ok(new { url });
    }

    // DELETE /api/v1/briefs/{briefId}/files/{fileId}
    [HttpDelete("{fileId}")]
    [Authorize(Roles = "Admin,ClientManager")]
    public async Task<IActionResult> DeleteWorkFile(int briefId, int fileId)
    {
        try
        {
            await _briefService.DeleteWorkFileAsync(briefId, fileId);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}
