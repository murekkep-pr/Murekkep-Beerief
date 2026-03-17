namespace Murekkep.Application.Interfaces;

public interface IAuthService
{
    Task<string> GenerateAccessTokenAsync(int userId, string email, string name, string role);
    Task<string> GenerateRefreshTokenAsync(int userId);
    Task<bool> ValidateRefreshTokenAsync(int userId, string refreshToken);
    
    // Password Reset
    Task<bool> ForgotPasswordAsync(string email);
    Task<bool> ResetPasswordAsync(string email, string token, string newPassword);
}
