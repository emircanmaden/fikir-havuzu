using System.ComponentModel.DataAnnotations;

namespace Fikir.Domain.Entities
{
    public class Suggestion
    {
        public Guid Id { get; set; }
        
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
        
        public string? FilePath { get; set; }
        
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        public Guid CreatedByUserId { get; set; }
        public User CreatedByUser { get; set; } = null!;
        
        public ICollection<SuggestionEvaluation> Evaluations { get; set; } = new List<SuggestionEvaluation>();
    }
    
    public enum SuggestionSubject
    {
        Process = 1,
        Service = 2,
        Product = 3,
        Technology = 4,
        Management = 5,
        Other = 6
    }
}
