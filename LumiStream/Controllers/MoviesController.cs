using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LumiStreamAPI.Data;
using LumiStreamAPI.DTOs;

namespace LumiStreamAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MoviesController : ControllerBase
{
    private readonly AppDbContext _context;

    public MoviesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MovieDto>>> GetMovies()
    {
        var movies = await _context.Movies
            .AsNoTracking()
            .ToListAsync();

        var dtos = movies.Select(MapToDto).ToList();
        return Ok(dtos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<MovieDto>> GetMovie(int id)
    {
        var movie = await _context.Movies
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.Id == id);

        if (movie == null)
            return NotFound(new { message = "Movie not found" });

        return Ok(MapToDto(movie));
    }

    private static MovieDto MapToDto(Models.Movie movie)
    {
        return new MovieDto
        {
            Id = movie.Id,
            Title = movie.Title,
            Year = movie.Year,
            Genre = DeserializeJsonArray(movie.Genre),
            Rating = movie.Rating,
            Director = movie.Director,
            Duration = movie.Duration,
            Description = movie.Description,
            Poster = movie.Poster,
            Backdrop = movie.Backdrop,
            Cast = DeserializeJsonArray(movie.Cast),
            ReviewCount = movie.ReviewCount,
            FavoriteCount = movie.FavoriteCount,
            DateAdded = movie.DateAdded,
            Trending = movie.Trending,
            TopRated = movie.TopRated
        };
    }

    private static List<string> DeserializeJsonArray(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return new List<string>();

        try
        {
            return JsonSerializer.Deserialize<List<string>>(json) ?? new List<string>();
        }
        catch
        {
            return new List<string>();
        }
    }
}
