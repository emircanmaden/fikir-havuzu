using Fikir.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace Fikir.Application.Suggestions
{
    public class SuggestionFilter
    {
        public string? Title { get; set; }
        public string? Subject { get; set; }
        public DateTime? DateFrom { get; set; }
        public DateTime? DateTo { get; set; }
        public string? CreatedByEmail { get; set; }
    }

    public class CreateSuggestionRequest
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public SuggestionSubject Subject { get; set; }

        [Required]
        [MaxLength(1000)]
        public string Benefit { get; set; } = string.Empty;

        [Required]
        [MaxLength(4000)]
        public string Description { get; set; } = string.Empty;

        public object? File { get; set; }

        [Required]
        public Guid CreatedByUserId { get; set; }
    }

    public class EvaluateSuggestionRequest
    {
        public Guid EvaluatedByUserId { get; set; }
        public SuggestionEvaluationDecision Decision { get; set; }
        public string Note { get; set; } = string.Empty;
        public int Score { get; set; }
    }
}
