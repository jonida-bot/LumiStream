using System.ComponentModel.DataAnnotations;

namespace LumiStreamAPI.DTOs;

public class CreateReviewDto
{
    [Required]
    public int MovieId { get; set; }

    [Required]
    [Range(0, 10)]
    public double Rating { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(4000)]
    public string Text { get; set; } = string.Empty;
}
