using FluentValidation;

namespace Fikir.Application.Suggestions
{
    public class CreateSuggestionRequestValidator : AbstractValidator<CreateSuggestionRequest>
    {
        public CreateSuggestionRequestValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Subject).IsInEnum();
            RuleFor(x => x.Benefit).NotEmpty().MaximumLength(1000);
            RuleFor(x => x.Description).NotEmpty().MaximumLength(4000);
            RuleFor(x => x.CreatedByUserId).NotEmpty();
        }
    }

    public class EvaluateSuggestionRequestValidator : AbstractValidator<EvaluateSuggestionRequest>
    {
        public EvaluateSuggestionRequestValidator()
        {
            RuleFor(x => x.EvaluatedByUserId).NotEmpty();
            RuleFor(x => x.Decision).IsInEnum();
            RuleFor(x => x.Score).InclusiveBetween(1, 10);
            RuleFor(x => x.Note).MaximumLength(2000);
        }
    }
}
