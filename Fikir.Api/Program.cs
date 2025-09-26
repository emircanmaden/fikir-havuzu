using Fikir.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using FluentValidation;
using FluentValidation.AspNetCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Fikir.Api.Security;
using Fikir.Api.Middleware;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// EF Core DbContext (MSSQL)
builder.Services.AddDbContext<FikirDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"))
);

// CORS for frontend dev
builder.Services.AddCors(options =>
{
	options.AddPolicy("FrontendDev", policy =>
	{
		policy.WithOrigins("http://localhost:5173")
			.AllowAnyHeader()
			.AllowAnyMethod()
			.AllowCredentials();
	});
    var allowed = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
    options.AddPolicy("Default", policy =>
    {
        if (allowed.Length > 0)
        {
            policy.WithOrigins(allowed)
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
        else
        {
            policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
        }
    });
});

// ProblemDetails and global exception handling
builder.Services.AddProblemDetails();

// Basic rate limiting
builder.Services.AddRateLimiter(o =>
{
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 100,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            }
        )
    );
});

// FluentValidation
builder.Services.AddValidatorsFromAssemblyContaining<Fikir.Application.Users.CreateUserRequestValidator>();
builder.Services.AddValidatorsFromAssemblyContaining<Fikir.Application.Ideas.CreateIdeaRequestValidator>();
builder.Services.AddValidatorsFromAssemblyContaining<Fikir.Application.Suggestions.CreateSuggestionRequestValidator>();
builder.Services.AddFluentValidationAutoValidation();

// JWT Auth
var jwtKey = builder.Configuration["Jwt:Key"]!;
var jwtIssuer = builder.Configuration["Jwt:Issuer"]!;
var jwtAudience = builder.Configuration["Jwt:Audience"]!;
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateIssuerSigningKey = true,
        ValidateLifetime = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    };
});

// Authorization with permission policies
builder.Services.AddScoped<IAuthorizationHandler, PermissionAuthorizationHandler>();
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CanEvaluateIdea", policy => policy.Requirements.Add(new PermissionRequirement("IDEA_EVALUATE")));
    options.AddPolicy("CanEvaluateSuggestion", policy => policy.Requirements.Add(new PermissionRequirement("SUGGESTION_EVALUATE")));
    options.AddPolicy("CanGrantPermission", policy => policy.Requirements.Add(new PermissionRequirement("USER_PERMISSION_GRANT")));
    options.AddPolicy("CanRevokePermission", policy => policy.Requirements.Add(new PermissionRequirement("USER_PERMISSION_REVOKE")));
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseExceptionHandler();
app.UseRateLimiter();

if (app.Environment.IsDevelopment())
{
    app.UseCors("FrontendDev");
}
else
{
    app.UseCors("Default");
}

app.UseAuthentication();
app.UseAuthorization();

app.UseRequestLogging();

app.MapControllers();

// Seed data at startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<FikirDbContext>();
    await SeedData.EnsureSeededAsync(db);
}

app.Run();
