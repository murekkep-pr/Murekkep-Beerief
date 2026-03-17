using Microsoft.EntityFrameworkCore;
using Murekkep.Application.Interfaces;
using Murekkep.Domain.Common;
using Murekkep.Domain.Entities;

namespace Murekkep.Persistence.Contexts;

public class AppDbContext : DbContext, IAppDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }
    public DbSet<Client> Clients { get; set; }
    public DbSet<ServiceItem> ServiceItems { get; set; }
    public DbSet<Brief> Briefs { get; set; }
    public DbSet<ProjectTeamMember> ProjectTeamMembers { get; set; }
    public DbSet<Revision> Revisions { get; set; }
    public DbSet<BriefTask> BriefTasks { get; set; }
    public DbSet<TaskAssignee> TaskAssignees { get; set; }
    public DbSet<WorkFile> WorkFiles => Set<WorkFile>();
    public DbSet<WorkDefinitionDoc> WorkDefinitionDocs => Set<WorkDefinitionDoc>();
    public DbSet<ExampleWork> ExampleWorks => Set<ExampleWork>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();
    public DbSet<CreativeIdea> CreativeIdeas { get; set; }
    public DbSet<BriefComment> BriefComments { get; set; }
    public DbSet<DailySchedule> DailySchedules { get; set; }
    public DbSet<Notification> Notifications { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Global soft-delete filters
        modelBuilder.Entity<User>().HasQueryFilter(x => !x.IsDeleted);
        modelBuilder.Entity<Client>().HasQueryFilter(x => !x.IsDeleted);
        modelBuilder.Entity<Brief>().HasQueryFilter(x => !x.IsDeleted);
        modelBuilder.Entity<ServiceItem>().HasQueryFilter(x => !x.IsDeleted);

        // User
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Email).IsRequired().HasMaxLength(150);
            e.Property(x => x.Name).IsRequired().HasMaxLength(150);
        });

        // Client
        modelBuilder.Entity<Client>(e =>
        {
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
        });

        // ServiceItem
        modelBuilder.Entity<ServiceItem>(e =>
        {
            e.Property(x => x.Code).HasMaxLength(50);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
        });

        // Brief
        modelBuilder.Entity<Brief>(e =>
        {
            e.Property(x => x.Code).HasMaxLength(50);
            e.Property(x => x.Name).IsRequired().HasMaxLength(300);
            e.HasOne(x => x.Client).WithMany(c => c.Briefs).HasForeignKey(x => x.ClientId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.CreatedByUser).WithMany().HasForeignKey(x => x.CreatedByUserId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.ServiceItem).WithMany().HasForeignKey(x => x.ServiceItemId).OnDelete(DeleteBehavior.SetNull);
        });

        // ProjectTeamMember
        modelBuilder.Entity<ProjectTeamMember>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.ProjectTeam).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(x => new { x.BriefId, x.UserId }).IsUnique();
        });

        // Revision
        modelBuilder.Entity<Revision>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.Revisions).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.TargetUser).WithMany().HasForeignKey(x => x.TargetUserId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.AddedByUser).WithMany().HasForeignKey(x => x.AddedByUserId).OnDelete(DeleteBehavior.Restrict);
        });

        // BriefTask
        modelBuilder.Entity<BriefTask>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.Tasks).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
        });

        // TaskAssignee
        modelBuilder.Entity<TaskAssignee>(e =>
        {
            e.HasOne(x => x.BriefTask).WithMany(t => t.Assignees).HasForeignKey(x => x.BriefTaskId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        // WorkFile
        modelBuilder.Entity<WorkFile>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.WorkFiles).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.UploadedByUser).WithMany().HasForeignKey(x => x.UploadedByUserId).OnDelete(DeleteBehavior.Restrict);
        });

        // WorkDefinitionDoc
        modelBuilder.Entity<WorkDefinitionDoc>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.WorkDefinitionDocs).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
        });

        // ExampleWork
        modelBuilder.Entity<ExampleWork>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.ExampleWorks).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.UploadedByUser).WithMany().HasForeignKey(x => x.UploadedByUserId).OnDelete(DeleteBehavior.SetNull);
        });

        // CreativeIdea
        modelBuilder.Entity<CreativeIdea>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.CreativeIdeas).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.AddedByUser).WithMany().HasForeignKey(x => x.AddedByUserId).OnDelete(DeleteBehavior.Restrict);
        });

        // BriefComment
        modelBuilder.Entity<BriefComment>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.Comments).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        // DailySchedule
        modelBuilder.Entity<DailySchedule>(e =>
        {
            e.HasOne(x => x.Brief).WithMany(b => b.DailySchedules).HasForeignKey(x => x.BriefId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        // Notification
        modelBuilder.Entity<Notification>(e =>
        {
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        // Global DateTime UTC Conversion for PostgreSQL
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entityType.GetProperties())
            {
                if (property.ClrType == typeof(DateTime))
                {
                    property.SetValueConverter(new Microsoft.EntityFrameworkCore.Storage.ValueConversion.ValueConverter<DateTime, DateTime>(
                        v => v.Kind == DateTimeKind.Utc ? v : DateTime.SpecifyKind(v, DateTimeKind.Utc),
                        v => v));
                }
                else if (property.ClrType == typeof(DateTime?))
                {
                    property.SetValueConverter(new Microsoft.EntityFrameworkCore.Storage.ValueConversion.ValueConverter<DateTime?, DateTime?>(
                        v => v.HasValue ? (v.Value.Kind == DateTimeKind.Utc ? v : DateTime.SpecifyKind(v.Value, DateTimeKind.Utc)) : v,
                        v => v));
                }
            }
        }
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var entries = ChangeTracker.Entries<BaseEntity>();
        foreach (var entry in entries)
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = DateTime.UtcNow;
                entry.Entity.IsDeleted = false;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }
        return base.SaveChangesAsync(cancellationToken);
    }
}
