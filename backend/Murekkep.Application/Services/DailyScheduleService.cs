using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;

namespace Murekkep.Application.Services;

public class DailyScheduleService : IDailyScheduleService
{
    private readonly IUnitOfWork _uow;

    public DailyScheduleService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<List<DailyScheduleDto>> GetMineAsync(int currentUserId, DateTime? date)
    {
        var targetDate = date ?? DateTime.Today;
        
        var items = await _uow.DailySchedules.Query()
            .Include(d => d.Brief).ThenInclude(b => b.Client)
            .Where(d => d.UserId == currentUserId && d.ScheduleDate.Date == targetDate.Date)
            .Select(d => new DailyScheduleDto(d.Id, d.BriefId, d.Brief.Code, d.Brief.Name, d.Brief.Client.Name, d.IsClosed, d.ScheduleDate))
            .ToListAsync();
            
        return items;
    }

    // `object` dönmek Application Service'leri için iyi bir pratik olmayabilir ama şimdilik DTO mevcut değil
    public async Task<List<object>> GetAgencyAsync(DateTime? date)
    {
        var targetDate = date ?? DateTime.Today;
        
        var items = await _uow.DailySchedules.Query()
            .Include(d => d.User)
            .Include(d => d.Brief).ThenInclude(b => b.Client)
            .Where(d => d.ScheduleDate.Date == targetDate.Date && !d.IsClosed)
            .Select(d => (object)new
            {
                d.Id, UserId = d.UserId, UserName = d.User.Name,
                BriefId = d.BriefId, BriefCode = d.Brief.Code,
                BriefName = d.Brief.Name, ClientName = d.Brief.Client.Name,
                d.IsClosed, d.ScheduleDate
            })
            .ToListAsync();
            
        return items;
    }

    public async Task AddAsync(int currentUserId, AddToDailyScheduleRequest req)
    {
        var exists = await _uow.DailySchedules.FirstOrDefaultAsync(d =>
            d.UserId == currentUserId && d.BriefId == req.BriefId && d.ScheduleDate.Date == req.ScheduleDate.Date);
            
        if (exists != null) throw new InvalidOperationException("Bu brief zaten günlük planınızda.");

        await _uow.DailySchedules.AddAsync(new DailySchedule
        {
            BriefId = req.BriefId,
            UserId = currentUserId,
            ScheduleDate = req.ScheduleDate
        });
        
        await _uow.SaveChangesAsync();
    }

    public async Task RemoveAsync(int currentUserId, int id)
    {
        var item = await _uow.DailySchedules.FirstOrDefaultAsync(d => d.Id == id && d.UserId == currentUserId);
        if (item == null) throw new KeyNotFoundException("Günlük plan öğesi bulunamadı.");
        
        _uow.DailySchedules.Remove(item);
        await _uow.SaveChangesAsync();
    }
}
