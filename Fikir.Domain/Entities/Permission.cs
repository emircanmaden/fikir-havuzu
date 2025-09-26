using System;
using System.Collections.Generic;

namespace Fikir.Domain.Entities
{
    public class Permission
    {
        public Guid Id { get; set; }
        public string Code { get; set; } = string.Empty; // e.g., IDEA_EVALUATE, ROLE_ADD, ROLE_REMOVE
        public string Description { get; set; } = string.Empty;

        public ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
    }
}


