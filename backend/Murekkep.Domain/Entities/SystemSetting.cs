using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

public class SystemSetting : BaseEntity
{
    public required string Key { get; set; }
    public required string Value { get; set; }
    public string? Description { get; set; }
}
