using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LumiStreamAPI.Data;
using LumiStreamAPI.Models;

namespace LumiStreamAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotificationsController : ControllerBase
{
    private readonly AppDbContext _context;

    public NotificationsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("user/{userId}")]
    public async Task<ActionResult> GetUserNotifications(int userId)
    {
        var notifications = await _context.Notifications
            .AsNoTracking()
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new
            {
                n.Id,
                n.UserId,
                n.Message,
                n.IsRead,
                Date = n.CreatedAt.ToString("yyyy-MM-dd")
            })
            .ToListAsync();

        return Ok(notifications);
    }

    [Authorize]
    [HttpPut("{id}/read")]
    public async Task<ActionResult> MarkAsRead(int id)
    {
        var userId = GetCurrentUserId();

        var notification = await _context.Notifications.FindAsync(id);
        if (notification == null)
            return NotFound(new { message = "Notification not found" });

        if (notification.UserId != userId)
            return Forbid();

        notification.IsRead = true;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Marked as read" });
    }

    [Authorize]
    [HttpPut("read-all")]
    public async Task<ActionResult> MarkAllAsRead()
    {
        var userId = GetCurrentUserId();

        await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true));

        return Ok(new { message = "All notifications marked as read" });
    }

    private int GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return int.Parse(claim!.Value);
    }
}
