using Microsoft.EntityFrameworkCore;
using LumiStreamAPI.Models;

namespace LumiStreamAPI.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Movie> Movies => Set<Movie>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<ReviewVote> ReviewVotes => Set<ReviewVote>();
    public DbSet<Favorite> Favorites => Set<Favorite>();
    public DbSet<Watchlist> Watchlists => Set<Watchlist>();
    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.HasOne(r => r.Movie)
                  .WithMany(m => m.Reviews)
                  .HasForeignKey(r => r.MovieId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(r => r.User)
                  .WithMany(u => u.Reviews)
                  .HasForeignKey(r => r.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ReviewVote>(entity =>
        {
            entity.HasIndex(rv => new { rv.ReviewId, rv.UserId }).IsUnique();

            entity.HasOne(rv => rv.Review)
                  .WithMany(r => r.Votes)
                  .HasForeignKey(rv => rv.ReviewId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(rv => rv.User)
                  .WithMany(u => u.ReviewVotes)
                  .HasForeignKey(rv => rv.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Favorite>(entity =>
        {
            entity.HasIndex(f => new { f.UserId, f.MovieId }).IsUnique();

            entity.HasOne(f => f.User)
                  .WithMany(u => u.Favorites)
                  .HasForeignKey(f => f.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(f => f.Movie)
                  .WithMany(m => m.Favorites)
                  .HasForeignKey(f => f.MovieId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Watchlist>(entity =>
        {
            entity.HasIndex(w => new { w.UserId, w.MovieId }).IsUnique();

            entity.HasOne(w => w.User)
                  .WithMany(u => u.Watchlists)
                  .HasForeignKey(w => w.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(w => w.Movie)
                  .WithMany(m => m.Watchlists)
                  .HasForeignKey(w => w.MovieId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasOne(n => n.User)
                  .WithMany(u => u.Notifications)
                  .HasForeignKey(n => n.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
