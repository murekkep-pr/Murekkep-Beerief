using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

/// <summary>
/// Brief altındaki alt görev — Legacy: gorevler tablosu
/// </summary>
public class BriefTask : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public string Title { get; set; } = string.Empty;   // gorev_adi
    public bool IsCompleted { get; set; } = false;

    public ICollection<TaskAssignee> Assignees { get; set; } = new List<TaskAssignee>();
}

/// <summary>
/// Göreve atanan kişi — Legacy: gorevliler CSV alanının normalize edilmiş hali
/// </summary>
public class TaskAssignee : BaseEntity
{
    public int BriefTaskId { get; set; }
    public BriefTask BriefTask { get; set; } = null!;

    public int UserId { get; set; }
    public User User { get; set; } = null!;
}
