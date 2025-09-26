using System;
using System.Linq;
using System.Threading.Tasks;
using Fikir.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Fikir.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PermissionsController : ControllerBase
    {
        private readonly FikirDbContext _db;
        public PermissionsController(FikirDbContext db)
        {
            _db = db;
        }

        [HttpPost("grant")]
        [Authorize(Policy = "CanGrantPermission")]
        public async Task<IActionResult> Grant(Guid userId, string permissionCode)
        {
            var user = await _db.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found");
            var perm = await _db.Permissions.FirstOrDefaultAsync(p => p.Code == permissionCode);
            if (perm == null) return NotFound("Permission not found");
            // Ensure user has Admin role; if not, attach Admin
            var adminRole = await _db.Roles.FirstAsync(r => r.Name == "Admin");
            if (!await _db.UserRoles.AnyAsync(ur => ur.UserId == userId && ur.RoleId == adminRole.Id))
            {
                _db.UserRoles.Add(new Domain.Entities.UserRole { Id = Guid.NewGuid(), UserId = userId, RoleId = adminRole.Id });
            }
            if (!await _db.RolePermissions.AnyAsync(rp => rp.RoleId == adminRole.Id && rp.PermissionId == perm.Id))
            {
                _db.RolePermissions.Add(new Domain.Entities.RolePermission { Id = Guid.NewGuid(), RoleId = adminRole.Id, PermissionId = perm.Id });
            }
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("revoke")]
        [Authorize(Policy = "CanRevokePermission")]
        public async Task<IActionResult> Revoke(Guid userId, string permissionCode)
        {
            // Kendi yetkilerini kaldırmayı engelle
            var currentUserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (currentUserId == userId.ToString())
            {
                return BadRequest("Kendi yetkilerinizi kaldıramazsınız!");
            }

            var user = await _db.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found");
            var perm = await _db.Permissions.FirstOrDefaultAsync(p => p.Code == permissionCode);
            if (perm == null) return NotFound("Permission not found");
            var adminRole = await _db.Roles.FirstAsync(r => r.Name == "Admin");
            var rp = await _db.RolePermissions.FirstOrDefaultAsync(x => x.RoleId == adminRole.Id && x.PermissionId == perm.Id);
            if (rp != null)
            {
                _db.RolePermissions.Remove(rp);
                await _db.SaveChangesAsync();
            }
            return NoContent();
        }
    }
}


