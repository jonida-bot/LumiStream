namespace LumiStreamAPI.DTOs;

public class ReviewDto
{
    public int Id { get; set; }
    public int MovieId { get; set; }
    public int UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Avatar { get; set; } = string.Empty;
    public double Rating { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public int Helpful { get; set; }
    public string Date { get; set; } = string.Empty;
}
