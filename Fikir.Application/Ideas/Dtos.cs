using System;
using System.Collections.Generic;
using Fikir.Domain.Entities;

namespace Fikir.Application.Ideas
{
    public class CreateIdeaRequest
    {
        public Guid CreatedByUserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public IdeaSubject Subject { get; set; }
        public string Benefit { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class IdeaResponse
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public IdeaSubject Subject { get; set; }
        public string Benefit { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public Guid CreatedByUserId { get; set; }
        public string CreatedByUserEmail { get; set; } = string.Empty;
    }

    public class IdeaFilter
    {
        public string? Title { get; set; }
        public string? Subject { get; set; }
        public DateTime? DateFrom { get; set; }
        public DateTime? DateTo { get; set; }
        public string? CreatedByEmail { get; set; }
    }

    public class EvaluateIdeaRequest
    {
        public Guid EvaluatedByUserId { get; set; }
        public EvaluationDecision Decision { get; set; }
        public string Note { get; set; } = string.Empty;
        public int Score { get; set; }
    }
}


