using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IServiceItemService
{
    Task<List<ServiceItemDto>> GetAllAsync(bool activeOnly);
    Task<ServiceItemDto> CreateAsync(CreateServiceItemRequest req);
    Task UpdateAsync(int id, UpdateServiceItemRequest req);
    Task DeleteAsync(int id);
    Task<byte[]> ExportExcelAsync();
    Task ImportExcelAsync(Stream fileStream);
}
