using System;

namespace Fikir.Domain.Entities
{
    public enum EvaluationDecision
    {
        Positive = 1,
        Negative = 2
    }

    public class IdeaEvaluation
    {
        public Guid Id { get; set; }
        public Guid IdeaId { get; set; }
        public Idea Idea { get; set; } = null!;

        public Guid EvaluatedByUserId { get; set; }
        public User EvaluatedByUser { get; set; } = null!;

        public EvaluationDecision Decision { get; set; }
        public string Note { get; set; } = string.Empty;
        public int Score { get; set; }
        public DateTime EvaluatedAt { get; set; }
    }
}


