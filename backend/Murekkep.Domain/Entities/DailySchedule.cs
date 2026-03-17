using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

public class DailySchedule : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public bool IsClosed { get; set; } = false;
    public DateTime ScheduleDate { get; set; }
}
