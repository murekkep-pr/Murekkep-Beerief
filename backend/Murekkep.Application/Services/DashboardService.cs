using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;
using Murekkep.Domain.Enums;

namespace Murekkep.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IUnitOfWork _uow;

    public DashboardService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<DashboardStatsDto> GetStatsAsync(int currentUserId, string currentUserRole)
    {
        bool isPowerUser = currentUserRole is "Admin" or "ClientManager";

        // 1. Devam Eden Briefler (Active Briefs)
        IQueryable<Brief> briefQuery = _uow.Briefs.Query().Include(b => b.Client).Include(b => b.ProjectTeam);

        if (!isPowerUser)
        {
            briefQuery = briefQuery.Where(b => 
                b.ProjectTeam.Any(pt => pt.UserId == currentUserId)
            );
        }

        var activeBriefCount = await briefQuery.CountAsync(b => b.Status == BriefStatus.Active);

        // 2. Tamamlanan Briefler (Completed Briefs)
        IQueryable<Brief> completedQuery = _uow.Briefs.Query().IgnoreQueryFilters()
            .Where(b => !b.IsDeleted && b.Status == BriefStatus.Completed);

        if (!isPowerUser)
            completedQuery = completedQuery.Where(b => b.ProjectTeam.Any(pt => pt.UserId == currentUserId));

        var completedBriefCount = await completedQuery.CountAsync();

        // 3. Bekleyen Revizeler / İşler (Pending Revisions / Assignments)
        // Sadece üzerinde aktif bir revize talebi olanlar veya atanmış bir alt görevi olanlar sayılır.
        IQueryable<ProjectTeamMember> ptQuery = _uow.ProjectTeamMembers.Query()
            .Include(pt => pt.Brief)
            .Where(pt => !pt.IsCompleted && pt.Brief.Status == BriefStatus.Active);

        if (!isPowerUser)
        {
            ptQuery = ptQuery.Where(pt => pt.UserId == currentUserId);
            // Non-power user için: Kendisine revize gelmiş mi veya atanmış bir alt görevi var mı?
            ptQuery = ptQuery.Where(pt => 
                _uow.Revisions.Query().Any(r => r.BriefId == pt.BriefId && r.TargetUserId == pt.UserId) ||
                _uow.TaskAssignees.Query().Any(ta => ta.UserId == pt.UserId && ta.BriefTask.BriefId == pt.BriefId && !ta.BriefTask.IsCompleted)
            );
        }
        else
        {
            // Power user için: Herhangi bir ekip üyesine revize gelmiş mi veya atanmış alt görevi var mı?
            ptQuery = ptQuery.Where(pt => 
                _uow.Revisions.Query().Any(r => r.BriefId == pt.BriefId && r.TargetUserId == pt.UserId) ||
                _uow.TaskAssignees.Query().Any(ta => ta.UserId == pt.UserId && ta.BriefTask.BriefId == pt.BriefId && !ta.BriefTask.IsCompleted)
            );
        }

        var pendingRevisionCount = await ptQuery.CountAsync();

        var totalClientCount = isPowerUser
            ? await _uow.Clients.Query().CountAsync()
            : 0;

        var totalUserCount = currentUserRole == "Admin"
            ? await _uow.Users.Query().IgnoreQueryFilters().CountAsync(u => !u.IsDeleted)
            : 0;

        var recentBriefs = await briefQuery
            .OrderByDescending(b => b.CreatedAt)
            .Take(5)
            .Select(b => new BriefSummaryDto(
                b.Id, b.Code, b.Name, b.Status.ToString(), b.Client.Name, b.StartDate, b.ProjectTeam.Count))
            .ToListAsync();

        return new DashboardStatsDto(
            activeBriefCount,
            completedBriefCount,
            pendingRevisionCount,
            totalClientCount,
            totalUserCount,
            recentBriefs
        );
    }
}
