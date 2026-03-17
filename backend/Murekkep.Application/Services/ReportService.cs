using ClosedXML.Excel;
using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;
using Murekkep.Domain.Enums;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace Murekkep.Application.Services;

public class ReportService : IReportService
{
    private readonly IUnitOfWork _uow;

    public ReportService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<ReportStatsDto> GetStatsAsync(DateTime startDate, DateTime endDate)
    {
        var briefs = await _uow.Briefs.Query().IgnoreQueryFilters()
            .Include(b => b.Client)
            .Include(b => b.ProjectTeam).ThenInclude(pt => pt.User)
            .Include(b => b.Revisions)
            .Where(b => b.StartDate >= startDate && b.StartDate <= endDate && !b.IsDeleted)
            .ToListAsync();

        // 1. Müşteri bazlı istatistikler
        var clientStats = briefs
            .GroupBy(b => b.Client.Name)
            .Select(g => new ClientReportItemDto(
                ClientName: g.Key,
                BriefCount: g.Count(),
                RevisionCount: g.Sum(b => b.Revisions?.Count ?? 0),
                TotalHours: g.SelectMany(b => b.ProjectTeam).Count() * 2.0
            ))
            .OrderByDescending(c => c.BriefCount)
            .ToList();

        // 2. Tasarcı / personel iş yükleri
        var designerWorkloads = briefs
            .SelectMany(b => b.ProjectTeam, (brief, member) => new { brief, member })
            .GroupBy(x => x.member.UserId)
            .Select(g => new DesignerWorkloadDto(
                UserName: g.First().member.User.Name,
                Role: g.First().member.User.Role.ToString(),
                AssignedBriefCount: g.Count(),
                CompletedBriefCount: g.Count(x => x.member.IsCompleted)
            ))
            .OrderByDescending(d => d.AssignedBriefCount)
            .ToList();

        // 3. Aylık istatistikler
        var monthlyStats = briefs
            .GroupBy(b => new { b.StartDate.Year, b.StartDate.Month })
            .Select(g => new MonthlyStatDto(
                Month: new DateTime(g.Key.Year, g.Key.Month, 1).ToString("MMM yyyy"),
                BriefCount: g.Count(),
                CompletedCount: g.Count(b => b.Status == BriefStatus.Completed)
            ))
            .OrderBy(m => m.Month)
            .ToList();

        return new ReportStatsDto(clientStats, designerWorkloads, monthlyStats, startDate, endDate);
    }

