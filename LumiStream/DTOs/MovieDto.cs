namespace LumiStreamAPI.DTOs;

public class MovieDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int Year { get; set; }
    public List<string> Genre { get; set; } = new();
    public double Rating { get; set; }
    public string Director { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Poster { get; set; } = string.Empty;
    public string Backdrop { get; set; } = string.Empty;
    public List<string> Cast { get; set; } = new();
    public int ReviewCount { get; set; }
    public int FavoriteCount { get; set; }
    public string DateAdded { get; set; } = string.Empty;
    public bool Trending { get; set; }
    public bool TopRated { get; set; }
}
