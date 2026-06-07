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
public class WatchlistController : ControllerBase
{
    private readonly AppDbContext _context;

    public WatchlistController(AppDbContext context)
    {
        _context = context;
    }

    [Authorize]
    [HttpPost("toggle")]
    public async Task<ActionResult> Toggle(ToggleDto dto)
    {
        var userId = GetCurrentUserId();

        var existing = await _context.Watchlists
            .FirstOrDefaultAsync(w => w.UserId == userId && w.MovieId == dto.MovieId);

        if (existing != null)
        {
            _context.Watchlists.Remove(existing);
            await _context.SaveChangesAsync();
            return Ok(new { added = false, message = "Removed from watchlist" });
        }
        else
        {
            _context.Watchlists.Add(new Watchlist
            {
                UserId = userId,
                MovieId = dto.MovieId
            });
            await _context.SaveChangesAsync();
            return Ok(new { added = true, message = "Added to watchlist" });
        }
    }

    [HttpGet("user/{userId}")]
    public async Task<ActionResult> GetUserWatchlist(int userId)
    {
        var movieIds = await _context.Watchlists
            .AsNoTracking()
            .Where(w => w.UserId == userId)
            .Select(w => w.MovieId)
            .ToListAsync();

        return Ok(movieIds);
    }

    private int GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(claim!.Value);
    }
}
