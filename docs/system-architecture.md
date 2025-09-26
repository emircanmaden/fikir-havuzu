# Fikir Havuzu - Sistem Bileşen Diyagramı

## 🏗️ Genel Sistem Mimarisi

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React 19 + TypeScript]
        MUI[Material-UI Components]
        Router[React Router]
    end
    
    subgraph "API Gateway"
        API[Fikir.Api - ASP.NET Core 8]
        Swagger[Swagger/OpenAPI]
        JWT[JWT Authentication]
        CORS[CORS Policy]
        Rate[Rate Limiter]
    end
    
    subgraph "Application Layer"
        App[Fikir.Application]
        DTOs[Data Transfer Objects]
        Validators[FluentValidation]
    end
    
    subgraph "Domain Layer"
        Domain[Fikir.Domain]
        Entities[Entity Models]
        Enums[Business Enums]
    end
    
    subgraph "Infrastructure Layer"
        Infra[Fikir.Infrastructure]
        Services[External Services]
    end
    
    subgraph "Persistence Layer"
        Persistence[Fikir.Persistence]
        DbContext[EF Core DbContext]
        Migrations[Code-First Migrations]
    end
    
    subgraph "Database Layer"
        DB[(SQL Server)]
        Tables[Database Tables]
        Indexes[Indexes & Constraints]
    end
    
    subgraph "Cross-Cutting Concerns"
        Logging[Request Logging]
        Audit[Audit Trail]
        Security[BCrypt Hashing]
        Files[File Storage]
    end
    
    %% Connections
    UI --> API
    MUI --> UI
    Router --> UI
    
    API --> App
    API --> JWT
    API --> CORS
    API --> Rate
    
    App --> DTOs
    App --> Validators
    App --> Domain
    
    Domain --> Entities
    Domain --> Enums
    
    App --> Persistence
    Persistence --> DbContext
    Persistence --> Migrations
    
    DbContext --> DB
    DB --> Tables
    DB --> Indexes
    
    API --> Logging
    API --> Audit
    API --> Security
    API --> Files
    
    Infra --> Services
    
    classDef frontend fill:#e1f5fe
    classDef api fill:#f3e5f5
    classDef application fill:#e8f5e8
    classDef domain fill:#fff3e0
    classDef persistence fill:#fce4ec
    classDef database fill:#e0f2f1
    classDef crosscutting fill:#f1f8e9
    
    class UI,MUI,Router frontend
    class API,Swagger,JWT,CORS,Rate api
    class App,DTOs,Validators application
    class Domain,Entities,Enums domain
    class Persistence,DbContext,Migrations persistence
    class DB,Tables,Indexes database
    class Logging,Audit,Security,Files crosscutting
```

## 🔧 Katman Detayları

### 1. **Frontend Layer** (Sunum Katmanı)
- **React 19**: Modern UI framework
- **TypeScript**: Type-safe development
- **Material-UI**: Google Material Design components
- **React Router**: SPA routing yönetimi

### 2. **API Gateway** (Web API Katmanı)
- **ASP.NET Core 8**: RESTful Web API
- **JWT Authentication**: Stateless kimlik doğrulama
- **Swagger/OpenAPI**: API dokümantasyonu
- **CORS Policy**: Cross-origin güvenlik
- **Rate Limiter**: DDoS koruması

### 3. **Application Layer** (Uygulama Katmanı)
- **DTOs**: Data Transfer Objects
- **FluentValidation**: Input validation
- **Business Logic**: Uygulama iş kuralları

### 4. **Domain Layer** (Alan Katmanı)
- **Entity Models**: Core business entities
- **Business Rules**: Domain-specific logic
- **Enums**: Business constants

### 5. **Persistence Layer** (Veri Erişim Katmanı)
- **Entity Framework Core**: ORM
- **DbContext**: Database context
- **Code-First Migrations**: Database versioning

### 6. **Database Layer** (Veritabanı Katmanı)
- **SQL Server**: Relational database
- **Normalized Tables**: 3NF compliance
- **Foreign Keys**: Referential integrity

## 📊 Veri Akış Diyagramı

```mermaid
sequenceDiagram
    participant User as 👤 Kullanıcı
    participant UI as 🖥️ React UI
    participant API as 🔌 Web API
    participant App as 📋 Application
    participant Domain as 🏢 Domain
    participant DB as 🗄️ Database
    
    User->>UI: Fikir oluştur
    UI->>API: POST /api/ideas + JWT
    API->>API: JWT doğrula
    API->>App: CreateIdeaRequest
    App->>App: FluentValidation
    App->>Domain: Idea entity oluştur
    Domain->>DB: EF Core SaveChanges
    DB->>Domain: Entity ID döndür
    Domain->>App: Success response
    App->>API: IdeaResponse DTO
    API->>UI: HTTP 201 Created
    UI->>User: Başarı mesajı göster
