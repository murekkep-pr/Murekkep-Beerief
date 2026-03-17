# Backend için .NET Multi-Stage Build Dockerfile
# Hetzner üzerinde production build için optimize edilmiştir.

# ─── STAGE 1: Build ──────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Proje dosyalarını kopyala ve restore et (cache katmanı için önce)
COPY Murekkep.Api/Murekkep.Api.csproj                       Murekkep.Api/
COPY Murekkep.Application/Murekkep.Application.csproj       Murekkep.Application/
COPY Murekkep.Domain/Murekkep.Domain.csproj                 Murekkep.Domain/
COPY Murekkep.Infrastructure/Murekkep.Infrastructure.csproj Murekkep.Infrastructure/
COPY Murekkep.Persistence/Murekkep.Persistence.csproj       Murekkep.Persistence/

RUN dotnet restore Murekkep.Api/Murekkep.Api.csproj

# Kaynak kodları kopyala ve publish et
COPY . .
RUN dotnet publish Murekkep.Api/Murekkep.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

# ─── STAGE 2: Runtime ────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Güvenlik: root olmayan kullanıcı
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

# Upload klasörünü oluştur (dosya yüklemeleri için)
RUN mkdir -p /app/wwwroot/upload && chown -R appuser:appgroup /app/wwwroot

COPY --from=build /app/publish .

# EF migration'ları otomatik uygula (entrypoint'e bırakıldı)
USER appuser

EXPOSE 8080
ENTRYPOINT ["dotnet", "Murekkep.Api.dll"]
