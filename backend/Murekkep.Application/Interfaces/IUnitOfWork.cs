using Murekkep.Domain.Entities;

namespace Murekkep.Application.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IRepository<Brief> Briefs { get; }
    IRepository<BriefTask> BriefTasks { get; }
    IRepository<TaskAssignee> TaskAssignees { get; }
    IRepository<Revision> Revisions { get; }
    IRepository<ProjectTeamMember> ProjectTeamMembers { get; }
    IRepository<BriefComment> BriefComments { get; }
    IRepository<WorkFile> WorkFiles { get; }
    IRepository<WorkDefinitionDoc> WorkDefinitionDocs { get; }
    IRepository<ExampleWork> ExampleWorks { get; }
    IRepository<SystemSetting> SystemSettings { get; }
    IRepository<CreativeIdea> CreativeIdeas { get; }
    IRepository<Client> Clients { get; }
    IRepository<User> Users { get; }
    IRepository<ServiceItem> ServiceItems { get; }
    IRepository<Notification> Notifications { get; }
    IRepository<DailySchedule> DailySchedules { get; }
    IRepository<RefreshToken> RefreshTokens { get; }

    Task<int> SaveChangesAsync();
}
