using Murekkep.Application.DTOs;

namespace Murekkep.Application.Interfaces;

public interface IClientService
{
    Task<PagedResult<ClientListDto>> GetAllAsync(int page, int pageSize, string? search);
    Task<ClientDetailDto> GetByIdAsync(int id);
    Task<ClientListDto> CreateAsync(CreateClientRequest req);
    Task UpdateAsync(int id, UpdateClientRequest req);
    Task DeleteAsync(int id);
}
