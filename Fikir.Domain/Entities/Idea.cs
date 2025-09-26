using System;
using System.Collections.Generic;

namespace Fikir.Domain.Entities
{
    public enum IdeaSubject
    {
        Product = 1,
        Service = 2,
        Process = 3
    }

    public class Idea
    {
        public Guid Id { get; set; }
        public Guid CreatedByUserId { get; set; }
        public User CreatedByUser { get; set; } = null!;

        public string Title { get; set; } = string.Empty;
        public IdeaSubject Subject { get; set; }
        public string Benefit { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }

        public ICollection<IdeaDocument> Documents { get; set; } = new List<IdeaDocument>();
        public ICollection<IdeaEvaluation> Evaluations { get; set; } = new List<IdeaEvaluation>();
    }
}


