using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IDashboardService
{
    Task<DashboardStatsDto> GetStatsAsync(int currentUserId, string currentUserRole);
}
