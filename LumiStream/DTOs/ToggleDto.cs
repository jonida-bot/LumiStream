using System.ComponentModel.DataAnnotations;

namespace LumiStreamAPI.DTOs;

public class ToggleDto
{
    [Required]
    public int MovieId { get; set; }
}
