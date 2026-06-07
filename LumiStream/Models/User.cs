using System.ComponentModel.DataAnnotations;

namespace LumiStreamAPI.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    public string PasswordHash { get; set; } = string.Empty;

    [MaxLength(10)]
    public string Avatar { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Bio { get; set; } = "New LumiStream member.";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<ReviewVote> ReviewVotes { get; set; } = new List<ReviewVote>();
    public ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();
    public ICollection<Watchlist> Watchlists { get; set; } = new List<Watchlist>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
