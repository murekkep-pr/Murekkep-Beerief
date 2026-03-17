using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IDailyScheduleService
{
    Task<List<DailyScheduleDto>> GetMineAsync(int currentUserId, DateTime? date);
    Task<List<object>> GetAgencyAsync(DateTime? date);
    Task AddAsync(int currentUserId, AddToDailyScheduleRequest req);
    Task RemoveAsync(int currentUserId, int id);
}
