using System;
using System.Linq;
using System.Threading.Tasks;
using Fikir.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Fikir.Persistence
{
    public static class SeedData
    {
        public static async Task EnsureSeededAsync(FikirDbContext dbContext)
        {
            await dbContext.Database.EnsureCreatedAsync();

            // Permissions
            var pEvaluate = await EnsurePermissionAsync(dbContext, code: "IDEA_EVALUATE", description: "Fikir Değerlendirme");
            var pSuggestionEvaluate = await EnsurePermissionAsync(dbContext, code: "SUGGESTION_EVALUATE", description: "Öneri Değerlendirme");
            var pRoleAdd = await EnsurePermissionAsync(dbContext, code: "USER_PERMISSION_GRANT", description: "Kullanıcı Yetkisi Ekleme");
            var pRoleRemove = await EnsurePermissionAsync(dbContext, code: "USER_PERMISSION_REVOKE", description: "Kullanıcı Yetkisi Silme");

            // Role: Admin
            var adminRole = await dbContext.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
            if (adminRole == null)
            {
                adminRole = new Role
                {
                    Id = Guid.NewGuid(),
                    Name = "Admin",
                    Description = "Sistem yöneticisi"
                };
                dbContext.Roles.Add(adminRole);
            }

            await dbContext.SaveChangesAsync();

            // RolePermissions for Admin
            await EnsureRolePermissionAsync(dbContext, adminRole.Id, pEvaluate.Id);
            await EnsureRolePermissionAsync(dbContext, adminRole.Id, pSuggestionEvaluate.Id);
            await EnsureRolePermissionAsync(dbContext, adminRole.Id, pRoleAdd.Id);
            await EnsureRolePermissionAsync(dbContext, adminRole.Id, pRoleRemove.Id);

            // Admin users
            await EnsureAdminUserAsync(dbContext, adminRole.Id, "admin@local", "Sistem", "Yöneticisi", "admin", "ADM001");
            await EnsureAdminUserAsync(dbContext, adminRole.Id, "emircan@gmail.com", "Emircan", "Kullanıcı", "123", "ADM002");
        }

        private static async Task<Permission> EnsurePermissionAsync(FikirDbContext db, string code, string description)
        {
            var existing = await db.Permissions.FirstOrDefaultAsync(p => p.Code == code);
            if (existing != null) return existing;
            var permission = new Permission { Id = Guid.NewGuid(), Code = code, Description = description };
            db.Permissions.Add(permission);
            await db.SaveChangesAsync();
            return permission;
        }

        private static async Task EnsureRolePermissionAsync(FikirDbContext db, Guid roleId, Guid permissionId)
        {
            var exists = await db.RolePermissions.AnyAsync(rp => rp.RoleId == roleId && rp.PermissionId == permissionId);
            if (!exists)
            {
                db.RolePermissions.Add(new RolePermission
                {
                    Id = Guid.NewGuid(),
                    RoleId = roleId,
                    PermissionId = permissionId
                });
                await db.SaveChangesAsync();
            }
        }

        private static async Task EnsureAdminUserAsync(FikirDbContext db, Guid adminRoleId, string email, string firstName, string lastName, string password, string employeeNo)
        {
            var adminUser = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (adminUser == null)
            {
                // Unique NationalId oluştur
                var uniqueNationalId = Guid.NewGuid().ToString("N")[..11];
                while (await db.Users.AnyAsync(u => u.NationalId == uniqueNationalId))
                {
                    uniqueNationalId = Guid.NewGuid().ToString("N")[..11];
                }

                adminUser = new User
                {
                    Id = Guid.NewGuid(),
                    FirstName = firstName,
                    LastName = lastName,
                    Email = email,
                    Phone = "",
                    EmployeeNo = employeeNo,
                    NationalId = uniqueNationalId,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };
                db.Users.Add(adminUser);
                await db.SaveChangesAsync();
            }

            // Admin user role
            var hasUserRole = await db.UserRoles.AnyAsync(ur => ur.UserId == adminUser.Id && ur.RoleId == adminRoleId);
            if (!hasUserRole)
            {
                db.UserRoles.Add(new UserRole
                {
                    Id = Guid.NewGuid(),
                    UserId = adminUser.Id,
                    RoleId = adminRoleId
                });
                await db.SaveChangesAsync();
            }
        }
    }
}


