using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IBriefService
{
    Task<PagedResult<BriefSummaryDto>> GetBriefsAsync(int page, int pageSize, string? search, string? status, int? clientId, int currentUserId, string currentUserRole);
    Task<PagedResult<BriefSummaryDto>> GetCompletedAsync(int page, int pageSize, int currentUserId, string currentUserRole);
    Task<List<BriefSummaryDto>> GetPendingApprovalAsync();
    Task<List<MyTaskDto>> GetMyTasksAsync(int currentUserId);
    
    Task<BriefDetailDto> GetByIdAsync(int id, int currentUserId, string currentUserRole);
    
    Task<BriefDetailDto> CreateAsync(CreateBriefRequest req, int currentUserId);
    Task UpdateAsync(int id, UpdateBriefRequest req);
    Task CloseAsync(int id);
    Task SendToClientAsync(int id, bool isSent);
    Task DeleteAsync(int id);

    // Takım Yönetimi
    Task AddTeamMemberAsync(int id, AddTeamMemberRequest req);
    Task RemoveTeamMemberAsync(int id, int userId);
    Task CompleteMyWorkAsync(int id, int currentUserId);

    // Revize
    Task AddRevisionAsync(int id, AddRevisionRequest req, int currentUserId);
    Task DeleteRevisionAsync(int briefId, int revisionId);

    // Görev Yönetimi
    Task AddTaskAsync(int id, AddBriefTaskRequest req);
    Task<bool> ToggleTaskAsync(int id, int taskId);
    Task AssignUserToTaskAsync(int id, int taskId, AssignUserToTaskRequest req);

    // Yorum
    Task AddCommentAsync(int id, AddCommentRequest req, int currentUserId);

    // Yaratıcı Fikir
    Task AddCreativeIdeaAsync(int id, AddCreativeIdeaRequest req, int currentUserId);

    // Dosya Kayıt İşlemleri
    Task AddWorkFileAsync(int briefId, string fileUrl, string? usedVisual, int currentUserId);
    Task AddWorkDefinitionDocAsync(int briefId, string fileUrl);
    Task AddExampleWorkAsync(int briefId, string fileUrl, int currentUserId);
    Task DeleteWorkFileAsync(int briefId, int fileId);

    // Metin Yazarı Alanı
    Task UpdateCopywritingTextAsync(int id, string text);
    Task<string> GetAiSuggestionAsync(string text, List<string> actions);
}
