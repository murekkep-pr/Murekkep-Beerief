using Murekkep.Domain.Common;
using Murekkep.Domain.Enums;

namespace Murekkep.Domain.Entities;

/// <summary>
/// Brief = İş Direktifi. Sistemin çekirdeği.
/// Legacy: briefler tablosu
/// </summary>
public class Brief : BaseEntity
{
    public string Code { get; set; } = string.Empty;            // brief_kodu  (ör: ABC-001)
    public string Name { get; set; } = string.Empty;            // brief_adi
    public BriefStatus Status { get; set; } = BriefStatus.Active; // brief_durum
    public string? Detail { get; set; }                          // brief_detay (JSON)
    public string? CopywritingText { get; set; }                 // metin_yazari_alani

    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;

    public int? ServiceItemId { get; set; }
    public ServiceItem? ServiceItem { get; set; }

    public User CreatedByUser { get; set; } = null!;

    public DateTime StartDate { get; set; }                      // brief_baslangictarihi
    public DateTime? CompletedAt { get; set; }                   // brief_tamamlanmatarihi
    public bool SentToClient { get; set; } = false;             // brief_musteridemi

    // Navigation properties
    public ICollection<ProjectTeamMember> ProjectTeam { get; set; } = new List<ProjectTeamMember>();
    public ICollection<Revision> Revisions { get; set; } = new List<Revision>();
    public ICollection<BriefTask> Tasks { get; set; } = new List<BriefTask>();
    public ICollection<WorkFile> WorkFiles { get; set; } = new List<WorkFile>();
    public ICollection<WorkDefinitionDoc> WorkDefinitionDocs { get; set; } = new List<WorkDefinitionDoc>();
    public ICollection<ExampleWork> ExampleWorks { get; set; } = new List<ExampleWork>();
    public ICollection<CreativeIdea> CreativeIdeas { get; set; } = new List<CreativeIdea>();
    public ICollection<BriefComment> Comments { get; set; } = new List<BriefComment>();
    public ICollection<DailySchedule> DailySchedules { get; set; } = new List<DailySchedule>();
}
