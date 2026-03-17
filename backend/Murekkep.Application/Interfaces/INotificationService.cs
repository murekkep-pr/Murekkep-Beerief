using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface INotificationService
{
    Task<List<NotificationDto>> GetMineAsync(int currentUserId, int page, int pageSize);
    Task<int> GetUnreadCountAsync(int currentUserId);
    Task MarkReadAsync(int currentUserId, int id);
    Task MarkAllReadAsync(int currentUserId);
    Task CreateAsync(int targetUserId, string title, string message, string? url = null);
}
