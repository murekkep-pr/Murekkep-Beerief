using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Murekkep.Application;
using Murekkep.Application.Interfaces;
using Murekkep.Persistence;
using Murekkep.Api.BackgroundServices;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Layer Registrations
builder.Services.AddApplicationServices();
builder.Services.AddPersistenceServices(builder.Configuration);

// External Services
builder.Services.AddHttpClient();
builder.Services.AddScoped<IEmailService, Murekkep.Infrastructure.Services.EmailService>();
builder.Services.AddScoped<IOneSignalService, Murekkep.Infrastructure.Services.OneSignalService>();

// CORS for Frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://178.104.70.161")
               .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // needed for refresh tokens via http-only cookie if we wanted, or just raw headers
    });
});

// JWT Auth Configuration
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = Encoding.UTF8.GetBytes(jwtSettings["Secret"]!);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(secretKey)
    };
});

builder.Services.AddAuthorization();

builder.Services.AddHostedService<DailyScheduleCronService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<Murekkep.Persistence.Contexts.AppDbContext>();
    context.Database.Migrate();

    // Veritabanı Seeding (Yeni Merkezi Sınıf)
    Murekkep.Persistence.DbInitializer.Seed(context);
}

app.UseStaticFiles(); // Dosya erişimi için (upload klasörü wwwroot altında)
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
