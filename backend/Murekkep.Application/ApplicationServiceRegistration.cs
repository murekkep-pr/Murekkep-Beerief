using System.Reflection;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using Murekkep.Application.Interfaces;
using Murekkep.Application.Services;

namespace Murekkep.Application;

public static class ApplicationServiceRegistration
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        services.AddHttpClient();
        
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBriefService, BriefService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IClientService, ClientService>();
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<IDailyScheduleService, DailyScheduleService>();
        services.AddScoped<IServiceItemService, ServiceItemService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IReportService, ReportService>();
        services.AddScoped<ISettingService, SettingService>();
        services.AddScoped<IAiService, AiService>();

        return services;
    }
}
