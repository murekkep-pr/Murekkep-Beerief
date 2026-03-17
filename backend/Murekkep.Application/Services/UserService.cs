using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;
using Murekkep.Domain.Enums;

namespace Murekkep.Application.Services;

public class UserService : IUserService
{
    private readonly IUnitOfWork _uow;

    public UserService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<PagedResult<UserListDto>> GetAllAsync(int page, int pageSize, string? search)
    {
        var query = _uow.Users.Query().IgnoreQueryFilters().Where(u => !u.IsDeleted);
        
        if (!string.IsNullOrEmpty(search))
            query = query.Where(u => u.Name.Contains(search) || u.Email.Contains(search));

        var total = await query.CountAsync();
        var items = await query.OrderBy(u => u.Name).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new UserListDto(u.Id, u.Name, u.Email, u.Role.ToString(), u.IsActive))
            .ToListAsync();

        return new PagedResult<UserListDto>(items, total, page, pageSize);
    }

    public async Task<List<UserListDto>> GetTeamEligibleAsync()
    {
        var users = await _uow.Users.Query()
            .Where(u => u.IsActive && (u.Role == UserRole.Designer || u.Role == UserRole.Copywriter))
            .Select(u => new UserListDto(u.Id, u.Name, u.Email, u.Role.ToString(), u.IsActive))
            .ToListAsync();

        return users;
    }

    public async Task<UserDetailDto> GetByIdAsync(int id)
    {
        var u = await _uow.Users.Query().IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        return new UserDetailDto(u.Id, u.Name, u.Email, u.Role.ToString(), u.IsActive, u.AvatarUrl, u.OneSignalId, u.PhoneNumber, u.BirthDate);
    }

    public async Task<UserDetailDto> GetMeAsync(int currentUserId)
    {
        var u = await _uow.Users.GetByIdAsync(currentUserId);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        return new UserDetailDto(u.Id, u.Name, u.Email, u.Role.ToString(), u.IsActive, u.AvatarUrl, u.OneSignalId, u.PhoneNumber, u.BirthDate);
    }

    public async Task<UserDetailDto> CreateAsync(CreateUserRequest req)
    {
        var existing = await _uow.Users.FirstOrDefaultAsync(u => u.Email == req.Email);
        if (existing != null) throw new InvalidOperationException("Bu e-posta adresi zaten kayıtlı.");

        if (!Enum.TryParse<UserRole>(req.Role, true, out var role))
            throw new ArgumentException("Geçersiz rol.");

        var user = new User
        {
            Name = req.Name,
            Email = req.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role = role,
            IsActive = true,
            PhoneNumber = req.PhoneNumber,
            BirthDate = req.BirthDate
        };

        await _uow.Users.AddAsync(user);
        await _uow.SaveChangesAsync();

        return new UserDetailDto(user.Id, user.Name, user.Email, user.Role.ToString(), user.IsActive, user.AvatarUrl, user.OneSignalId, user.PhoneNumber, user.BirthDate);
    }

    public async Task UpdateMeAsync(int currentUserId, UpdateUserRequest req)
    {
        var u = await _uow.Users.GetByIdAsync(currentUserId);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        
        u.Name = req.Name;
        u.AvatarUrl = req.AvatarUrl;
        u.PhoneNumber = req.PhoneNumber;
        u.BirthDate = req.BirthDate;
        
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
    }

    public async Task ChangePasswordAsync(int currentUserId, ChangePasswordRequest req)
    {
        var u = await _uow.Users.GetByIdAsync(currentUserId);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");

        if (!BCrypt.Net.BCrypt.Verify(req.CurrentPassword, u.PasswordHash))
            throw new UnauthorizedAccessException("Mevcut şifre hatalı.");

        u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
    }

    public async Task UpdateAsync(int id, UpdateUserRequest req)
    {
        var u = await _uow.Users.Query().IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        
        u.Name = req.Name;
        u.AvatarUrl = req.AvatarUrl;
        u.PhoneNumber = req.PhoneNumber;
        u.BirthDate = req.BirthDate;
        
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
    }

    public async Task ChangeRoleAsync(int id, ChangeRoleRequest req)
    {
        var u = await _uow.Users.Query().IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        
        if (!Enum.TryParse<UserRole>(req.Role, true, out var role)) 
            throw new ArgumentException("Geçersiz rol.");
            
        u.Role = role;
        
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
    }

    public async Task<bool> ToggleActiveAsync(int id)
    {
        var u = await _uow.Users.Query().IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        
        u.IsActive = !u.IsActive;
        
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
        
        return u.IsActive;
    }

    public async Task DeleteAsync(int id)
    {
        var u = await _uow.Users.Query().IgnoreQueryFilters().FirstOrDefaultAsync(x => x.Id == id);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        
        u.IsDeleted = true;
        u.IsActive = false;
        
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
    }
    public async Task UpdateAvatarAsync(int currentUserId, string avatarUrl)
    {
        var u = await _uow.Users.GetByIdAsync(currentUserId);
        if (u == null) throw new KeyNotFoundException("Kullanıcı bulunamadı.");
        u.AvatarUrl = avatarUrl;
        _uow.Users.Update(u);
        await _uow.SaveChangesAsync();
    }
}
