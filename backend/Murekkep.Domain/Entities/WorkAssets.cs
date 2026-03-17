using Murekkep.Domain.Common;

namespace Murekkep.Domain.Entities;

/// <summary>
/// Grafiker çalışma dosyası — Legacy: calismalar tablosu
/// </summary>
public class WorkFile : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public string FileUrl { get; set; } = string.Empty;
    public string? UsedVisual { get; set; }

    public int UploadedByUserId { get; set; }
    public User UploadedByUser { get; set; } = null!;
}

/// <summary>
/// İş Tanımı Belgesi — Legacy: istanimi_belgeler tablosu
/// </summary>
public class WorkDefinitionDoc : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;
    public string FileUrl { get; set; } = string.Empty;
}

/// <summary>
/// Örnek Çalışma — Legacy: ornek_calismalar tablosu
/// </summary>
public class ExampleWork : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;
    public string FileUrl { get; set; } = string.Empty;

    public int? UploadedByUserId { get; set; }
    public User? UploadedByUser { get; set; }
}

/// <summary>
/// Yaratıcı Fikir / Konsept — Legacy: yaratici_fikirler tablosu
/// </summary>
public class CreativeIdea : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public string Title { get; set; } = string.Empty;
    public string? Content { get; set; }
    public string? Approach { get; set; }
    public string? FileUrl { get; set; }

    public int AddedByUserId { get; set; }
    public User AddedByUser { get; set; } = null!;
}

/// <summary>
/// Brief Yorumu — Legacy: yorumlar tablosu
/// </summary>
public class BriefComment : BaseEntity
{
    public int BriefId { get; set; }
    public Brief Brief { get; set; } = null!;

    public string Message { get; set; } = string.Empty;

    public int UserId { get; set; }
    public User User { get; set; } = null!;
}
