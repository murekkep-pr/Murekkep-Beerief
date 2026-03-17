using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Persistence.Contexts;
using BCrypt.Net;

namespace Murekkep.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IAuthService _authService;

    public AuthController(AppDbContext context, IAuthService authService)
    {
        _context = context;
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        
        if (user == null || !user.IsActive)
            return Unauthorized(new { message = "Kullanıcı bulunamadı veya pasif durumda." });

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Unauthorized(new { message = "Geçersiz şifre." });

        var roleStr = user.Role.ToString();
        var accessToken = await _authService.GenerateAccessTokenAsync(user.Id, user.Email, user.Name, roleStr);
        var refreshToken = await _authService.GenerateRefreshTokenAsync(user.Id);

        return Ok(new LoginResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            User = new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                Name = user.Name,
                Role = roleStr
            }
        });
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var userIdStr = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out var userId))
            return Unauthorized();

        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        return Ok(new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Name = user.Name,
            Role = user.Role.ToString()
        });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Email))
            return BadRequest(new { message = "Email gereklidir." });

        // We shouldn't reveal if a user exists or not for security reasons, so we always return Ok
        await _authService.ForgotPasswordAsync(request.Email);
        
        return Ok(new { message = "Eğer sistemde kayıtlı bir e-posta ise, şifre sıfırlama bağlantısı gönderildi." });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Token) || string.IsNullOrWhiteSpace(request.NewPassword))
            return BadRequest(new { message = "Tüm alanlar gereklidir." });

        var result = await _authService.ResetPasswordAsync(request.Email, request.Token, request.NewPassword);
        
        if (!result)
            return BadRequest(new { message = "Şifre sıfırlama işlemi başarısız. Token süresi geçmiş veya geçersiz olabilir." });

        return Ok(new { message = "Şifreniz başarıyla sıfırlandı." });
    }
}
