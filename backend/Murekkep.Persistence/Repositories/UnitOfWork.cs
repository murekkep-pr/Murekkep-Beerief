using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;
using Murekkep.Persistence.Contexts;

namespace Murekkep.Persistence.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;
    
    // Repositories
    private IRepository<Brief>? _briefs;
    private IRepository<BriefTask>? _briefTasks;
    private IRepository<TaskAssignee>? _taskAssignees;
    private IRepository<Revision>? _revisions;
    private IRepository<ProjectTeamMember>? _projectTeamMembers;
    private IRepository<BriefComment>? _briefComments;
    private IRepository<WorkFile>? _workFiles;
    private IRepository<WorkDefinitionDoc>? _workDocs;
    private IRepository<ExampleWork>? _exampleWorks;
    private IRepository<SystemSetting>? _systemSettings;
    private IRepository<CreativeIdea>? _creativeIdeas;
    private IRepository<Client>? _clients;
    private IRepository<User>? _users;
    private IRepository<ServiceItem>? _serviceItems;
    private IRepository<Notification>? _notifications;
    private IRepository<DailySchedule>? _dailySchedules;
    private IRepository<RefreshToken>? _refreshTokens;

    public UnitOfWork(AppDbContext context)
    {
        _context = context;
    }

    public IRepository<Brief> Briefs => _briefs ??= new Repository<Brief>(_context);
    public IRepository<BriefTask> BriefTasks => _briefTasks ??= new Repository<BriefTask>(_context);
    public IRepository<TaskAssignee> TaskAssignees => _taskAssignees ??= new Repository<TaskAssignee>(_context);
    public IRepository<Revision> Revisions => _revisions ??= new Repository<Revision>(_context);
    public IRepository<ProjectTeamMember> ProjectTeamMembers => _projectTeamMembers ??= new Repository<ProjectTeamMember>(_context);
    public IRepository<BriefComment> BriefComments => _briefComments ??= new Repository<BriefComment>(_context);
    public IRepository<WorkFile> WorkFiles => _workFiles ??= new Repository<WorkFile>(_context);
    public IRepository<WorkDefinitionDoc> WorkDefinitionDocs => _workDocs ??= new Repository<WorkDefinitionDoc>(_context);
    public IRepository<ExampleWork> ExampleWorks => _exampleWorks ??= new Repository<ExampleWork>(_context);
    public IRepository<SystemSetting> SystemSettings => _systemSettings ??= new Repository<SystemSetting>(_context);
    public IRepository<CreativeIdea> CreativeIdeas => _creativeIdeas ??= new Repository<CreativeIdea>(_context);
    public IRepository<Client> Clients => _clients ??= new Repository<Client>(_context);
    public IRepository<User> Users => _users ??= new Repository<User>(_context);
    public IRepository<ServiceItem> ServiceItems => _serviceItems ??= new Repository<ServiceItem>(_context);
    public IRepository<Notification> Notifications => _notifications ??= new Repository<Notification>(_context);
    public IRepository<DailySchedule> DailySchedules => _dailySchedules ??= new Repository<DailySchedule>(_context);
    public IRepository<RefreshToken> RefreshTokens => _refreshTokens ??= new Repository<RefreshToken>(_context);

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
