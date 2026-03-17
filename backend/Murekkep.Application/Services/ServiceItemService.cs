using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;

namespace Murekkep.Application.Services;

public class ServiceItemService : IServiceItemService
{
    private readonly IUnitOfWork _uow;

    public ServiceItemService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<List<ServiceItemDto>> GetAllAsync(bool activeOnly)
    {
        var query = activeOnly
            ? _uow.ServiceItems.Query().Where(s => s.IsActive)
            : _uow.ServiceItems.Query().IgnoreQueryFilters().Where(s => !s.IsDeleted);

        var items = await query.OrderBy(s => s.Name)
            .Select(s => new ServiceItemDto(s.Id, s.Code, s.Name, s.StandardDuration, s.Point, s.Price, s.IsActive))
            .ToListAsync();
            
        return items;
    }

    public async Task<ServiceItemDto> CreateAsync(CreateServiceItemRequest req)
    {
        var item = new ServiceItem
        {
            Code = req.Code,
            Name = req.Name,
            StandardDuration = req.StandardDuration,
            Point = req.Point,
            Price = req.Price
        };
        
        await _uow.ServiceItems.AddAsync(item);
        await _uow.SaveChangesAsync();
        
        return new ServiceItemDto(item.Id, item.Code, item.Name, item.StandardDuration, item.Point, item.Price, item.IsActive);
    }

    public async Task UpdateAsync(int id, UpdateServiceItemRequest req)
    {
        var item = await _uow.ServiceItems.Query().IgnoreQueryFilters().FirstOrDefaultAsync(s => s.Id == id);
        if (item == null) throw new KeyNotFoundException("Hizmet ögesi bulunamadı.");
        
        item.Code = req.Code;
        item.Name = req.Name;
        item.StandardDuration = req.StandardDuration;
        item.Point = req.Point;
        item.Price = req.Price;
        item.IsActive = req.IsActive;
        
        _uow.ServiceItems.Update(item);
        await _uow.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var item = await _uow.ServiceItems.Query().IgnoreQueryFilters().FirstOrDefaultAsync(s => s.Id == id);
        if (item == null) throw new KeyNotFoundException("Hizmet ögesi bulunamadı.");
        
        item.IsDeleted = true;
        
        _uow.ServiceItems.Update(item);
        await _uow.SaveChangesAsync();
    }

    public async Task<byte[]> ExportExcelAsync()
    {
        var items = await _uow.ServiceItems.Query().OrderBy(s => s.Name).ToListAsync();
        using var workbook = new ClosedXML.Excel.XLWorkbook();
        var ws = workbook.Worksheets.Add("Stok Hizmet Listesi");

        ws.Cell(1, 1).Value = "KOD";
        ws.Cell(1, 2).Value = "HİZMET/ÜRÜN ADI";
        ws.Cell(1, 3).Value = "SÜRE (ADAM/SAAT)";
        ws.Cell(1, 4).Value = "PUAN (REVİZYON)";
        ws.Cell(1, 5).Value = "FİYAT (TL)";

        ws.Range(1, 1, 1, 5).Style.Font.Bold = true;
        ws.Range(1, 1, 1, 5).Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.AirForceBlue;
        ws.Range(1, 1, 1, 5).Style.Font.FontColor = ClosedXML.Excel.XLColor.White;

        int row = 2;
        foreach (var item in items)
        {
            ws.Cell(row, 1).Value = item.Code;
            ws.Cell(row, 2).Value = item.Name;
            ws.Cell(row, 3).Value = item.StandardDuration;
            ws.Cell(row, 4).Value = item.Point;
            ws.Cell(row, 5).Value = item.Price;
            row++;
        }

        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    public async Task ImportExcelAsync(Stream fileStream)
    {
        using var workbook = new ClosedXML.Excel.XLWorkbook(fileStream);
        var ws = workbook.Worksheet(1);
        var rows = ws.RangeUsed().RowsUsed().Skip(1); // İlk satır başlık olduğu için atlanır

        foreach (var row in rows)
        {
            var code = row.Cell(1).GetString();
            var name = row.Cell(2).GetString();
            if (string.IsNullOrWhiteSpace(code) || string.IsNullOrWhiteSpace(name)) continue;

            var duration = row.Cell(3).GetValue<double>();
            var point = row.Cell(4).GetValue<decimal>();
            var price = row.Cell(5).GetValue<decimal>();

            var existingItem = await _uow.ServiceItems.Query().IgnoreQueryFilters().FirstOrDefaultAsync(s => s.Code == code);

            if (existingItem != null)
            {
                existingItem.Name = name;
                existingItem.StandardDuration = duration;
                existingItem.Point = point;
                existingItem.Price = price;
                existingItem.IsDeleted = false; // Varsa ve silinmişse geri getir
                _uow.ServiceItems.Update(existingItem);
            }
            else
            {
                await _uow.ServiceItems.AddAsync(new ServiceItem
                {
                    Code = code,
                    Name = name,
                    StandardDuration = duration,
                    Point = point,
                    Price = price
                });
            }
        }

        await _uow.SaveChangesAsync();
    }
}
