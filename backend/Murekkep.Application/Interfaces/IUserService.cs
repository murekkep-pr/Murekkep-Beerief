using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IUserService
{
    Task<PagedResult<UserListDto>> GetAllAsync(int page, int pageSize, string? search);
    Task<List<UserListDto>> GetTeamEligibleAsync();
    Task<UserDetailDto> GetByIdAsync(int id);
    Task<UserDetailDto> GetMeAsync(int currentUserId);
    
    Task<UserDetailDto> CreateAsync(CreateUserRequest req);
    Task UpdateMeAsync(int currentUserId, UpdateUserRequest req);
    Task UpdateAsync(int id, UpdateUserRequest req);
    Task ChangeRoleAsync(int id, ChangeRoleRequest req);
    Task<bool> ToggleActiveAsync(int id);
    Task DeleteAsync(int id);
    Task ChangePasswordAsync(int currentUserId, ChangePasswordRequest req);
    Task UpdateAvatarAsync(int currentUserId, string avatarUrl);
}
