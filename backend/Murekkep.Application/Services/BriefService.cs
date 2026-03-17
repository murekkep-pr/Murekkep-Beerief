using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;
using Murekkep.Domain.Enums;

namespace Murekkep.Application.Services;

public class BriefService : IBriefService
{
    private readonly IUnitOfWork _uow;
    private readonly INotificationService _notificationService;
    private readonly IAiService _aiService;

    public BriefService(IUnitOfWork uow, INotificationService notificationService, IAiService aiService)
    {
        _uow = uow;
        _notificationService = notificationService;
        _aiService = aiService;
    }

    public async Task<PagedResult<BriefSummaryDto>> GetBriefsAsync(int page, int pageSize, string? search, string? status, int? clientId, int currentUserId, string currentUserRole)
    {
        IQueryable<Brief> query = _uow.Briefs.Query()
            .Include(b => b.Client)
            .Include(b => b.ProjectTeam);

        if (currentUserRole != "Admin" && currentUserRole != "ClientManager")
        {
            query = query.Where(b => 
                b.ProjectTeam.Any(pt => pt.UserId == currentUserId)
            );
        }
        
        if (!string.IsNullOrEmpty(search))
            query = query.Where(b => b.Name.Contains(search) || b.Code.Contains(search));

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<BriefStatus>(status, true, out var briefStatus))
            query = query.Where(b => b.Status == briefStatus);

        if (clientId.HasValue)
            query = query.Where(b => b.ClientId == clientId.Value);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(b => b.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(b => new BriefSummaryDto(
                b.Id, b.Code, b.Name,
                b.Status.ToString(),
                b.Client.Name,
                b.StartDate,
                b.ProjectTeam.Count
            ))
            .ToListAsync();

        return new PagedResult<BriefSummaryDto>(items, total, page, pageSize);
    }

