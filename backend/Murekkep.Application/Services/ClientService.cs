using Microsoft.EntityFrameworkCore;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Entities;
using Murekkep.Domain.Enums;

namespace Murekkep.Application.Services;

public class ClientService : IClientService
{
    private readonly IUnitOfWork _uow;

    public ClientService(IUnitOfWork uow)
    {
        _uow = uow;
    }

    public async Task<PagedResult<ClientListDto>> GetAllAsync(int page, int pageSize, string? search)
    {
        var query = _uow.Clients.Query();
        
        if (!string.IsNullOrEmpty(search))
            query = query.Where(c => c.Name.Contains(search));

        var total = await query.CountAsync();
        var items = await query.OrderBy(c => c.Name)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(c => new ClientListDto(c.Id, c.Name, c.IsActive, c.Briefs.Count(b => !b.IsDeleted)))
            .ToListAsync();

        return new PagedResult<ClientListDto>(items, total, page, pageSize);
    }

    public async Task<ClientDetailDto> GetByIdAsync(int id)
    {
        var c = await _uow.Clients.Query()
            .Include(x => x.Briefs.Where(b => !b.IsDeleted))
                .ThenInclude(b => b.ProjectTeam)
            .FirstOrDefaultAsync(x => x.Id == id);
            
        if (c == null) throw new KeyNotFoundException("Müşteri bulunamadı.");

        return new ClientDetailDto(
            c.Id, c.Name, c.Detail, c.IsActive,
            c.Briefs.Select(b => new BriefSummaryDto(b.Id, b.Code, b.Name, b.Status.ToString(), c.Name, b.StartDate, b.ProjectTeam.Count)).ToList()
        );
    }

    public async Task<ClientListDto> CreateAsync(CreateClientRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name)) throw new ArgumentException("İsim zorunludur.");
        
        var client = new Client { Name = req.Name, Detail = req.Detail };
        
        await _uow.Clients.AddAsync(client);
        await _uow.SaveChangesAsync();
        
        return new ClientListDto(client.Id, client.Name, client.IsActive, 0);
    }

    public async Task UpdateAsync(int id, UpdateClientRequest req)
    {
        var c = await _uow.Clients.GetByIdAsync(id);
        if (c == null) throw new KeyNotFoundException("Müşteri bulunamadı.");
        
        c.Name = req.Name;
        c.Detail = req.Detail;
        c.IsActive = req.IsActive;
        
        _uow.Clients.Update(c);
        await _uow.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var c = await _uow.Clients.Query().Include(x => x.Briefs).FirstOrDefaultAsync(x => x.Id == id);
        if (c == null) throw new KeyNotFoundException("Müşteri bulunamadı.");
        
        if (c.Briefs.Any(b => !b.IsDeleted && b.Status == BriefStatus.Active))
            throw new InvalidOperationException("Aktif brief bulunan müşteri silinemez.");
            
        c.IsDeleted = true;
        _uow.Clients.Update(c);
        await _uow.SaveChangesAsync();
    }
}
