using System.Linq.Expressions;
using Murekkep.Domain.Common;

namespace Murekkep.Application.Interfaces;

public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(int id);
    Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> predicate);
    Task<List<T>> GetAllAsync();
    Task<List<T>> GetWhereAsync(Expression<Func<T, bool>> predicate);
    IQueryable<T> Query(); // AsNoTracking by default? Veya normal query, specifik joinler için IQueryable lazim olabilir.
    
    Task AddAsync(T entity);
    Task AddRangeAsync(IEnumerable<T> entities);
    void Update(T entity);
    void Remove(T entity);
    void RemoveRange(IEnumerable<T> entities);
}
