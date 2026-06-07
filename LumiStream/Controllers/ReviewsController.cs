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
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ReviewsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ReviewDto>>> GetAllReviews()
    {
        var reviews = await _context.Reviews
            .AsNoTracking()
            .Include(r => r.User)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return Ok(reviews.Select(MapToDto).ToList());
    }

    [HttpGet("movie/{movieId}")]
    public async Task<ActionResult<IEnumerable<ReviewDto>>> GetMovieReviews(int movieId)
    {
        var reviews = await _context.Reviews
            .AsNoTracking()
            .Include(r => r.User)
            .Where(r => r.MovieId == movieId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        var dtos = reviews.Select(MapToDto).ToList();
        return Ok(dtos);
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<ReviewDto>> CreateReview(CreateReviewDto dto)
    {
        var userId = GetCurrentUserId();

        var movieExists = await _context.Movies.AnyAsync(m => m.Id == dto.MovieId);
        if (!movieExists)
            return NotFound(new { message = "Movie not found" });

        var alreadyReviewed = await _context.Reviews
            .AnyAsync(r => r.MovieId == dto.MovieId && r.UserId == userId);
        if (alreadyReviewed)
            return BadRequest(new { message = "You have already reviewed this movie" });

        var review = new Review
        {
            MovieId = dto.MovieId,
            UserId = userId,
            Rating = dto.Rating,
            Title = dto.Title,
            Text = dto.Text,
            HelpfulCount = 0,
            CreatedAt = DateTime.UtcNow
        };

        _context.Reviews.Add(review);

        var movie = await _context.Movies.FindAsync(dto.MovieId);
        if (movie != null)
            movie.ReviewCount++;

        await _context.SaveChangesAsync();

        await _context.Entry(review).Reference(r => r.User).LoadAsync();

        return CreatedAtAction(
            nameof(GetMovieReviews),
            new { movieId = review.MovieId },
            MapToDto(review));
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<ActionResult<ReviewDto>> UpdateReview(int id, UpdateReviewDto dto)
    {
        var userId = GetCurrentUserId();

        var review = await _context.Reviews
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (review == null)
            return NotFound(new { message = "Review not found" });

        if (review.UserId != userId)
            return Forbid();

        review.Rating = dto.Rating;
        review.Title = dto.Title;
        review.Text = dto.Text;

        await _context.SaveChangesAsync();

        return Ok(MapToDto(review));
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteReview(int id)
    {
        var userId = GetCurrentUserId();

        var review = await _context.Reviews.FindAsync(id);

        if (review == null)
            return NotFound(new { message = "Review not found" });

        if (review.UserId != userId)
            return Forbid();

        _context.Reviews.Remove(review);

        var movie = await _context.Movies.FindAsync(review.MovieId);
        if (movie != null)
            movie.ReviewCount--;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Review deleted" });
    }

    [Authorize]
    [HttpPost("{id}/helpful")]
    public async Task<ActionResult> ToggleHelpful(int id)
    {
        var userId = GetCurrentUserId();

        var review = await _context.Reviews.FindAsync(id);
        if (review == null)
            return NotFound(new { message = "Review not found" });

        if (review.UserId == userId)
            return BadRequest(new { message = "You cannot vote on your own review" });

        var existingVote = await _context.ReviewVotes
            .FirstOrDefaultAsync(rv => rv.ReviewId == id && rv.UserId == userId);

        if (existingVote != null)
        {
            _context.ReviewVotes.Remove(existingVote);
            review.HelpfulCount = Math.Max(0, review.HelpfulCount - 1);
            await _context.SaveChangesAsync();
            return Ok(new { voted = false, helpfulCount = review.HelpfulCount });
        }
        else
        {
            _context.ReviewVotes.Add(new ReviewVote
            {
                ReviewId = id,
                UserId = userId
            });
            review.HelpfulCount++;
            await _context.SaveChangesAsync();
            return Ok(new { voted = true, helpfulCount = review.HelpfulCount });
        }
    }

    [HttpGet("votes/{userId}")]
    public async Task<ActionResult> GetUserVotes(int userId)
    {
        var reviewIds = await _context.ReviewVotes
            .AsNoTracking()
            .Where(rv => rv.UserId == userId)
            .Select(rv => rv.ReviewId)
            .ToListAsync();

        return Ok(reviewIds);
    }

    private int GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(claim!.Value);
    }

    private static ReviewDto MapToDto(Review review)
    {
        return new ReviewDto
        {
            Id = review.Id,
            MovieId = review.MovieId,
            UserId = review.UserId,
            Username = review.User.Username,
            Avatar = review.User.Avatar,
            Rating = review.Rating,
            Title = review.Title,
            Text = review.Text,
            Helpful = review.HelpfulCount,
            Date = review.CreatedAt.ToString("yyyy-MM-dd")
        };
    }
}
