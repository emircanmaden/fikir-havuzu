namespace Fikir.Domain.Entities
{
    public enum SuggestionEvaluationDecision
    {
        Positive = 1,
        Negative = 2
    }

    public class SuggestionEvaluation
    {
        public Guid Id { get; set; }
        public Guid SuggestionId { get; set; }
        public Suggestion Suggestion { get; set; } = null!;

        public Guid EvaluatedByUserId { get; set; }
        public User EvaluatedByUser { get; set; } = null!;

        public SuggestionEvaluationDecision Decision { get; set; }
        public string Note { get; set; } = string.Empty;
        public int Score { get; set; }
        public DateTime EvaluatedAt { get; set; }
    }
}