```

## 🗄️ Veritabanı Şeması

```mermaid
erDiagram
    Users {
        guid Id PK
        string FirstName
        string LastName
        string Email UK
        string Phone
        string EmployeeNo UK
        string NationalId UK
        string PasswordHash
        bool IsActive
        datetime CreatedAt
        datetime UpdatedAt
    }
    
    Roles {
        guid Id PK
        string Name UK
        string Description
    }
    
    Permissions {
        guid Id PK
        string Code UK
        string Description
    }
    
    Ideas {
        guid Id PK
        guid CreatedByUserId FK
        string Title
        int Subject
        string Benefit
        string Description
        datetime CreatedAt
    }
    
    Suggestions {
        guid Id PK
        guid CreatedByUserId FK
        string Title
        int Subject
        string Benefit
        string Description
        string FilePath
        datetime CreatedAt
        datetime UpdatedAt
    }
    
    IdeaEvaluations {
        guid Id PK
        guid IdeaId FK
        guid EvaluatedByUserId FK
        int Decision
        string Note
        int Score
        datetime EvaluatedAt
    }
    
    SuggestionEvaluations {
        guid Id PK
        guid SuggestionId FK
        guid EvaluatedByUserId FK
        int Decision
        string Note
        int Score
        datetime EvaluatedAt
    }
    
    UserRoles {
        guid Id PK
        guid UserId FK
        guid RoleId FK
    }
    
    RolePermissions {
        guid Id PK
        guid RoleId FK
        guid PermissionId FK
    }
    
    IdeaDocuments {
        guid Id PK
        guid IdeaId FK
        string FileName
        string FilePath
        long FileSize
        string ContentType
        datetime UploadedAt
    }
    
    Users ||--o{ Ideas : creates
    Users ||--o{ Suggestions : creates
    Users ||--o{ IdeaEvaluations : evaluates
    Users ||--o{ SuggestionEvaluations : evaluates
    Users ||--o{ UserRoles : has
    Roles ||--o{ UserRoles : assigned_to
    Roles ||--o{ RolePermissions : has
    Permissions ||--o{ RolePermissions : granted_by
    Ideas ||--o{ IdeaEvaluations : evaluated_by
    Ideas ||--o{ IdeaDocuments : contains
    Suggestions ||--o{ SuggestionEvaluations : evaluated_by
```

## 🔐 Güvenlik Mimarisi

```mermaid
graph LR
    subgraph "Authentication Flow"
        Login[Login Request]
        JWT_Gen[JWT Token Generation]
        JWT_Store[Token Storage]
    end
    
    subgraph "Authorization Flow"
        Request[API Request]
        JWT_Valid[JWT Validation]
        Permission[Permission Check]
        Access[Access Granted/Denied]
    end
    
    subgraph "Security Layers"
        HTTPS[HTTPS Encryption]
        CORS_Policy[CORS Policy]
        Rate_Limit[Rate Limiting]
        BCrypt_Hash[BCrypt Password Hash]
    end
    
    Login --> JWT_Gen
    JWT_Gen --> JWT_Store
    Request --> JWT_Valid
    JWT_Valid --> Permission
    Permission --> Access
    
    classDef security fill:#ffebee
    class Login,JWT_Gen,JWT_Store,Request,JWT_Valid,Permission,Access,HTTPS,CORS_Policy,Rate_Limit,BCrypt_Hash security
```

## 📱 Frontend Bileşen Yapısı

```mermaid
graph TD
    App[App.tsx - Root Component]
    
    subgraph "Pages"
        Login[Login Page]
        Dashboard[Dashboard Page]
        Ideas[Ideas Management]
        Suggestions[Suggestions Management]
        Users[User Management]
        Permissions[Permissions Management]
    end
    
    subgraph "Components"
        Layout[Layout Component]
        ProtectedRoute[Protected Route]
        Forms[Form Components]
        Tables[Table Components]
    end
    
    subgraph "Utils"
        Auth[Auth Utils]
        API[API Utils]
        Hooks[Custom Hooks]
    end
    
    App --> Login
    App --> Dashboard
    App --> Layout
    Layout --> Ideas
    Layout --> Suggestions
    Layout --> Users
    Layout --> Permissions
    
    ProtectedRoute --> Layout
    Forms --> Ideas
    Forms --> Suggestions
    Forms --> Users
    
    Auth --> ProtectedRoute
    API --> Forms
    API --> Tables
    
    classDef page fill:#e3f2fd
    classDef component fill:#f1f8e9
    classDef util fill:#fff8e1
    
    class Login,Dashboard,Ideas,Suggestions,Users,Permissions page
    class Layout,ProtectedRoute,Forms,Tables component
    class Auth,API,Hooks util
```

## 🚀 Deployment Mimarisi

```mermaid
graph TB
    subgraph "Development"
        Dev_Frontend[React Dev Server :5173]
        Dev_API[.NET API :5000]
        Dev_DB[SQL Server Express]
    end
    
    subgraph "Docker Environment"
        Docker_API[.NET API Container :8080]
        Docker_DB[SQL Server Container :1433]
        Docker_Compose[docker-compose.yml]
    end
    
    subgraph "Production (Örnek)"
        Prod_Frontend[React Build - Static Files]
        Prod_API[.NET API - IIS/Kestrel]
        Prod_DB[SQL Server Production]
        Load_Balancer[Load Balancer]
    end
    
    Docker_Compose --> Docker_API
    Docker_Compose --> Docker_DB
    Docker_API --> Docker_DB
    
    Dev_Frontend --> Dev_API
    Dev_API --> Dev_DB
    
    Load_Balancer --> Prod_Frontend
    Load_Balancer --> Prod_API
    Prod_API --> Prod_DB
    
    classDef dev fill:#e8f5e8
    classDef docker fill:#e1f5fe
    classDef prod fill:#fff3e0
    
    class Dev_Frontend,Dev_API,Dev_DB dev
    class Docker_API,Docker_DB,Docker_Compose docker
    class Prod_Frontend,Prod_API,Prod_DB,Load_Balancer prod
```

## 📋 Teknoloji Stack Özeti

| Katman | Teknoloji | Versiyon | Açıklama |
|--------|-----------|----------|----------|
| **Frontend** | React | 19.x | Modern UI framework |
| | TypeScript | 5.8.x | Type-safe JavaScript |
| | Material-UI | 7.x | Component library |
| | Vite | 7.x | Build tool |
| **Backend** | .NET | 8.0 | Web API framework |
| | ASP.NET Core | 8.0 | Web framework |
| | Entity Framework | 8.0 | ORM |
| | FluentValidation | 11.x | Validation library |
| **Database** | SQL Server | 2022 | Relational database |
| **Security** | JWT | - | Authentication |
| | BCrypt | 4.x | Password hashing |
| **DevOps** | Docker | - | Containerization |
| | Docker Compose | - | Multi-container setup |

## 🔄 İş Akış Süreçleri

### Fikir Değerlendirme Süreci
```mermaid
flowchart TD
    Start([Fikir Oluşturuldu]) --> Review{Değerlendirici Var mı?}
    Review -->|Evet| Evaluate[Değerlendirme Yapılır]
    Review -->|Hayır| Wait[Değerlendirici Atanması Beklenir]
    Wait --> Evaluate
    Evaluate --> Decision{Karar}
    Decision -->|Olumlu| Approve[Onaylandı - Uygulama Aşaması]
    Decision -->|Olumsuz| Reject[Reddedildi - Geri Bildirim]
    Approve --> Reward[Ödüllendirme Süreci]
    Reject --> End([Süreç Tamamlandı])
    Reward --> End
```

Bu sistem bileşen diyagramı, projenizin tüm teknik detaylarını ve mimarisini kapsamlı şekilde göstermektedir.
