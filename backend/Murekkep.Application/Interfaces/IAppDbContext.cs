using Microsoft.EntityFrameworkCore;
using Murekkep.Domain.Entities;

namespace Murekkep.Application.Interfaces;

public interface IAppDbContext
{
    DbSet<User> Users { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<Client> Clients { get; }
    DbSet<ServiceItem> ServiceItems { get; }
    DbSet<Brief> Briefs { get; }
    DbSet<ProjectTeamMember> ProjectTeamMembers { get; }
    DbSet<Revision> Revisions { get; }
    DbSet<BriefTask> BriefTasks { get; }
    DbSet<TaskAssignee> TaskAssignees { get; }
    DbSet<WorkFile> WorkFiles { get; }
    DbSet<WorkDefinitionDoc> WorkDefinitionDocs { get; }
    DbSet<ExampleWork> ExampleWorks { get; }
    DbSet<SystemSetting> SystemSettings { get; }
    DbSet<CreativeIdea> CreativeIdeas { get; }
    DbSet<BriefComment> BriefComments { get; }
    DbSet<DailySchedule> DailySchedules { get; }
    DbSet<Notification> Notifications { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
