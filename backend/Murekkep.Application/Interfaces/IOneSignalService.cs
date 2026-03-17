namespace Murekkep.Application.Interfaces;

public interface IOneSignalService
{
    Task SendNotificationAsync(string userId, string title, string message, string? url = null);
}
