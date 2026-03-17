using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Murekkep.Persistence.Contexts;

namespace Murekkep.Persistence;

public static class PersistenceServiceRegistration
{
    public static IServiceCollection AddPersistenceServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<AppDbContext>(options =>
            // Using Npgsql for PostgreSQL
            options.UseNpgsql(configuration.GetConnectionString("DefaultConnection")));

        services.AddScoped<Murekkep.Application.Interfaces.IAppDbContext, AppDbContext>();
        services.AddScoped(typeof(Murekkep.Application.Interfaces.IRepository<>), typeof(Murekkep.Persistence.Repositories.Repository<>));
        services.AddScoped<Murekkep.Application.Interfaces.IUnitOfWork, Murekkep.Persistence.Repositories.UnitOfWork>();

        return services;
    }
}
