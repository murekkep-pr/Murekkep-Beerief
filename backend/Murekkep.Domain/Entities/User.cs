using Murekkep.Domain.Common;
using Murekkep.Domain.Enums;

namespace Murekkep.Domain.Entities;

public class User : BaseEntity
{
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public required string Name { get; set; }
    public UserRole Role { get; set; }
    public bool IsActive { get; set; } = true;
    public string? OneSignalId { get; set; }
    public string? AvatarUrl { get; set; }
    public string? PhoneNumber { get; set; } // Legacy parity
    public DateTime? BirthDate { get; set; }  // Legacy parity
    public int? ClientId { get; set; } // If they belong to a single client (for future MT logic)

    // Password Reset Properties
    public string? ResetPasswordToken { get; set; }
    public DateTime? ResetPasswordTokenExpiry { get; set; }
}
