using System.Diagnostics;
using System.Security.Claims;
using System.Text;
using Fikir.Domain.Entities;
using Fikir.Persistence;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Fikir.Api.Middleware
{
	public class RequestLoggingMiddleware
	{
		private readonly RequestDelegate _next;
		public RequestLoggingMiddleware(RequestDelegate next)
		{
			_next = next;
		}

		public async Task Invoke(HttpContext context, FikirDbContext dbContext)
		{
			var stopwatch = Stopwatch.StartNew();
			string? requestBody = null;
			string? responseBody = null;

			// Read request body (buffered)
			if (context.Request.ContentLength > 0 && context.Request.Body.CanRead)
			{
				context.Request.EnableBuffering();
				using var reader = new StreamReader(context.Request.Body, Encoding.UTF8, leaveOpen: true);
				requestBody = await reader.ReadToEndAsync();
				context.Request.Body.Position = 0;
			}

			// Capture response body
			var originalBody = context.Response.Body;
			await using var memStream = new MemoryStream();
			context.Response.Body = memStream;

			await _next(context);

			stopwatch.Stop();
			memStream.Position = 0;
			using (var respReader = new StreamReader(memStream, Encoding.UTF8, leaveOpen: true))
			{
				responseBody = await respReader.ReadToEndAsync();
			}
			memStream.Position = 0;
			await memStream.CopyToAsync(originalBody);
			context.Response.Body = originalBody;

			Guid? userId = null;
			string? userEmail = null;
			if (context.User?.Identity?.IsAuthenticated == true)
			{
				var idStr = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
				if (Guid.TryParse(idStr, out var parsed)) userId = parsed;
				userEmail = context.User.FindFirstValue(ClaimTypes.Email);
			}

			var log = new RequestLog
			{
				Id = Guid.NewGuid(),
				CreatedAt = DateTime.UtcNow,
				UserId = userId,
				UserEmail = userEmail,
				Method = context.Request.Method,
				Path = context.Request.Path,
				StatusCode = context.Response.StatusCode,
				DurationMs = stopwatch.ElapsedMilliseconds,
				IpAddress = context.Connection.RemoteIpAddress?.ToString(),
				UserAgent = context.Request.Headers["User-Agent"].ToString(),
				RequestBody = requestBody,
				ResponseBody = responseBody
			};

			dbContext.RequestLogs.Add(log);
			await dbContext.SaveChangesAsync();
		}
	}

	public static class RequestLoggingMiddlewareExtensions
	{
		public static IApplicationBuilder UseRequestLogging(this IApplicationBuilder app)
		{
			return app.UseMiddleware<RequestLoggingMiddleware>();
		}
	}
}


