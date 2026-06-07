using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LumiStreamAPI.Data;
using LumiStreamAPI.DTOs;
using LumiStreamAPI.Models;

namespace LumiStreamAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FavoritesController : ControllerBase
{
    private readonly AppDbContext _context;

    public FavoritesController(AppDbContext context)
    {
        _context = context;
    }

    [Authorize]
    [HttpPost("toggle")]
    public async Task<ActionResult> Toggle(ToggleDto dto)
    {
        var userId = GetCurrentUserId();

        var existing = await _context.Favorites
            .FirstOrDefaultAsync(f => f.UserId == userId && f.MovieId == dto.MovieId);

        if (existing != null)
        {
            _context.Favorites.Remove(existing);

            var movie = await _context.Movies.FindAsync(dto.MovieId);
            if (movie != null)
                movie.FavoriteCount = Math.Max(0, movie.FavoriteCount - 1);

            await _context.SaveChangesAsync();
            return Ok(new { added = false, message = "Removed from favorites" });
        }
        else
        {
            _context.Favorites.Add(new Favorite
            {
                UserId = userId,
                MovieId = dto.MovieId
            });

            var movie = await _context.Movies.FindAsync(dto.MovieId);
            if (movie != null)
                movie.FavoriteCount++;

            await _context.SaveChangesAsync();
            return Ok(new { added = true, message = "Added to favorites" });
        }
    }

    [HttpGet("user/{userId}")]
    public async Task<ActionResult> GetUserFavorites(int userId)
    {
        var movieIds = await _context.Favorites
            .AsNoTracking()
            .Where(f => f.UserId == userId)
            .Select(f => f.MovieId)
            .ToListAsync();

        return Ok(movieIds);
    }

    private int GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(claim!.Value);
    }
}
