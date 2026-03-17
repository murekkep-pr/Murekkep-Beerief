using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

/// <summary>
/// Proje takımı üyesi — Legacy: proje_takimi tablosu
/// </summary>
public class ProjectTeamMember : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public bool IsCompleted { get; set; } = false;    // durum (0=devam ediyor, 1=tamamlandı)
    public DateTime? Deadline { get; set; }            // eklemetarihi (termin tarihi)
}
