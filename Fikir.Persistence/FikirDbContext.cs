using Fikir.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using System.Linq;
using System.Text.Json;

namespace Fikir.Persistence
{
    public class FikirDbContext : DbContext
    {
        public FikirDbContext(DbContextOptions<FikirDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Role> Roles => Set<Role>();
        public DbSet<Permission> Permissions => Set<Permission>();
        public DbSet<UserRole> UserRoles => Set<UserRole>();
        public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
        public DbSet<Idea> Ideas => Set<Idea>();
        public DbSet<IdeaDocument> IdeaDocuments => Set<IdeaDocument>();
        public DbSet<IdeaEvaluation> IdeaEvaluations => Set<IdeaEvaluation>();
        public DbSet<Suggestion> Suggestions => Set<Suggestion>();
        public DbSet<SuggestionEvaluation> SuggestionEvaluations => Set<SuggestionEvaluation>();
        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
        public DbSet<RequestLog> RequestLogs => Set<RequestLog>();
        public DbSet<AuditEntry> AuditEntries => Set<AuditEntry>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>(b =>
            {
                b.HasKey(x => x.Id);
                b.HasIndex(x => x.Email).IsUnique();
                b.HasIndex(x => x.EmployeeNo).IsUnique();
                b.HasIndex(x => x.NationalId).IsUnique();
                b.Property(x => x.FirstName).HasMaxLength(100).IsRequired();
                b.Property(x => x.LastName).HasMaxLength(100).IsRequired();
                b.Property(x => x.Email).HasMaxLength(200).IsRequired();
                b.Property(x => x.Phone).HasMaxLength(30);
                b.Property(x => x.EmployeeNo).HasMaxLength(50).IsRequired();
                b.Property(x => x.NationalId).HasMaxLength(20).IsRequired();
                b.Property(x => x.PasswordHash).HasMaxLength(500).IsRequired();
                b.Property(x => x.CreatedAt).IsRequired();
            });

            modelBuilder.Entity<Role>(b =>
            {
                b.HasKey(x => x.Id);
                b.HasIndex(x => x.Name).IsUnique();
                b.Property(x => x.Name).HasMaxLength(100).IsRequired();
                b.Property(x => x.Description).HasMaxLength(500);
            });

            modelBuilder.Entity<Permission>(b =>
            {
                b.HasKey(x => x.Id);
                b.HasIndex(x => x.Code).IsUnique();
                b.Property(x => x.Code).HasMaxLength(150).IsRequired();
                b.Property(x => x.Description).HasMaxLength(500);
            });

            modelBuilder.Entity<UserRole>(b =>
            {
                b.HasKey(x => x.Id);
                b.HasOne(x => x.User).WithMany(x => x.UserRoles).HasForeignKey(x => x.UserId);
                b.HasOne(x => x.Role).WithMany(x => x.UserRoles).HasForeignKey(x => x.RoleId);
                b.HasIndex(x => new { x.UserId, x.RoleId }).IsUnique();
            });

            modelBuilder.Entity<RolePermission>(b =>
            {
                b.HasKey(x => x.Id);
                b.HasOne(x => x.Role).WithMany(x => x.RolePermissions).HasForeignKey(x => x.RoleId);
                b.HasOne(x => x.Permission).WithMany(x => x.RolePermissions).HasForeignKey(x => x.PermissionId);
                b.HasIndex(x => new { x.RoleId, x.PermissionId }).IsUnique();
            });

            modelBuilder.Entity<Idea>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.Title).HasMaxLength(200).IsRequired();
                b.Property(x => x.Benefit).HasMaxLength(1000).IsRequired();
                b.Property(x => x.Description).HasMaxLength(4000);
                b.Property(x => x.CreatedAt).IsRequired();
                b.HasOne(x => x.CreatedByUser)
                    .WithMany(x => x.Ideas)
                    .HasForeignKey(x => x.CreatedByUserId);
            });

            modelBuilder.Entity<IdeaDocument>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.FileName).HasMaxLength(260).IsRequired();
                b.Property(x => x.FilePath).HasMaxLength(1000).IsRequired();
                b.Property(x => x.ContentType).HasMaxLength(150);
                b.Property(x => x.UploadedAt).IsRequired();
                b.HasOne(x => x.Idea).WithMany(x => x.Documents).HasForeignKey(x => x.IdeaId);
            });

            modelBuilder.Entity<IdeaEvaluation>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.Note).HasMaxLength(2000);
                b.Property(x => x.Score).IsRequired();
                b.Property(x => x.EvaluatedAt).IsRequired();
                b.HasOne(x => x.Idea)
                    .WithMany(x => x.Evaluations)
                    .HasForeignKey(x => x.IdeaId);
                b.HasOne(x => x.EvaluatedByUser)
                    .WithMany(x => x.IdeaEvaluations)
                    .HasForeignKey(x => x.EvaluatedByUserId)
                    .OnDelete(DeleteBehavior.Restrict);
                b.HasIndex(x => new { x.IdeaId, x.EvaluatedByUserId }).IsUnique();
            });

            modelBuilder.Entity<Suggestion>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.Title).HasMaxLength(200).IsRequired();
                b.Property(x => x.Benefit).HasMaxLength(1000).IsRequired();
                b.Property(x => x.Description).HasMaxLength(4000);
                b.Property(x => x.CreatedAt).IsRequired();
                b.HasOne(x => x.CreatedByUser)
                    .WithMany(x => x.Suggestions)
                    .HasForeignKey(x => x.CreatedByUserId);
            });

            modelBuilder.Entity<SuggestionEvaluation>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.Note).HasMaxLength(2000);
                b.Property(x => x.Score).IsRequired();
                b.Property(x => x.EvaluatedAt).IsRequired();
                b.HasOne(x => x.Suggestion)
                    .WithMany(x => x.Evaluations)
                    .HasForeignKey(x => x.SuggestionId);
                b.HasOne(x => x.EvaluatedByUser)
                    .WithMany(x => x.SuggestionEvaluations)
                    .HasForeignKey(x => x.EvaluatedByUserId)
                    .OnDelete(DeleteBehavior.Restrict);
                b.HasIndex(x => new { x.SuggestionId, x.EvaluatedByUserId }).IsUnique();
            });

            modelBuilder.Entity<RefreshToken>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.Token).HasMaxLength(200).IsRequired();
                b.Property(x => x.ExpiresAt).IsRequired();
                b.Property(x => x.CreatedAt).IsRequired();
                b.HasIndex(x => x.Token).IsUnique();
                b.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<RequestLog>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.CreatedAt).IsRequired();
                b.Property(x => x.Method).HasMaxLength(10).IsRequired();
                b.Property(x => x.Path).HasMaxLength(2048).IsRequired();
                b.Property(x => x.StatusCode).IsRequired();
                b.Property(x => x.DurationMs).IsRequired();
                b.Property(x => x.UserEmail).HasMaxLength(200);
                b.Property(x => x.IpAddress).HasMaxLength(100);
                b.Property(x => x.UserAgent).HasMaxLength(512);
            });

            modelBuilder.Entity<AuditEntry>(b =>
            {
                b.HasKey(x => x.Id);
                b.Property(x => x.CreatedAt).IsRequired();
                b.Property(x => x.EntityName).HasMaxLength(200).IsRequired();
                b.Property(x => x.Action).HasMaxLength(40).IsRequired();
            });
        }

        public override int SaveChanges()
        {
            WriteAuditEntries();
            return base.SaveChanges();
        }

        public override async System.Threading.Tasks.Task<int> SaveChangesAsync(System.Threading.CancellationToken cancellationToken = default)
        {
            WriteAuditEntries();
            return await base.SaveChangesAsync(cancellationToken);
        }

        private void WriteAuditEntries()
        {
            var now = DateTime.UtcNow;
            var entries = ChangeTracker.Entries()
                .Where(e => e.State == EntityState.Added || e.State == EntityState.Modified)
                .ToList();

            foreach (var entry in entries)
            {
                var entityName = entry.Entity.GetType().Name;
                if (entityName == nameof(AuditEntry) || entityName == nameof(RequestLog) || entityName == nameof(RefreshToken))
                    continue;

                var action = entry.State == EntityState.Added ? "Create" : "Update";
                Guid entityId = TryGetId(entry);

                var changes = new System.Collections.Generic.Dictionary<string, object?>();
                foreach (var prop in entry.Properties)
                {
                    if (prop.IsTemporary) continue;
                    if (entry.State == EntityState.Added)
                    {
                        changes[prop.Metadata.Name] = new { New = prop.CurrentValue };
                    }
                    else if (entry.State == EntityState.Modified && prop.IsModified)
                    {
                        changes[prop.Metadata.Name] = new { Old = prop.OriginalValue, New = prop.CurrentValue };
                    }
                }

                AuditEntries.Add(new AuditEntry
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now,
                    UserId = null, // optionally set from ambient context
                    EntityName = entityName,
                    EntityId = entityId,
                    Action = action,
                    ChangesJson = changes.Count > 0 ? JsonSerializer.Serialize(changes) : null
                });
            }
        }

        private static Guid TryGetId(EntityEntry entry)
        {
            var idProp = entry.Properties.FirstOrDefault(p => string.Equals(p.Metadata.Name, "Id", StringComparison.OrdinalIgnoreCase));
            if (idProp != null && idProp.CurrentValue is Guid g) return g;
            return Guid.Empty;
        }
    }
}


