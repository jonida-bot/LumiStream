using System.ComponentModel.DataAnnotations;

namespace LumiStreamAPI.Models;

public class Movie
{
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public int Year { get; set; }


    [MaxLength(500)]
    public string Genre { get; set; } = "[]";

    public double Rating { get; set; }

    [MaxLength(200)]
    public string Director { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Duration { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Poster { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Backdrop { get; set; } = string.Empty;


    [MaxLength(1000)]
    public string Cast { get; set; } = "[]";

    public int ReviewCount { get; set; }
    public int FavoriteCount { get; set; }

    [MaxLength(20)]
    public string DateAdded { get; set; } = string.Empty;

    public bool Trending { get; set; }
    public bool TopRated { get; set; }

    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();
    public ICollection<Watchlist> Watchlists { get; set; } = new List<Watchlist>();
}
