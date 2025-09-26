using Fikir.Domain.Entities;
using Fikir.Persistence;
using Fikir.Application.Suggestions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FluentValidation;
using Microsoft.AspNetCore.Http;

namespace Fikir.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SuggestionsController : ControllerBase
    {
        private readonly FikirDbContext _db;
        private readonly IValidator<CreateSuggestionRequest> _createValidator;
        private readonly IValidator<EvaluateSuggestionRequest> _evaluateValidator;

        public SuggestionsController(FikirDbContext db, IValidator<CreateSuggestionRequest> createValidator, IValidator<EvaluateSuggestionRequest> evaluateValidator)
        {
            _db = db;
            _createValidator = createValidator;
            _evaluateValidator = evaluateValidator;
        }

        [HttpGet]
        public async Task<IActionResult> List([FromQuery] SuggestionFilter filter)
        {
            var q = _db.Suggestions.AsQueryable();

            if (!string.IsNullOrWhiteSpace(filter.Title))
                q = q.Where(i => i.Title.Contains(filter.Title));
            if (!string.IsNullOrWhiteSpace(filter.Subject) && Enum.TryParse<SuggestionSubject>(filter.Subject, out var subjectEnum))
                q = q.Where(i => i.Subject == subjectEnum);
            if (filter.DateFrom.HasValue)
                q = q.Where(i => i.CreatedAt >= filter.DateFrom.Value);
            if (filter.DateTo.HasValue)
                q = q.Where(i => i.CreatedAt <= filter.DateTo.Value);
            if (!string.IsNullOrWhiteSpace(filter.CreatedByEmail))
                q = q.Where(i => i.CreatedByUser.Email.Contains(filter.CreatedByEmail));

            var list = await q
                .Include(i => i.CreatedByUser)
                .OrderByDescending(i => i.CreatedAt)
                .Select(i => new
                {
                    i.Id,
                    i.Title,
                    i.Subject,
                    i.Benefit,
                    i.Description,
                    i.CreatedAt,
                    i.CreatedByUserId,
                    CreatedByUserEmail = i.CreatedByUser.Email
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            var suggestion = await _db.Suggestions
                .Include(i => i.CreatedByUser)
                .Where(i => i.Id == id)
                .Select(i => new
                {
                    i.Id,
                    i.Title,
                    i.Subject,
                    i.Benefit,
                    i.Description,
                    i.CreatedAt,
                    i.CreatedByUserId,
                    CreatedByUserEmail = i.CreatedByUser.Email
                })
                .FirstOrDefaultAsync();

            if (suggestion == null) return NotFound();
            return Ok(suggestion);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create([FromForm] CreateSuggestionRequest request)
        {
            var validation = await _createValidator.ValidateAsync(request);
            if (!validation.IsValid)
                return BadRequest(validation.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }));

            var suggestion = new Suggestion
            {
                Id = Guid.NewGuid(),
                Title = request.Title,
                Subject = request.Subject,
                Benefit = request.Benefit,
                Description = request.Description,
                CreatedByUserId = request.CreatedByUserId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            if (request.File is IFormFile file && file.Length > 0)
            {
                var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "uploads", "suggestions");
                if (!Directory.Exists(uploadsDir))
                    Directory.CreateDirectory(uploadsDir);

                var fileName = $"{suggestion.Id}_{file.FileName}";
                var filePath = Path.Combine(uploadsDir, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }
                suggestion.FilePath = filePath;
            }

            _db.Suggestions.Add(suggestion);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(Get), new { id = suggestion.Id }, new { suggestion.Id });
        }

        [HttpPost("{id}/evaluate")]
        [Authorize(Policy = "CanEvaluateSuggestion")]
        public async Task<IActionResult> Evaluate(Guid id, EvaluateSuggestionRequest request)
        {
            var validation = await _evaluateValidator.ValidateAsync(request);
            if (!validation.IsValid)
                return BadRequest(validation.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }));

            var suggestion = await _db.Suggestions.FindAsync(id);
            if (suggestion == null) return NotFound();

            if (!await _db.Users.AnyAsync(u => u.Id == request.EvaluatedByUserId))
                return BadRequest("EvaluatedByUserId not found");

            var exists = await _db.SuggestionEvaluations.AnyAsync(e => e.SuggestionId == id && e.EvaluatedByUserId == request.EvaluatedByUserId);
            if (exists) return Conflict("Already evaluated by this user");

            _db.SuggestionEvaluations.Add(new SuggestionEvaluation
            {
                Id = Guid.NewGuid(),
                SuggestionId = id,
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
            var suggestion = await _db.Suggestions.FindAsync(id);
            if (suggestion == null) return NotFound();

            var evaluations = await _db.SuggestionEvaluations
                .Where(e => e.SuggestionId == id)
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
