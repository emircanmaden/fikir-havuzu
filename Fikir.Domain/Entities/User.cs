using System;
using System.Collections.Generic;

namespace Fikir.Domain.Entities
{
    public class User
    {
        public Guid Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string EmployeeNo { get; set; } = string.Empty;
        public string NationalId { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

        public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
        public ICollection<Idea> Ideas { get; set; } = new List<Idea>();
        public ICollection<IdeaEvaluation> IdeaEvaluations { get; set; } = new List<IdeaEvaluation>();
        public ICollection<Suggestion> Suggestions { get; set; } = new List<Suggestion>();
        public ICollection<SuggestionEvaluation> SuggestionEvaluations { get; set; } = new List<SuggestionEvaluation>();
    }
}