    public async Task<byte[]> GenerateExcelReportAsync(DateTime startDate, DateTime endDate)
    {
        var briefs = await _uow.Briefs.Query().IgnoreQueryFilters()
            .Include(b => b.Client)
            .Include(b => b.ProjectTeam).ThenInclude(pt => pt.User).ThenInclude(u => u.Role)
            .Include(b => b.Revisions)
            .Where(b => b.StartDate >= startDate && b.StartDate <= endDate && !b.IsDeleted)
            .OrderBy(b => b.StartDate)
            .ToListAsync();

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Brief Raporu");

        // Başlık Satırı
        ws.Cell(1, 1).Value = "KOD";
        ws.Cell(1, 2).Value = "MÜŞTERİ";
        ws.Cell(1, 3).Value = "BAŞLIK";
        ws.Cell(1, 4).Value = "TARİH";
        ws.Cell(1, 5).Value = "DURUM";
        ws.Cell(1, 6).Value = "TOPLAM ADAM/SAAT";
        ws.Cell(1, 7).Value = "REVİZE SAYISI";

        var headerRange = ws.Range(1, 1, 1, 7);
        headerRange.Style.Font.Bold = true;
        headerRange.Style.Fill.BackgroundColor = XLColor.AirForceBlue;
        headerRange.Style.Font.FontColor = XLColor.White;

        int row = 2;
        foreach (var brief in briefs)
        {
            ws.Cell(row, 1).Value = brief.Code;
            ws.Cell(row, 2).Value = brief.Client.Name;
            ws.Cell(row, 3).Value = brief.Name;
            ws.Cell(row, 4).Value = brief.StartDate.ToString("dd.MM.yyyy");
            ws.Cell(row, 5).Value = brief.Status.ToString();

            // Adam / Saat Hesaplaması (Basit Simülasyon, legacy php mantığına göre düzenlenebilir)
            // Örnek: GraphicDesigner Role (ID 4) = 1 çarpan, Copywriter (ID 5) = 0.5 çarpan diyebiliriz.
            double totalHours = 0;
            foreach (var member in brief.ProjectTeam)
            {
                // kullanici_rutbe / rol çarpanı
                double multiplier = member.User.Role == UserRole.Copywriter ? 0.5 : 1.0; 
                // Örnek olarak her bir atama 2 saat sürsün:
                totalHours += (2.0 * multiplier);
            }

            ws.Cell(row, 6).Value = totalHours;
            ws.Cell(row, 7).Value = brief.Revisions?.Count ?? 0;

            row++;
        }

        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    public async Task<byte[]> GenerateClientPdfReportAsync(int clientId, DateTime startDate, DateTime endDate)
    {
        QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;

        var client = await _uow.Clients.GetByIdAsync(clientId);
        if (client == null) throw new KeyNotFoundException("Müşteri bulunamadı.");

        var briefs = await _uow.Briefs.Query().IgnoreQueryFilters()
            .Include(b => b.Revisions)
            .Include(b => b.ProjectTeam).ThenInclude(pt => pt.User)
            .Where(b => b.ClientId == clientId && b.StartDate >= startDate && b.StartDate <= endDate && !b.IsDeleted)
            .OrderBy(b => b.StartDate)
            .ToListAsync();

        var document = QuestPDF.Fluent.Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(QuestPDF.Helpers.PageSizes.A4);
                page.Margin(2, QuestPDF.Infrastructure.Unit.Centimetre);
                page.PageColor(QuestPDF.Helpers.Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11).FontFamily("Arial"));

                page.Header().Element(ComposeHeader);
                page.Content().Element(ComposeContent);
                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Sayfa ");
                    x.CurrentPageNumber();
                    x.Span(" / ");
                    x.TotalPages();
                });
            });

            void ComposeHeader(QuestPDF.Infrastructure.IContainer container)
            {
                container.Row(row =>
                {
                    row.RelativeItem().Column(column =>
                    {
                        column.Item().Text($"{client.Name} - Müşteri Özet Raporu").FontSize(20).SemiBold().FontColor(QuestPDF.Helpers.Colors.Blue.Darken2);
                        column.Item().Text($"Dönem: {startDate:dd.MM.yyyy} - {endDate:dd.MM.yyyy}").FontSize(14).FontColor(QuestPDF.Helpers.Colors.Grey.Medium);
                    });
                });
            }

            void ComposeContent(QuestPDF.Infrastructure.IContainer container)
            {
                container.PaddingVertical(1, QuestPDF.Infrastructure.Unit.Centimetre).Column(column =>
                {
                    column.Spacing(5);

                    column.Item().Element(ComposeTable);

                    column.Item().PaddingTop(25).Text($"Toplam Brief Sayısı: {briefs.Count}").Bold().FontSize(14);
                });
            }

            void ComposeTable(QuestPDF.Infrastructure.IContainer container)
            {
                container.Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(80); // Tarih
                        columns.RelativeColumn(3);  // Başlık
                        columns.RelativeColumn(2);  // Durum
                        columns.ConstantColumn(80); // Revizyon
                    });

                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("Tarih");
                        header.Cell().Element(CellStyle).Text("Brief Başlığı");
                        header.Cell().Element(CellStyle).Text("Durum");
                        header.Cell().Element(CellStyle).Text("Revize");

                        QuestPDF.Infrastructure.IContainer CellStyle(QuestPDF.Infrastructure.IContainer c)
                        {
                            return c.DefaultTextStyle(x => x.SemiBold()).PaddingVertical(5).BorderBottom(1).BorderColor(QuestPDF.Helpers.Colors.Black);
                        }
                    });

                    foreach (var brief in briefs)
                    {
                        table.Cell().Element(CellStyle).Text(brief.StartDate.ToString("dd.MM.yyyy"));
                        table.Cell().Element(CellStyle).Text(brief.Name);
                        table.Cell().Element(CellStyle).Text(brief.Status.ToString());
                        table.Cell().Element(CellStyle).Text((brief.Revisions?.Count ?? 0).ToString());

                        QuestPDF.Infrastructure.IContainer CellStyle(QuestPDF.Infrastructure.IContainer c)
                        {
                            return c.BorderBottom(1).BorderColor(QuestPDF.Helpers.Colors.Grey.Lighten2).PaddingVertical(5);
                        }
                    }
                });
            }
        });

        return document.GeneratePdf();
    }
}
