# Fikir Havuzu Projesi (.NET 8 + React)

> Çalışanlardan gelen fikir/önerilerin sistematik olarak toplanması, değerlendirilmesi ve uygulanmasını sağlayan modern web uygulaması.

## 🚀 Hızlı Başlangıç

### Gereksinimler
- .NET 8 SDK
- Node.js 18+
- SQL Server Express (veya Docker)

### 1. Yerel Kurulum (SQL Server Express)
```bash
# 1. Backend kurulum
dotnet ef database update --project Fikir.Persistence --startup-project Fikir.Api
dotnet run --project Fikir.Api

# 2. Frontend kurulum (yeni terminal)
cd frontend
npm install
npm run dev
```

### 2. Docker ile Kurulum
```bash
docker compose up --build
```

### 📱 Erişim URL'leri
- **Frontend**: http://localhost:5173
- **API**: http://localhost:5000
- **Swagger**: http://localhost:5000/swagger
- **Docker API**: http://localhost:8080/swagger

### 🔑 Varsayılan Giriş Bilgileri
- **Admin**: `admin@local` / `admin`
- **Test Kullanıcı**: `emircan@gmail.com` / `123`

## 🏗️ Mimari

### 📊 Sistem Bileşen Diyagramı
> **Proje Gereksinimi**: Detaylı sistem bileşen diyagramı için → [**System Architecture**](docs/system-architecture.md)

```mermaid
graph TB
    subgraph "Frontend"
        UI[React 19 + TypeScript]
        MUI[Material-UI]
    end
    
    subgraph "API Layer"
        API[ASP.NET Core 8]
        JWT[JWT Auth]
        Swagger[Swagger/OpenAPI]
    end
    
    subgraph "Business Layer"
        App[Fikir.Application]
        Domain[Fikir.Domain]
    end
    
    subgraph "Data Layer"
        EF[Entity Framework]
        DB[(SQL Server)]
    end
    
    UI --> API
    API --> App
    App --> Domain
    App --> EF
    EF --> DB
    
    classDef frontend fill:#e1f5fe
    classDef api fill:#f3e5f5
    classDef business fill:#e8f5e8
    classDef data fill:#fce4ec
    
    class UI,MUI frontend
    class API,JWT,Swagger api
    class App,Domain business
    class EF,DB data
```

### Backend (.NET 8)
- **Fikir.Api**: Web API, JWT Authentication, Swagger
- **Fikir.Application**: DTOs, FluentValidation
- **Fikir.Domain**: Entity Models, Business Logic
- **Fikir.Persistence**: EF Core, DbContext, Migrations
- **Fikir.Infrastructure**: External Services
- **Test Projects**: Unit & Integration Tests

### Frontend (React 19)
- **React 19** + **TypeScript**
- **Material-UI (MUI)** - Modern component library
- **React Router** - SPA routing
- **Responsive Design** - Mobile-first approach

### Veritabanı
- **SQL Server** / **SQL Server Express**
- **Entity Framework Core** ORM
- **Code-First** migrations
- **Audit Trail** - Otomatik değişiklik takibi
- **Request Logging** - API çağrı logları

## 📦 Önemli Paketler

### Backend
- Microsoft.EntityFrameworkCore.SqlServer
- FluentValidation.AspNetCore
- Microsoft.AspNetCore.Authentication.JwtBearer
- Swashbuckle.AspNetCore (Swagger)
- BCrypt.Net-Next

### Frontend  
- @mui/material & @mui/icons-material
- react-router-dom
- notistack (notifications)

## ⚙️ Yapılandırma

