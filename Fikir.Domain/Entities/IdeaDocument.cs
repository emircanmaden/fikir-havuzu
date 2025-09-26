using System;

namespace Fikir.Domain.Entities
{
    public class IdeaDocument
    {
        public Guid Id { get; set; }
        public Guid IdeaId { get; set; }
        public Idea Idea { get; set; } = null!;

        public string FileName { get; set; } = string.Empty;
        public string FilePath { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string ContentType { get; set; } = string.Empty;
        public DateTime UploadedAt { get; set; }
    }
}


