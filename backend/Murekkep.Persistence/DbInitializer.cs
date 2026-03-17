using Microsoft.EntityFrameworkCore;
using Murekkep.Domain.Entities;
using Murekkep.Domain.Enums;
using Murekkep.Persistence.Contexts;

namespace Murekkep.Persistence;

public static class DbInitializer
{
    public static void Seed(AppDbContext context)
    {
        context.Database.EnsureCreated();

        // 1. Kullanıcılar
        var hash = BCrypt.Net.BCrypt.HashPassword("123456");

        var usersToSeed = new List<User>
        {
            new User { Email = "admin@murekkep.com", Name = "Admin User", PasswordHash = hash, Role = UserRole.Admin, IsActive = true },
            new User { Email = "mt@murekkep.com", Name = "Müşteri Temsilcisi Ali", PasswordHash = hash, Role = UserRole.ClientManager, IsActive = true },
            new User { Email = "tasarim@murekkep.com", Name = "Grafiker Ayşe", PasswordHash = hash, Role = UserRole.Designer, IsActive = true },
            new User { Email = "metin@murekkep.com", Name = "Metin Yazarı Can", PasswordHash = hash, Role = UserRole.Copywriter, IsActive = true }
        };

        foreach (var user in usersToSeed)
        {
            if (!context.Users.IgnoreQueryFilters().Any(u => u.Email == user.Email))
            {
                context.Users.Add(user);
            }
        }
        context.SaveChanges();

        // 2. Müşteriler
        if (!context.Clients.Any())
        {
            context.Clients.Add(new Client
            {
                Name = "Mürekkep Dijital A.Ş.",
                Detail = "{\"notes\": \"Ana şirket\", \"address\": \"Maslak, İstanbul\"}",
                IsActive = true
            });
            context.Clients.Add(new Client
            {
                Name = "Örnek Teknoloji Ltd.",
                Detail = "{\"notes\": \"Teknoloji partneri\", \"address\": \"Gebze, Kocaeli\"}",
                IsActive = true
            });
            context.SaveChanges();
        }

        // 3. Hizmetler (Stoklar)
        if (!context.ServiceItems.Any())
        {
            context.ServiceItems.Add(new ServiceItem
            {
                Code = "LOG-01",
                Name = "Logotype Tasarımı",
                StandardDuration = 5,
                Point = 10,
                Price = 5000,
                IsActive = true
            });
            context.ServiceItems.Add(new ServiceItem
            {
                Code = "SM-01",
                Name = "Sosyal Medya Yönetimi (Aylık)",
                StandardDuration = 30,
                Point = 5,
                Price = 8000,
                IsActive = true
            });
            context.ServiceItems.Add(new ServiceItem
            {
                Code = "WEB-UI",
                Name = "Web Arayüz Tasarımı",
                StandardDuration = 10,
                Point = 15,
                Price = 12000,
                IsActive = true
            });
            context.SaveChanges();
        }

        // 4. Brief & Takım (Örnek)
        var brief = context.Briefs.IgnoreQueryFilters().FirstOrDefault(u => u.Code == "MD-001");
        if (brief == null)
        {
            var admin = context.Users.IgnoreQueryFilters().First(u => u.Email == "admin@murekkep.com");
            var mtUser = context.Users.IgnoreQueryFilters().First(u => u.Email == "mt@murekkep.com");
            var designerUser = context.Users.IgnoreQueryFilters().First(u => u.Email == "tasarim@murekkep.com");
            var copywriterUser = context.Users.IgnoreQueryFilters().First(u => u.Email == "metin@murekkep.com");
            var client = context.Clients.First();
            var service = context.ServiceItems.First();

            brief = new Brief
            {
                Code = "MD-001",
                Name = "Kurumsal Kimlik Yenileme",
                ClientId = client.Id,
                ServiceItemId = service.Id,
                StartDate = DateTime.UtcNow,
                Detail = "{\"instructions\": \"Mürekkep Dijital için modern logotype çalışması yapılacak.\"}",
                Status = BriefStatus.Active,
                CreatedByUserId = admin.Id
            };
            
            context.Briefs.Add(brief);
            context.SaveChanges();

            // Takım Üyeleri
            var pt_mt = new ProjectTeamMember { BriefId = brief.Id, UserId = mtUser.Id };
            var pt_ds = new ProjectTeamMember { BriefId = brief.Id, UserId = designerUser.Id };
            var pt_cw = new ProjectTeamMember { BriefId = brief.Id, UserId = copywriterUser.Id };
            
            context.ProjectTeamMembers.AddRange(pt_mt, pt_ds, pt_cw);
            
            // Örnek Görevler
            var t1 = new BriefTask { BriefId = brief.Id, Title = "Rakip Analizi", IsCompleted = true };
            var t2 = new BriefTask { BriefId = brief.Id, Title = "Moodboard Hazırlığı", IsCompleted = false };
            var t3 = new BriefTask { BriefId = brief.Id, Title = "Kampanya Metinlerinin Hazırlanması", IsCompleted = false };
            
            context.BriefTasks.AddRange(t1, t2, t3);
            context.SaveChanges();

            // Görev Atamaları
            context.TaskAssignees.Add(new TaskAssignee { BriefTaskId = t3.Id, UserId = copywriterUser.Id });
            
            context.SaveChanges();
        }
        else
        {
            // Brief varsa, metin yazarının takımda olup olmadığını kontrol et
            var copywriterUser = context.Users.IgnoreQueryFilters().FirstOrDefault(u => u.Email == "metin@murekkep.com");
            if (copywriterUser != null && !context.ProjectTeamMembers.Any(pt => pt.BriefId == brief.Id && pt.UserId == copywriterUser.Id))
            {
                context.ProjectTeamMembers.Add(new ProjectTeamMember { BriefId = brief.Id, UserId = copywriterUser.Id });
                context.SaveChanges();
            }
        }
    }
}
