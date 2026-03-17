namespace Murekkep.Application.DTOs;

// ─── CLIENT (MÜŞTERI) ─────────────────────────────────────────────────────────

public record ClientListDto(int Id, string Name, bool IsActive, int BriefCount);
public record ClientDetailDto(int Id, string Name, string? Detail, bool IsActive, List<BriefSummaryDto> Briefs);
public record CreateClientRequest(string Name, string? Detail);
public record UpdateClientRequest(string Name, string? Detail, bool IsActive);

// ─── SERVICE ITEM (STOK) ─────────────────────────────────────────────────────

public record ServiceItemDto(int Id, string Code, string Name, double StandardDuration, decimal Point, decimal Price, bool IsActive);
public record CreateServiceItemRequest(string Code, string Name, double StandardDuration, decimal Point, decimal Price);
public record UpdateServiceItemRequest(string Code, string Name, double StandardDuration, decimal Point, decimal Price, bool IsActive);

// ─── BRIEF ────────────────────────────────────────────────────────────────────

public record BriefSummaryDto(int Id, string Code, string Name, string Status, string ClientName, DateTime StartDate, int TeamMemberCount);

public record BriefDetailDto(
    int Id, string Code, string Name, string Status,
    int ClientId, string ClientName,
    int? ServiceItemId, string? ServiceItemName,
    string CreatedByName,
    DateTime StartDate, DateTime? CompletedAt,
    bool SentToClient, string? Detail,
    List<ProjectTeamMemberDto> ProjectTeam,
    List<RevisionDto> Revisions,
    List<BriefTaskDto> Tasks,
    List<WorkFileDto> WorkFiles,
    List<WorkDefinitionDocDto> WorkDefinitionDocs,
    List<ExampleWorkDto> ExampleWorks,
    List<CreativeIdeaDto> CreativeIdeas,
    List<BriefCommentDto> Comments,
    string? CopywritingText
);

public record CreateBriefRequest(
    string Name,
    int ClientId,
    int? ServiceItemId,
    string? Detail,
    DateTime StartDate,
    List<TeamMemberInput> TeamMembers
);

public record TeamMemberInput(int UserId, DateTime Deadline);

public record UpdateBriefRequest(
    string Name,
    int ClientId,
    int? ServiceItemId,
    string? Detail,
    DateTime StartDate
);

public record UpdateCopywritingTextRequest(string Text);
public record AiAssistRequest(string Text, List<string> Actions); // Multi-action support
public record AiAssistResponse(string SuggestedText);

// ─── PROJECT TEAM ────────────────────────────────────────────────────────────

public record ProjectTeamMemberDto(int Id, int UserId, string UserName, string UserRole, bool IsCompleted, DateTime? Deadline, string? AvatarUrl = null);
public record AddTeamMemberRequest(int UserId, DateTime Deadline);

// ─── REVISION ────────────────────────────────────────────────────────────────

public record RevisionDto(int Id, string? Content, string RevisionType, string? TargetWorkReference, string TargetUserName, string AddedByName, DateTime? Deadline, DateTime CreatedAt, string? FileUrl);
public record AddRevisionRequest(int TargetUserId, string? Content, string? TargetWorkReference, DateTime? Deadline, string? FileUrl);

// ─── BRIEF TASK ──────────────────────────────────────────────────────────────

public record BriefTaskDto(int Id, string Title, bool IsCompleted, List<TaskAssigneeDto> Assignees);
public record TaskAssigneeDto(int Id, int UserId, string UserName);
public record AddBriefTaskRequest(string Title);
public record AssignUserToTaskRequest(int UserId);
public record MyTaskDto(int BriefId, string BriefCode, string BriefName, int? TaskId, string TaskTitle, bool IsCompleted, DateTime? Deadline, string TaskType, int? ProjectTeamMemberId = null);

// ─── WORK ASSETS ─────────────────────────────────────────────────────────────

public record WorkFileDto(int Id, string FileUrl, string? UsedVisual, string UploaderName, DateTime CreatedAt);
public record WorkDefinitionDocDto(int Id, string FileUrl, DateTime CreatedAt);
public record ExampleWorkDto(int Id, string FileUrl, string? UploaderName, DateTime CreatedAt);
public record CreativeIdeaDto(int Id, string Title, string? Content, string? Approach, string? FileUrl, string AddedByName, DateTime CreatedAt);
public record AddCreativeIdeaRequest(string Title, string? Content, string? Approach, string? FileUrl);
public record BriefCommentDto(int Id, string Message, string UserName, DateTime CreatedAt, int UserId, string? AvatarUrl = null);
public record AddCommentRequest(string Message);

// ─── DAILY SCHEDULE ──────────────────────────────────────────────────────────

public record DailyScheduleDto(int Id, int BriefId, string BriefCode, string BriefName, string ClientName, bool IsClosed, DateTime ScheduleDate);
public record AddToDailyScheduleRequest(int BriefId, DateTime ScheduleDate);

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

public record DashboardStatsDto(
    int ActiveBriefCount,
    int CompletedBriefCount,
    int PendingRevisionCount,
    int TotalClientCount,
    int TotalUserCount,
    List<BriefSummaryDto> RecentBriefs
);

// ─── REPORTS ─────────────────────────────────────────────────────────────────

public record ClientReportItemDto(string ClientName, int BriefCount, int RevisionCount, double TotalHours);
public record DesignerWorkloadDto(string UserName, string Role, int AssignedBriefCount, int CompletedBriefCount);
public record MonthlyStatDto(string Month, int BriefCount, int CompletedCount);
public record ReportStatsDto(
    List<ClientReportItemDto> ClientStats,
    List<DesignerWorkloadDto> DesignerWorkloads,
    List<MonthlyStatDto> MonthlyStats,
    DateTime PeriodStart,
    DateTime PeriodEnd
);

// ─── USER ─────────────────────────────────────────────────────────────────────

public record UserListDto(int Id, string Name, string Email, string Role, bool IsActive);
public record UserDetailDto(int Id, string Name, string Email, string Role, bool IsActive, string? AvatarUrl, string? OneSignalId, string? PhoneNumber, DateTime? BirthDate);
public record CreateUserRequest(string Name, string Email, string Password, string Role, string? PhoneNumber, DateTime? BirthDate);
public record UpdateUserRequest(string Name, string? AvatarUrl, string? PhoneNumber, DateTime? BirthDate);
public record ChangeRoleRequest(string Role);

// ─── NOTIFICATION ────────────────────────────────────────────────────────────

public record NotificationDto(int Id, string Title, string Message, string? Url, bool IsRead, DateTime CreatedAt);

// ─── PAGINATION ───────────────────────────────────────────────────────────────

public record PagedResult<T>(List<T> Data, int TotalCount, int Page, int PageSize);
