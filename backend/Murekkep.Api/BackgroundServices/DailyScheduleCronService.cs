using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Murekkep.Domain.Entities;
using Murekkep.Persistence.Contexts;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Murekkep.Api.BackgroundServices
{
    public class DailyScheduleCronService : BackgroundService
    {
        private readonly ILogger<DailyScheduleCronService> _logger;
        private readonly IServiceProvider _serviceProvider;

        public DailyScheduleCronService(ILogger<DailyScheduleCronService> logger, IServiceProvider serviceProvider)
        {
            _logger = logger;
            _serviceProvider = serviceProvider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("DailyScheduleCronService is starting.");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await MigrateUnfinishedSchedulesAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error occurred executing DailyScheduleCronService.");
                }

                // Wait for the next hour before checking again. 
                // Or you can configure this to run specifically at night.
                // For demonstration, we'll check every 1 hour.
                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }

            _logger.LogInformation("DailyScheduleCronService is stopping.");
        }

        private async Task MigrateUnfinishedSchedulesAsync(CancellationToken stoppingToken)
        {
            using var scope = _serviceProvider.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            var today = DateTime.SpecifyKind(DateTime.Today.ToUniversalTime(), DateTimeKind.Utc);
            var yesterday = today.AddDays(-1);

            _logger.LogInformation($"Checking uncompleted daily schedules for {yesterday:yyyy-MM-dd} to migrate to {today:yyyy-MM-dd}.");

            // PHP Mantığı:
            // briefler.brief_durum = 1 (Açık)
            // personel.kullanici_rutbe != 2 (Müşteri temsilcisi değil. Ancak yeni sistemde role-based bir check yapabiliriz, veya takımda işini bitirmemiş (durum=0) olan var mı bakarız)
            // gunlukplan.tarih = oncekiGun
            // gunlukplan.plan_durumu = 0 (Plan bitmemiş)
            // proje_takimi.durum = 0 (Takım elemanı işini bitirmemiş)

            var unfinishedPlans = await dbContext.DailySchedules
                .Include(ds => ds.Brief)
                    .ThenInclude(b => b.ProjectTeam)
                .Where(ds => ds.ScheduleDate == yesterday 
                             && !ds.IsClosed 
                             && ds.Brief.Status == Murekkep.Domain.Enums.BriefStatus.Active
                             && ds.Brief.ProjectTeam.Any(pt => !pt.IsCompleted))
                .ToListAsync(stoppingToken);

            int migratedCount = 0;

            foreach (var plan in unfinishedPlans)
            {
                var existsForToday = await dbContext.DailySchedules
                    .AnyAsync(ds => ds.BriefId == plan.BriefId && ds.UserId == plan.UserId && ds.ScheduleDate == today, stoppingToken);

                if (!existsForToday)
                {
                    var newPlan = new DailySchedule
                    {
                        BriefId = plan.BriefId,
                        UserId = plan.UserId,
                        ScheduleDate = today,
                        IsClosed = false
                    };

                    dbContext.DailySchedules.Add(newPlan);
                    migratedCount++;
                }
            }

            if (migratedCount > 0)
            {
                await dbContext.SaveChangesAsync(stoppingToken);
                _logger.LogInformation($"Successfully migrated {migratedCount} uncompleted daily schedules to today.");
            }
            else
            {
                _logger.LogInformation("No uncompleted daily schedules needed migration.");
            }
        }
    }
}
