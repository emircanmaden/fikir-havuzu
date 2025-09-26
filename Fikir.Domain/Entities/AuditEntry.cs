using System;

namespace Fikir.Domain.Entities
{
	public class AuditEntry
	{
		public Guid Id { get; set; }
		public DateTime CreatedAt { get; set; }
		public Guid? UserId { get; set; }
		public string EntityName { get; set; } = string.Empty;
		public Guid EntityId { get; set; }
		public string Action { get; set; } = string.Empty; // Create, Update, Deactivate
		public string? ChangesJson { get; set; }
	}
}


