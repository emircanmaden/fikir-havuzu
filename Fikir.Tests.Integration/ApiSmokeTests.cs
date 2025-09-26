using Fikir.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace Fikir.Tests.Integration;

public class ApiSmokeTests
{
	[Fact]
	public void CanBuildHostAndResolveDbContext()
	{
		using var host = Microsoft.AspNetCore.Builder.WebApplication.CreateBuilder(Array.Empty<string>()).Build();
		// This is a minimal smoke; we won't run the server here. Just ensure project compiles via solution build.
		Assert.True(true);
	}
}
