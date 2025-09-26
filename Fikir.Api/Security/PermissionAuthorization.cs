using System.Security.Claims;
using System.Threading.Tasks;
using Fikir.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace Fikir.Api.Security
{
    public class PermissionRequirement : IAuthorizationRequirement
    {
        public string PermissionCode { get; }
        public PermissionRequirement(string permissionCode)
        {
            PermissionCode = permissionCode;
        }
    }

    public class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
    {
        private readonly FikirDbContext _dbContext;
        public PermissionAuthorizationHandler(FikirDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, PermissionRequirement requirement)
        {
            var userIdStr = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr))
            {
                return;
            }
            if (!System.Guid.TryParse(userIdStr, out var userId))
            {
                return;
            }

            var hasPermission = await _dbContext.RolePermissions
                .Where(rp => _dbContext.UserRoles.Any(ur => ur.UserId == userId && ur.RoleId == rp.RoleId))
                .AnyAsync(rp => _dbContext.Permissions.Any(p => p.Id == rp.PermissionId && p.Code == requirement.PermissionCode));

            if (hasPermission)
            {
                context.Succeed(requirement);
            }
        }
    }
}


