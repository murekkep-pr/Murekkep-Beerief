using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

public class ServiceItem : BaseEntity
{
    public string Code { get; set; } = string.Empty;        // stok_kodu
    public string Name { get; set; } = string.Empty;        // stok_adi
    public double StandardDuration { get; set; }             // stok_sure (saat cinsinden)
    public decimal Point { get; set; }                        // stok_puan
    public decimal Price { get; set; }                        // stok_ucret
    public bool IsActive { get; set; } = true;               // stok_durum
}
