using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Fikir.Application.Ideas;
using Fikir.Domain.Entities;
using Fikir.Persistence;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace Fikir.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class IdeasController : ControllerBase
    {
        private readonly FikirDbContext _db;
        private readonly IValidator<CreateIdeaRequest> _createValidator;
        private readonly IValidator<EvaluateIdeaRequest> _evaluateValidator;

        public IdeasController(FikirDbContext db,
            IValidator<CreateIdeaRequest> createValidator,
            IValidator<EvaluateIdeaRequest> evaluateValidator)
        {
            _db = db;
            _createValidator = createValidator;
            _evaluateValidator = evaluateValidator;
        }

        [HttpPost]
        [RequestSizeLimit(25_000_000)]
        public async Task<IActionResult> Create([FromForm] CreateIdeaRequest request, [FromForm] IFormFile[]? files)
        {
            var validation = await _createValidator.ValidateAsync(request);
            if (!validation.IsValid)
                return BadRequest(validation.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }));

            if (!await _db.Users.AnyAsync(u => u.Id == request.CreatedByUserId))
                return BadRequest("CreatedByUserId not found");

            var idea = new Idea
            {
                Id = Guid.NewGuid(),
                CreatedByUserId = request.CreatedByUserId,
                Title = request.Title,
                Subject = request.Subject,
                Benefit = request.Benefit,
                Description = request.Description,
                CreatedAt = DateTime.UtcNow
            };

            _db.Ideas.Add(idea);
            await _db.SaveChangesAsync();

            if (files != null && files.Length > 0)
            {
                var uploadRoot = Path.Combine(AppContext.BaseDirectory, "uploads");
                Directory.CreateDirectory(uploadRoot);
                foreach (var file in files)
                {
                    if (file.Length <= 0) continue;
                    var safeName = Path.GetFileName(file.FileName);
                    var newName = $"{Guid.NewGuid()}_{safeName}";
                    var savePath = Path.Combine(uploadRoot, newName);
                    using (var stream = System.IO.File.Create(savePath))
                    {
                        await file.CopyToAsync(stream);
                    }
                    _db.IdeaDocuments.Add(new IdeaDocument
                    {
                        Id = Guid.NewGuid(),
                        IdeaId = idea.Id,
                        FileName = safeName,
                        FilePath = savePath,
                        FileSize = file.Length,
                        ContentType = file.ContentType,
                        UploadedAt = DateTime.UtcNow
                    });
                }
                await _db.SaveChangesAsync();
            }

            return CreatedAtAction(nameof(GetById), new { id = idea.Id }, new { idea.Id });
        }

        [HttpGet]
        public async Task<IActionResult> List([FromQuery] IdeaFilter filter)
        {
            var q = _db.Ideas.AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Title))
                q = q.Where(i => i.Title.Contains(filter.Title));
            if (!string.IsNullOrWhiteSpace(filter.Subject) && Enum.TryParse<IdeaSubject>(filter.Subject, out var subjectEnum))
                q = q.Where(i => i.Subject == subjectEnum);
            if (filter.DateFrom.HasValue)
                q = q.Where(i => i.CreatedAt >= filter.DateFrom);
            if (filter.DateTo.HasValue)
                q = q.Where(i => i.CreatedAt <= filter.DateTo);
            if (!string.IsNullOrWhiteSpace(filter.CreatedByEmail))
                q = q.Where(i => i.CreatedByUser.Email.Contains(filter.CreatedByEmail));

            var list = await q
                .OrderByDescending(i => i.CreatedAt)
                .Include(i => i.CreatedByUser)
                .Select(i => new IdeaResponse
                {
                    Id = i.Id,
                    Title = i.Title,
                    Subject = i.Subject,
                    Benefit = i.Benefit,
                    Description = i.Description,
                    CreatedAt = i.CreatedAt,
                    CreatedByUserId = i.CreatedByUserId,
                    CreatedByUserEmail = i.CreatedByUser.Email
                }).ToListAsync();

            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var i = await _db.Ideas.Include(x => x.CreatedByUser).FirstOrDefaultAsync(x => x.Id == id);
            if (i == null) return NotFound();
            var response = new IdeaResponse
            {
                Id = i.Id,
                Title = i.Title,
                Subject = i.Subject,
                Benefit = i.Benefit,
                Description = i.Description,
                CreatedAt = i.CreatedAt,
                CreatedByUserId = i.CreatedByUserId,
                CreatedByUserEmail = i.CreatedByUser.Email
            };
            return Ok(response);
        }

        [HttpPost("{id}/evaluate")]
        [Authorize(Policy = "CanEvaluateIdea")]
        public async Task<IActionResult> Evaluate(Guid id, EvaluateIdeaRequest request)
        {
            var validation = await _evaluateValidator.ValidateAsync(request);
            if (!validation.IsValid)
                return BadRequest(validation.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }));

            var idea = await _db.Ideas.FindAsync(id);
            if (idea == null) return NotFound();
            if (!await _db.Users.AnyAsync(u => u.Id == request.EvaluatedByUserId))
                return BadRequest("EvaluatedByUserId not found");

            var exists = await _db.IdeaEvaluations.AnyAsync(e => e.IdeaId == id && e.EvaluatedByUserId == request.EvaluatedByUserId);
            if (exists) return Conflict("Already evaluated by this user");

            _db.IdeaEvaluations.Add(new IdeaEvaluation
            {
                Id = Guid.NewGuid(),
                IdeaId = id,
                EvaluatedByUserId = request.EvaluatedByUserId,
                Decision = request.Decision,
                Note = request.Note,
                Score = request.Score,
                EvaluatedAt = DateTime.UtcNow
            });
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("{id}/evaluations")]
        public async Task<IActionResult> GetEvaluations(Guid id)
        {
            var idea = await _db.Ideas.FindAsync(id);
            if (idea == null) return NotFound();

            var evaluations = await _db.IdeaEvaluations
                .Where(e => e.IdeaId == id)
                .Include(e => e.EvaluatedByUser)
                .OrderByDescending(e => e.EvaluatedAt)
                .Select(e => new
                {
                    e.Id,
                    e.Decision,
                    e.Score,
                    e.Note,
                    e.EvaluatedAt,
                    EvaluatedByUserEmail = e.EvaluatedByUser.Email,
                    EvaluatedByUserName = e.EvaluatedByUser.FirstName + " " + e.EvaluatedByUser.LastName
                })
                .ToListAsync();

            return Ok(evaluations);
        }
    }
}


