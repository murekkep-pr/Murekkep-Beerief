using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IReportService
{
    Task<byte[]> GenerateExcelReportAsync(DateTime startDate, DateTime endDate);
    Task<byte[]> GenerateClientPdfReportAsync(int clientId, DateTime startDate, DateTime endDate);
    Task<ReportStatsDto> GetStatsAsync(DateTime startDate, DateTime endDate);
}
