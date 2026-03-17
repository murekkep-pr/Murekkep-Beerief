using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

public class Client : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Detail { get; set; }   // JSON detay alanı (musteri_detay)
    public bool IsActive { get; set; } = true;

    public ICollection<Brief> Briefs { get; set; } = new List<Brief>();
}