    public async Task<PagedResult<BriefSummaryDto>> GetCompletedAsync(int page, int pageSize, int currentUserId, string currentUserRole)
    {
        IQueryable<Brief> query = _uow.Briefs.Query().IgnoreQueryFilters()
            .Where(b => !b.IsDeleted && b.Status == BriefStatus.Completed)
            .Include(b => b.Client)
            .Include(b => b.ProjectTeam);

        if (currentUserRole != "Admin" && currentUserRole != "ClientManager")
            query = query.Where(b => b.ProjectTeam.Any(pt => pt.UserId == currentUserId));

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(b => b.CompletedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(b => new BriefSummaryDto(b.Id, b.Code, b.Name, b.Status.ToString(), b.Client.Name, b.StartDate, b.ProjectTeam.Count))
            .ToListAsync();

        return new PagedResult<BriefSummaryDto>(items, total, page, pageSize);
    }

    public async Task<List<BriefSummaryDto>> GetPendingApprovalAsync()
    {
        var items = await _uow.Briefs.Query()
            .Where(b => b.Status == BriefStatus.PendingApproval)
            .Include(b => b.Client)
            .Include(b => b.ProjectTeam)
            .Select(b => new BriefSummaryDto(b.Id, b.Code, b.Name, b.Status.ToString(), b.Client.Name, b.StartDate, b.ProjectTeam.Count))
            .ToListAsync();
            
        return items;
    }

    public async Task<List<MyTaskDto>> GetMyTasksAsync(int currentUserId)
    {
        // 1. Alt görevler (SubTasks)
        var subTasks = await _uow.TaskAssignees.Query()
            .Include(ta => ta.BriefTask).ThenInclude(t => t.Brief)
            .Where(ta => ta.UserId == currentUserId && ta.BriefTask.Brief.Status == BriefStatus.Active)
            .OrderByDescending(ta => ta.BriefTask.Brief.CreatedAt)
            .Select(ta => new MyTaskDto(
                ta.BriefTask.BriefId,
                ta.BriefTask.Brief.Code,
                ta.BriefTask.Brief.Name,
                ta.BriefTaskId,
                ta.BriefTask.Title,
                ta.BriefTask.IsCompleted,
                null,
                "SubTask"
            ))
            .ToListAsync();

        // 2. Brief sorumlulukları (BriefAssignments) - Tüm briefler görünür (Aktif/Biten)
        var briefAssignments = await _uow.ProjectTeamMembers.Query()
            .Include(pt => pt.Brief)
            .Where(pt => pt.UserId == currentUserId)
            .OrderByDescending(pt => pt.Brief.CreatedAt)
            .Select(pt => new {
                pt.BriefId,
                pt.Brief.Code,
                pt.Brief.Name,
                BriefStatus = pt.Brief.Status,
                pt.IsCompleted,
                pt.Deadline,
                pt.Id,
                HasRevision = _uow.Revisions.Query().Any(r => r.BriefId == pt.BriefId && r.TargetUserId == pt.UserId)
            })
            .ToListAsync();

        var briefTasks = briefAssignments.Select(pt => new MyTaskDto(
            pt.BriefId,
            pt.Code,
            pt.Name,
            null,
            pt.BriefStatus == BriefStatus.Completed ? "Tamamlandı" : (pt.HasRevision ? "Revize Bekleniyor" : "Brief Sorumluluğu"),
            pt.IsCompleted,
            pt.Deadline,
            "BriefAssignment",
            pt.Id
        )).ToList();

        return subTasks.Concat(briefTasks)
            .OrderBy(x => x.IsCompleted)
            .ThenByDescending(x => x.Deadline ?? DateTime.MaxValue)
            .ToList();
    }

    public async Task<BriefDetailDto> GetByIdAsync(int id, int currentUserId, string currentUserRole)
    {
        var b = await _uow.Briefs.Query()
            .Include(x => x.Client)
            .Include(x => x.ServiceItem)
            .Include(x => x.CreatedByUser)
            .Include(x => x.ProjectTeam).ThenInclude(pt => pt.User)
            .Include(x => x.Revisions).ThenInclude(r => r.TargetUser)
            .Include(x => x.Revisions).ThenInclude(r => r.AddedByUser)
            .Include(x => x.Tasks).ThenInclude(t => t.Assignees).ThenInclude(a => a.User)
            .Include(x => x.WorkFiles).ThenInclude(w => w.UploadedByUser)
            .Include(x => x.WorkDefinitionDocs)
            .Include(x => x.ExampleWorks).ThenInclude(e => e.UploadedByUser)
            .Include(x => x.CreativeIdeas).ThenInclude(c => c.AddedByUser)
            .Include(x => x.Comments).ThenInclude(c => c.User)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (b == null) throw new KeyNotFoundException("Brief bulunamadı.");

        if (currentUserRole != "Admin" && currentUserRole != "ClientManager")
        {
            if (!b.ProjectTeam.Any(pt => pt.UserId == currentUserId))
                throw new UnauthorizedAccessException("Bu briefe erişim yetkiniz yok.");
        }

        var dto = new BriefDetailDto(
            b.Id, b.Code, b.Name, b.Status.ToString(),
            b.ClientId, b.Client.Name,
            b.ServiceItemId, b.ServiceItem?.Name,
            b.CreatedByUser.Name,
            b.StartDate, b.CompletedAt, b.SentToClient, b.Detail,
            b.ProjectTeam.Select(pt => new ProjectTeamMemberDto(pt.Id, pt.UserId, pt.User.Name, pt.User.Role.ToString(), pt.IsCompleted, pt.Deadline, pt.User.AvatarUrl)).ToList(),
            b.Revisions.Select(r => new RevisionDto(r.Id, r.Content, r.RevisionType, r.TargetWorkReference, r.TargetUser.Name, r.AddedByUser.Name, r.Deadline, r.CreatedAt, r.FileUrl)).ToList(),
            b.Tasks.Select(t => new BriefTaskDto(t.Id, t.Title, t.IsCompleted, t.Assignees.Select(a => new TaskAssigneeDto(a.Id, a.UserId, a.User.Name)).ToList())).ToList(),
            b.WorkFiles.Select(w => new WorkFileDto(w.Id, w.FileUrl, w.UsedVisual, w.UploadedByUser.Name, w.CreatedAt)).ToList(),
            b.WorkDefinitionDocs.Select(d => new WorkDefinitionDocDto(d.Id, d.FileUrl, d.CreatedAt)).ToList(),
            b.ExampleWorks.Select(e => new ExampleWorkDto(e.Id, e.FileUrl, e.UploadedByUser?.Name, e.CreatedAt)).ToList(),
            b.CreativeIdeas.Select(c => new CreativeIdeaDto(c.Id, c.Title, c.Content, c.Approach, c.FileUrl, c.AddedByUser.Name, c.CreatedAt)).ToList(),
            b.Comments.Select(c => new BriefCommentDto(c.Id, c.Message, c.User.Name, c.CreatedAt, c.UserId, c.User.AvatarUrl)).ToList(),
            b.CopywritingText
        );

        return dto;
    }

    public async Task<BriefDetailDto> CreateAsync(CreateBriefRequest req, int currentUserId)
    {
        var client = await _uow.Clients.GetByIdAsync(req.ClientId);
        if (client == null) throw new ArgumentException("Müşteri bulunamadı.");
        if (req.TeamMembers == null || !req.TeamMembers.Any()) throw new ArgumentException("En az bir takım üyesi gereklidir.");

        var code = await GenerateBriefCodeAsync(client.Name);

        var brief = new Brief
        {
            Code = code,
            Name = req.Name,
            ClientId = req.ClientId,
            ServiceItemId = req.ServiceItemId,
            Detail = req.Detail,
            StartDate = DateTime.SpecifyKind(req.StartDate, DateTimeKind.Utc),
            CreatedByUserId = currentUserId,
            Status = BriefStatus.Active
        };

        await _uow.Briefs.AddAsync(brief);
        await _uow.SaveChangesAsync(); // ID oluşması için

        await _uow.ProjectTeamMembers.AddAsync(new ProjectTeamMember
        {
            BriefId = brief.Id,
            UserId = currentUserId,
            Deadline = null
        });

        foreach (var member in req.TeamMembers)
        {
            if (member.UserId == currentUserId) continue;
            await _uow.ProjectTeamMembers.AddAsync(new ProjectTeamMember
            {
                BriefId = brief.Id,
                UserId = member.UserId,
                Deadline = DateTime.SpecifyKind(member.Deadline, DateTimeKind.Utc)
            });
        }

        await _uow.SaveChangesAsync();

        // Takım üyelerine bildirim gönder
        foreach (var member in req.TeamMembers)
        {
            if (member.UserId == currentUserId) continue;
            await _notificationService.CreateAsync(
                member.UserId,
                "Yeni Brief Atandı!",
                $"{brief.Code} kodlu '{brief.Name}' brie'fi size atandı.",
                $"/briefs/{brief.Id}"
            );
        }

        // Yeni oluşturulan brief'in kodunu içeren minimal dto dönelim
        return new BriefDetailDto(brief.Id, brief.Code, brief.Name, brief.Status.ToString(), brief.ClientId, client.Name, null, null, "", brief.StartDate, null, false, brief.Detail, new(), new(), new(), new(), new(), new(), new(), new(), null);
    }

    public async Task UpdateAsync(int id, UpdateBriefRequest req)
    {
        var brief = await _uow.Briefs.GetByIdAsync(id);
        if (brief == null) throw new KeyNotFoundException("Brief bulunamadı.");

        brief.Name = req.Name;
        brief.ClientId = req.ClientId;
        brief.ServiceItemId = req.ServiceItemId;
        brief.Detail = req.Detail;
        brief.StartDate = DateTime.SpecifyKind(req.StartDate, DateTimeKind.Utc);

        _uow.Briefs.Update(brief);
        await _uow.SaveChangesAsync();
    }

    public async Task CloseAsync(int id)
    {
        var brief = await _uow.Briefs.Query()
            .Include(b => b.ProjectTeam)
            .Include(b => b.DailySchedules)
            .FirstOrDefaultAsync(x => x.Id == id);
            
        if (brief == null) throw new KeyNotFoundException("Brief bulunamadı.");

        brief.Status = BriefStatus.Completed;
        brief.CompletedAt = DateTime.UtcNow;

        foreach (var pt in brief.ProjectTeam)
            pt.IsCompleted = true;

        foreach (var ds in brief.DailySchedules)
            ds.IsClosed = true;

        _uow.Briefs.Update(brief);
        await _uow.SaveChangesAsync();
    }

    public async Task SendToClientAsync(int id, bool isSent)
    {
        var brief = await _uow.Briefs.GetByIdAsync(id);
        if (brief == null) throw new KeyNotFoundException("Brief bulunamadı.");
        brief.SentToClient = isSent;
        _uow.Briefs.Update(brief);
        await _uow.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var brief = await _uow.Briefs.GetByIdAsync(id);
        if (brief == null) throw new KeyNotFoundException("Brief bulunamadı.");
        
        _uow.Briefs.Remove(brief);
        await _uow.SaveChangesAsync();
    }

    public async Task AddTeamMemberAsync(int id, AddTeamMemberRequest req)
    {
        var exists = await _uow.ProjectTeamMembers.FirstOrDefaultAsync(p => p.BriefId == id && p.UserId == req.UserId);
        if (exists != null) throw new InvalidOperationException("Kullanıcı zaten takımda.");
        
        await _uow.ProjectTeamMembers.AddAsync(new ProjectTeamMember { 
            BriefId = id, 
            UserId = req.UserId, 
            Deadline = DateTime.SpecifyKind(req.Deadline, DateTimeKind.Utc) 
        });
        await _uow.SaveChangesAsync();
    }

    public async Task RemoveTeamMemberAsync(int id, int userId)
    {
        var member = await _uow.ProjectTeamMembers.FirstOrDefaultAsync(p => p.BriefId == id && p.UserId == userId);
        if (member == null) throw new KeyNotFoundException("Kullanıcı takımda bulunamadı.");
        
        // Hard delete the team member (or soft delete depends on global approach, using Remove from repository which is Soft Delete here)
        _uow.ProjectTeamMembers.Remove(member); 
        await _uow.SaveChangesAsync();
    }

    public async Task CompleteMyWorkAsync(int id, int currentUserId)
    {
        var member = await _uow.ProjectTeamMembers.FirstOrDefaultAsync(p => p.BriefId == id && p.UserId == currentUserId);
        if (member == null) throw new KeyNotFoundException("Görev bulunamadı.");
        member.IsCompleted = !member.IsCompleted;
        _uow.ProjectTeamMembers.Update(member);
        await _uow.SaveChangesAsync();
    }

    public async Task AddRevisionAsync(int id, AddRevisionRequest req, int currentUserId)
    {
        if (req.TargetUserId == 0) throw new ArgumentException("Hedef kullanıcı belirtilmelidir.");

        var targetUser = await _uow.Users.GetByIdAsync(req.TargetUserId);
        if (targetUser == null) throw new ArgumentException("Hedef kullanıcı bulunamadı.");
        
        var revisionType = targetUser.Role == UserRole.Designer ? "grafik" : "metin";

        await _uow.Revisions.AddAsync(new Revision
        {
            BriefId = id,
            TargetUserId = req.TargetUserId,
            AddedByUserId = currentUserId,
            Content = req.Content,
            TargetWorkReference = req.TargetWorkReference,
            RevisionType = revisionType,
            Deadline = req.Deadline.HasValue ? DateTime.SpecifyKind(req.Deadline.Value, DateTimeKind.Utc) : null,
            FileUrl = req.FileUrl
        });

        var teamMember = await _uow.ProjectTeamMembers.FirstOrDefaultAsync(p => p.BriefId == id && p.UserId == req.TargetUserId);
        if (teamMember != null)
        {
            teamMember.IsCompleted = false;
            if (req.Deadline.HasValue) teamMember.Deadline = DateTime.SpecifyKind(req.Deadline.Value, DateTimeKind.Utc);
            _uow.ProjectTeamMembers.Update(teamMember);
        }

        await _uow.SaveChangesAsync();

        // Revize Bildirimi: Hedef kullanıcıya bildir
        var brief2 = await _uow.Briefs.GetByIdAsync(id);
        await _notificationService.CreateAsync(
            req.TargetUserId,
            "Revize Talebi Geldi!",
            $"{brief2?.Code} kodlu brief için revize issteği aldınız: {req.Content?.Substring(0, Math.Min(60, req.Content?.Length ?? 0))}...",
            $"/briefs/{id}"
        );
    }

    public async Task DeleteRevisionAsync(int briefId, int revisionId)
    {
        var revision = await _uow.Revisions.FirstOrDefaultAsync(r => r.Id == revisionId && r.BriefId == briefId);
        if (revision == null) throw new KeyNotFoundException("Revize bulunamadı.");

        _uow.Revisions.Remove(revision);
        await _uow.SaveChangesAsync();
    }

    public async Task AddTaskAsync(int id, AddBriefTaskRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Title)) throw new ArgumentException("Görev adı boş olamaz.");
        await _uow.BriefTasks.AddAsync(new BriefTask { BriefId = id, Title = req.Title });
        await _uow.SaveChangesAsync();
    }

    public async Task<bool> ToggleTaskAsync(int id, int taskId)
    {
        var task = await _uow.BriefTasks.FirstOrDefaultAsync(t => t.Id == taskId && t.BriefId == id);
        if (task == null) throw new KeyNotFoundException("Görev bulunamadı.");
        task.IsCompleted = !task.IsCompleted;
        _uow.BriefTasks.Update(task);
        await _uow.SaveChangesAsync();
        return task.IsCompleted;
    }

    public async Task AssignUserToTaskAsync(int id, int taskId, AssignUserToTaskRequest req)
    {
        var task = await _uow.BriefTasks.FirstOrDefaultAsync(t => t.Id == taskId && t.BriefId == id);
        if (task == null) throw new KeyNotFoundException("Görev bulunamadı.");
        
        var exists = await _uow.TaskAssignees.FirstOrDefaultAsync(a => a.BriefTaskId == taskId && a.UserId == req.UserId);
        if (exists != null) throw new InvalidOperationException("Kullanıcı zaten atanmış.");
        
        await _uow.TaskAssignees.AddAsync(new TaskAssignee { BriefTaskId = taskId, UserId = req.UserId });
        await _uow.SaveChangesAsync();
    }

    public async Task AddCommentAsync(int id, AddCommentRequest req, int currentUserId)
    {
        if (string.IsNullOrWhiteSpace(req.Message) || req.Message.Length < 3)
            throw new ArgumentException("Yorum en az 3 karakter olmalıdır.");
            
        await _uow.BriefComments.AddAsync(new BriefComment { BriefId = id, UserId = currentUserId, Message = req.Message });
        await _uow.SaveChangesAsync();
    }

    public async Task AddCreativeIdeaAsync(int id, AddCreativeIdeaRequest req, int currentUserId)
    {
        if (string.IsNullOrWhiteSpace(req.Title)) throw new ArgumentException("Başlık boş olamaz.");
        await _uow.CreativeIdeas.AddAsync(new CreativeIdea
        {
            BriefId = id,
            Title = req.Title,
            Content = req.Content,
            Approach = req.Approach,
            FileUrl = req.FileUrl,
            AddedByUserId = currentUserId
        });
        await _uow.SaveChangesAsync();
    }

    public async Task AddWorkFileAsync(int briefId, string fileUrl, string? usedVisual, int currentUserId)
    {
        await _uow.WorkFiles.AddAsync(new WorkFile
        {
            BriefId = briefId,
            FileUrl = fileUrl,
            UsedVisual = usedVisual,
            UploadedByUserId = currentUserId
        });

        var teamMember = await _uow.ProjectTeamMembers.FirstOrDefaultAsync(p => p.BriefId == briefId && p.UserId == currentUserId);
        if (teamMember != null)
        {
            teamMember.IsCompleted = true;
            _uow.ProjectTeamMembers.Update(teamMember);
        }

        await _uow.SaveChangesAsync();
    }

    public async Task AddWorkDefinitionDocAsync(int briefId, string fileUrl)
    {
        await _uow.WorkDefinitionDocs.AddAsync(new WorkDefinitionDoc { BriefId = briefId, FileUrl = fileUrl });
        await _uow.SaveChangesAsync();
    }

    public async Task AddExampleWorkAsync(int briefId, string fileUrl, int currentUserId)
    {
        await _uow.ExampleWorks.AddAsync(new ExampleWork
        {
            BriefId = briefId,
            FileUrl = fileUrl,
            UploadedByUserId = currentUserId
        });
        await _uow.SaveChangesAsync();
    }

    public async Task DeleteWorkFileAsync(int briefId, int fileId)
    {
        var file = await _uow.WorkFiles.FirstOrDefaultAsync(w => w.Id == fileId && w.BriefId == briefId);
        if (file == null) throw new KeyNotFoundException("Dosya bulunamadı.");
        
        _uow.WorkFiles.Remove(file);
        await _uow.SaveChangesAsync();
    }

    public async Task UpdateCopywritingTextAsync(int id, string text)
    {
        var brief = await _uow.Briefs.GetByIdAsync(id);
        if (brief == null) throw new KeyNotFoundException("Brief bulunamadı.");
        brief.CopywritingText = text;
        _uow.Briefs.Update(brief);
        await _uow.SaveChangesAsync();
    }

    public async Task<string> GetAiSuggestionAsync(string text, List<string> actions)
    {
        return await _aiService.GetAiSuggestionAsync(text, actions);
    }

    private async Task<string> GenerateBriefCodeAsync(string clientName)
    {
        var initials = string.Concat(
            clientName.Split(' ', StringSplitOptions.RemoveEmptyEntries)
                      .Take(3)
                      .Select(w => char.ToUpperInvariant(w[0]))
        );
        var count = await _uow.Briefs.Query().IgnoreQueryFilters().CountAsync() + 1;
        return $"{initials}-{count:D3}";
    }
}
