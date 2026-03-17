using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Application.Services;

public class NotificationService : INotificationService
{
    private readonly IUnitOfWork _uow;
    private readonly IOneSignalService _oneSignalService;

    public NotificationService(IUnitOfWork uow, IOneSignalService oneSignalService)
    {
        _uow = uow;
        _oneSignalService = oneSignalService;
    }

    public async Task<List<NotificationDto>> GetMineAsync(int currentUserId, int page, int pageSize)
    {
        var items = await _uow.Notifications.Query()
            .Where(n => n.UserId == currentUserId)
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(n => new NotificationDto(n.Id, n.Title, n.Message, n.Url, n.IsRead, n.CreatedAt))
            .ToListAsync();
            
        return items;
    }

    public async Task<int> GetUnreadCountAsync(int currentUserId)
    {
        return await _uow.Notifications.Query().CountAsync(n => n.UserId == currentUserId && !n.IsRead);
    }

    public async Task MarkReadAsync(int currentUserId, int id)
    {
        var n = await _uow.Notifications.FirstOrDefaultAsync(x => x.Id == id && x.UserId == currentUserId);
        if (n == null) throw new KeyNotFoundException("Bildirim bulunamadı.");
        
        n.IsRead = true;
        _uow.Notifications.Update(n);
        await _uow.SaveChangesAsync();
    }

    public async Task MarkAllReadAsync(int currentUserId)
    {
        var unread = await _uow.Notifications.Query().Where(n => n.UserId == currentUserId && !n.IsRead).ToListAsync();
        foreach (var n in unread)
        {
            n.IsRead = true;
            _uow.Notifications.Update(n);
        }
        await _uow.SaveChangesAsync();
    }

    public async Task CreateAsync(int targetUserId, string title, string message, string? url = null)
    {
        await _uow.Notifications.AddAsync(new Murekkep.Domain.Entities.Notification
        {
            UserId = targetUserId,
            Title = title,
            Message = message,
            Url = url,
            IsRead = false
        });
        await _uow.SaveChangesAsync();

        // OneSignal Push Bildirimi Gönder
        await _oneSignalService.SendNotificationAsync(targetUserId.ToString(), title, message, url);
    }
}