### appsettings.json
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.\\SQLEXPRESS;Database=FikirDb;Trusted_Connection=True;..."
  },
  "Jwt": {
    "Issuer": "FikirIssuer",
    "Audience": "FikirAudience", 
    "Key": "your-secret-key",
    "ExpireMinutes": 120
  }
}
```

## 🔌 API Endpoints

### 🔐 Authentication (`/api/auth`)
```http
POST /api/auth/login          # Giriş yapma
POST /api/auth/refresh        # Token yenileme  
POST /api/auth/logout         # Çıkış yapma
```

### 👤 Kullanıcı Yönetimi (`/api/users`)
```http
GET    /api/users                        # Kullanıcı listesi
GET    /api/users/{id}                   # Kullanıcı detayı
GET    /api/users/me                     # Mevcut kullanıcı bilgisi
POST   /api/users                       # Kullanıcı oluştur
PUT    /api/users/{id}                   # Kullanıcı güncelle
POST   /api/users/{id}/deactivate       # Kullanıcıyı pasif et
POST   /api/users/{id}/activate         # Kullanıcıyı aktif et
GET    /api/users/{id}/permissions      # Kullanıcı yetkileri
GET    /api/users/{id}/evaluated-ideas  # Değerlendirdiği fikirler
GET    /api/users/{id}/evaluated-suggestions # Değerlendirdiği öneriler
```

### 💡 Fikir Yönetimi (`/api/ideas`)
```http
GET    /api/ideas                       # Fikir listesi (filtreleme destekli)
GET    /api/ideas/{id}                  # Fikir detayı  
POST   /api/ideas                       # Fikir oluştur (dosya yükleme destekli)
POST   /api/ideas/{id}/evaluate         # Fikir değerlendir [Auth: IDEA_EVALUATE]
GET    /api/ideas/{id}/evaluations      # Fikir değerlendirmeleri
```

### 📝 Öneri Yönetimi (`/api/suggestions`)
```http
GET    /api/suggestions                 # Öneri listesi (filtreleme destekli)
GET    /api/suggestions/{id}            # Öneri detayı
POST   /api/suggestions                 # Öneri oluştur [Auth]
POST   /api/suggestions/{id}/evaluate   # Öneri değerlendir [Auth: SUGGESTION_EVALUATE] 
GET    /api/suggestions/{id}/evaluations # Öneri değerlendirmeleri
```

### 🔒 Yetki Yönetimi (`/api/permissions`)
```http
POST   /api/permissions/grant           # Yetki ver [Auth: USER_PERMISSION_GRANT]
POST   /api/permissions/revoke          # Yetki kaldır [Auth: USER_PERMISSION_REVOKE]
```

### 📊 Filtreleme Parametreleri
```http
GET /api/ideas?title=&subject=&dateFrom=&dateTo=&createdByEmail=
GET /api/suggestions?title=&subject=&dateFrom=&dateTo=&createdByEmail=
```

## 🛡️ Güvenlik Özellikleri

- **JWT Authentication** - Stateless token tabanlı kimlik doğrulama
- **Role-based Authorization** - Rol tabanlı yetkilendirme  
- **Permission Policies** - Granular yetki kontrolü
- **BCrypt Password Hashing** - Güvenli şifre saklama
- **Rate Limiting** - DDoS koruması
- **CORS Policy** - Cross-origin güvenliği
- **Request Logging** - Güvenlik audit trail

## 📱 Frontend Özellikler

### 🎨 Kullanıcı Arayüzü
- **Modern Material Design** - Google'ın tasarım dili
- **Responsive Layout** - Mobil uyumlu tasarım
- **Loading States** - Kullanıcı deneyimi
- **Error Handling** - Hata yönetimi
- **Notifications** - Toast bildirimleri

### 📄 Sayfalar
- **Dashboard** - Ana sayfa ve istatistikler
- **Login/Register** - Kimlik doğrulama
- **Ideas Management** - Fikir CRUD işlemleri
- **Suggestions Management** - Öneri CRUD işlemleri  
- **User Management** - Kullanıcı yönetimi
- **Permissions** - Yetki yönetimi
- **Profile** - Kullanıcı profili

## 🔧 Geliştirme

### Test Akışı
1. **Giriş Yap**
```json
POST /api/auth/login
{
  "email": "admin@local",
  "password": "admin"
}
```

2. **Token ile API Çağrıları**
```http
Authorization: Bearer <your-jwt-token>
```

### Dosya Yükleme
```http
POST /api/ideas
Content-Type: multipart/form-data

- title: "Fikir başlığı"
- subject: "Product"
- benefit: "Sağladığı fayda"  
- description: "Detaylı açıklama"
- files[]: dosya1.pdf, dosya2.jpg
```

## 📊 Özellikler

### ✅ Tamamlanan Modüller
- [x] **Kullanıcı Yönetimi** - CRUD, aktivasyon, yetki kontrolü
- [x] **Fikir Yönetimi** - CRUD, dosya yükleme, değerlendirme
- [x] **Öneri Yönetimi** - CRUD, değerlendirme sistemi
- [x] **Yetki Yönetimi** - Role-based permissions
- [x] **Authentication** - JWT token sistemi
- [x] **Frontend** - React SPA uygulaması
- [x] **Docker Support** - Containerization
- [x] **API Documentation** - Swagger/OpenAPI

### 🔄 Ek Özellikler
- **Audit Trail** - Tüm değişikliklerin otomatik kaydı
- **Request Logging** - API çağrı logları
- **Rate Limiting** - Performans koruması  
- **Health Checks** - Sistem durumu kontrolü
- **Migration Support** - Veritabanı versiyonlama

## 🐳 Docker

```yaml
# docker-compose.yml ile tam stack
services:
  - sqlserver (MSSQL 2022)
  - api (.NET 8 Web API)
```

## 📝 Notlar

- **Şifreler** BCrypt ile hashlenir
- **Dosyalar** `uploads/` klasöründe saklanır  
- **Değerlendirmeler** policy tabanlı yetki kontrolü gerektirir
- **Audit logs** tüm entity değişikliklerini otomatik takip eder
- **Rate limiting** IP bazında dakikada 100 istek sınırı

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.

### MIT Lisansı Özellikleri
- ✅ **Ticari Kullanım** - Ticari projelerinizde kullanabilirsiniz
- ✅ **Değiştirme** - Kodu istediğiniz gibi değiştirebilirsiniz  
- ✅ **Dağıtım** - Kopyalayıp dağıtabilirsiniz
- ✅ **Özel Kullanım** - Kişisel projelerinizde kullanabilirsiniz
- ❌ **Sorumluluk** - Yazarlar herhangi bir sorumluluk kabul etmez
- ❌ **Garanti** - Herhangi bir garanti verilmez

## 👨‍💻 Geliştirici

**Emircan** - Fikir Havuzu Projesi  
📧 İletişim için GitHub üzerinden mesaj gönderebilirsiniz.

---

⭐ **Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!**
