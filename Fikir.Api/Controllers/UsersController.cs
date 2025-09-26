using System;
using System.Linq;
using System.Threading.Tasks;
using Fikir.Application.Users;
using Fikir.Domain.Entities;
using Fikir.Persistence;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Fikir.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly FikirDbContext _db;
        private readonly IValidator<CreateUserRequest> _createValidator;
        private readonly IValidator<UpdateUserRequest> _updateValidator;

        public UsersController(FikirDbContext db, IValidator<CreateUserRequest> createValidator, IValidator<UpdateUserRequest> updateValidator)
        {
            _db = db;
            _createValidator = createValidator;
            _updateValidator = updateValidator;
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateUserRequest request)
        {
            var validation = await _createValidator.ValidateAsync(request);
            if (!validation.IsValid)
                return BadRequest(validation.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }));

            if (await _db.Users.AnyAsync(u => u.Email == request.Email))
                return Conflict("Email already exists");
            if (await _db.Users.AnyAsync(u => u.EmployeeNo == request.EmployeeNo))
                return Conflict("EmployeeNo already exists");
            if (await _db.Users.AnyAsync(u => u.NationalId == request.NationalId))
                return Conflict("NationalId already exists");

            var user = new User
            {
                Id = Guid.NewGuid(),
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                Phone = request.Phone,
                EmployeeNo = request.EmployeeNo,
                NationalId = request.NationalId,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            var response = new UserResponse
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                Phone = user.Phone,
                EmployeeNo = user.EmployeeNo,
                NationalId = user.NationalId,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            };

            return CreatedAtAction(nameof(GetById), new { id = user.Id }, response);
        }

        [HttpGet]
        public async Task<IActionResult> List()
        {
            var users = await _db.Users
                .OrderBy(u => u.FirstName)
                .Select(u => new UserResponse
                {
                    Id = u.Id,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Email = u.Email,
                    Phone = u.Phone,
                    EmployeeNo = u.EmployeeNo,
                    NationalId = u.NationalId,
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt
                }).ToListAsync();
            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var u = await _db.Users.FindAsync(id);
            if (u == null) return NotFound();
            var response = new UserResponse
            {
                Id = u.Id,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Email = u.Email,
                Phone = u.Phone,
                EmployeeNo = u.EmployeeNo,
                NationalId = u.NationalId,
                IsActive = u.IsActive,
                CreatedAt = u.CreatedAt
            };
            return Ok(response);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, UpdateUserRequest request)
        {
            var validation = await _updateValidator.ValidateAsync(request);
            if (!validation.IsValid)
                return BadRequest(validation.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }));

            var u = await _db.Users.FindAsync(id);
            if (u == null) return NotFound();

            // Check unique fields
            if (await _db.Users.AnyAsync(x => x.Id != id && x.Email == request.Email))
                return Conflict("Email already exists");
            if (await _db.Users.AnyAsync(x => x.Id != id && x.EmployeeNo == request.EmployeeNo))
                return Conflict("EmployeeNo already exists");
            if (await _db.Users.AnyAsync(x => x.Id != id && x.NationalId == request.NationalId))
                return Conflict("NationalId already exists");

            u.FirstName = request.FirstName;
            u.LastName = request.LastName;
            u.Email = request.Email;
            u.Phone = request.Phone;
            u.EmployeeNo = request.EmployeeNo;
            u.NationalId = request.NationalId;
            u.IsActive = request.IsActive;
            u.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("{id}/deactivate")]
        public async Task<IActionResult> Deactivate(Guid id)
        {
            var u = await _db.Users.FindAsync(id);
            if (u == null) return NotFound();
            u.IsActive = false;
            u.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("{id}/activate")]
        public async Task<IActionResult> Activate(Guid id)
        {
            var u = await _db.Users.FindAsync(id);
            if (u == null) return NotFound();
            u.IsActive = true;
            u.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("me")]
        [Microsoft.AspNetCore.Authorization.Authorize]
        public async Task<IActionResult> GetMe()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !Guid.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized();

            var user = await _db.Users.FindAsync(userId);
            if (user == null) return NotFound();

            var response = new UserResponse
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                Phone = user.Phone,
                EmployeeNo = user.EmployeeNo,
                NationalId = user.NationalId,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            };
            return Ok(response);
        }

        [HttpGet("{id}/permissions")]
        public async Task<IActionResult> GetUserPermissions(Guid id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound();

            var permissions = await _db.UserRoles
                .Where(ur => ur.UserId == id)
                .SelectMany(ur => ur.Role.RolePermissions)
                .Select(rp => new { rp.Permission.Code, rp.Permission.Description })
                .Distinct()
                .ToListAsync();

            return Ok(permissions);
        }

        [HttpGet("{id}/evaluated-ideas")]
        public async Task<IActionResult> GetUserEvaluatedIdeas(Guid id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound();

            var evaluatedIdeas = await _db.IdeaEvaluations
                .Where(e => e.EvaluatedByUserId == id)
                .Include(e => e.Idea)
                .ThenInclude(i => i.CreatedByUser)
                .OrderByDescending(e => e.EvaluatedAt)
                .Select(e => new
                {
                    EvaluationId = e.Id,
                    e.Decision,
                    e.Score,
                    e.Note,
                    e.EvaluatedAt,
                    Idea = new
                    {
                        e.Idea.Id,
                        e.Idea.Title,
                        e.Idea.Subject,
                        e.Idea.Benefit,
                        e.Idea.Description,
                        e.Idea.CreatedAt,
                        CreatedByUserEmail = e.Idea.CreatedByUser.Email,
                        CreatedByUserName = e.Idea.CreatedByUser.FirstName + " " + e.Idea.CreatedByUser.LastName
                    }
                })
                .ToListAsync();

            return Ok(evaluatedIdeas);
        }

        [HttpGet("{id}/evaluated-suggestions")]
        public async Task<IActionResult> GetUserEvaluatedSuggestions(Guid id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound();

            var evaluatedSuggestions = await _db.SuggestionEvaluations
                .Where(e => e.EvaluatedByUserId == id)
                .Include(e => e.Suggestion)
                .ThenInclude(s => s.CreatedByUser)
                .OrderByDescending(e => e.EvaluatedAt)
                .Select(e => new
                {
                    EvaluationId = e.Id,
                    e.Decision,
                    e.Score,
                    e.Note,
                    e.EvaluatedAt,
                    Suggestion = new
                    {
                        e.Suggestion.Id,
                        e.Suggestion.Title,
                        e.Suggestion.Subject,
                        e.Suggestion.Benefit,
                        e.Suggestion.Description,
                        e.Suggestion.CreatedAt,
                        CreatedByUserEmail = e.Suggestion.CreatedByUser.Email,
                        CreatedByUserName = e.Suggestion.CreatedByUser.FirstName + " " + e.Suggestion.CreatedByUser.LastName
                    }
                })
                .ToListAsync();

            return Ok(evaluatedSuggestions);
        }
    }
}


