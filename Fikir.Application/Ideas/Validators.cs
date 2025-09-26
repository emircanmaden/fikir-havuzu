using FluentValidation;
using Fikir.Domain.Entities;

namespace Fikir.Application.Ideas
{
    public class CreateIdeaRequestValidator : AbstractValidator<CreateIdeaRequest>
    {
        public CreateIdeaRequestValidator()
        {
            RuleFor(x => x.CreatedByUserId).NotEmpty();
            RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Subject).IsInEnum();
            RuleFor(x => x.Benefit).NotEmpty().MaximumLength(1000);
            RuleFor(x => x.Description).MaximumLength(4000);
        }
    }

    public class EvaluateIdeaRequestValidator : AbstractValidator<EvaluateIdeaRequest>
    {
        public EvaluateIdeaRequestValidator()
        {
            RuleFor(x => x.EvaluatedByUserId).NotEmpty();
            RuleFor(x => x.Decision).IsInEnum();
            RuleFor(x => x.Score).InclusiveBetween(1, 10);
            RuleFor(x => x.Note).MaximumLength(2000);
        }
    }
}


