FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY Fikir.sln .
COPY Fikir.Domain/Fikir.Domain.csproj Fikir.Domain/
COPY Fikir.Application/Fikir.Application.csproj Fikir.Application/
COPY Fikir.Infrastructure/Fikir.Infrastructure.csproj Fikir.Infrastructure/
COPY Fikir.Persistence/Fikir.Persistence.csproj Fikir.Persistence/
COPY Fikir.Api/Fikir.Api.csproj Fikir.Api/

RUN dotnet restore Fikir.Api/Fikir.Api.csproj

COPY . .
RUN dotnet publish Fikir.Api/Fikir.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "Fikir.Api.dll"]


