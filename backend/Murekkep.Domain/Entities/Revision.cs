using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

/// <summary>
/// Revize — Legacy: revizeler tablosu
/// </summary>
public class Revision : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public string? Content { get; set; }
    public string RevisionType { get; set; } = string.Empty;
    public string? TargetWorkReference { get; set; }

    public int TargetUserId { get; set; }
    public User TargetUser { get; set; } = null!;

    public int AddedByUserId { get; set; }
    public User AddedByUser { get; set; } = null!;

    public DateTime? Deadline { get; set; }
    public string? FileUrl { get; set; }
}
