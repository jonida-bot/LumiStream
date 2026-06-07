using Microsoft.EntityFrameworkCore;
using LumiStreamAPI.Models;

namespace LumiStreamAPI.Data;

public static class SeedData
{
    public static void Initialize(IServiceProvider serviceProvider)
    {
        using var context = new AppDbContext(
            serviceProvider.GetRequiredService<DbContextOptions<AppDbContext>>());

        if (context.Movies.Any())
            return;

        var users = new User[]
        {
            new() { Id = 1, Username = "CinemaLover",  Email = "cinemalover@email.com",  PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"), Avatar = "CL", Bio = "Passionate movie enthusiast. I watch at least 3 movies a week.", CreatedAt = new DateTime(2025, 9, 15, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 2, Username = "FilmBuff99",    Email = "filmbuff99@email.com",    PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"), Avatar = "FB", Bio = "Film student and aspiring critic.",        CreatedAt = new DateTime(2025, 10, 1, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 3, Username = "MovieNerd",     Email = "movienerd@email.com",     PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"), Avatar = "MN", Bio = "I analyze films frame by frame.",            CreatedAt = new DateTime(2025, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 4, Username = "SciFiFan",      Email = "scififan@email.com",      PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"), Avatar = "SF", Bio = "Science fiction is the best genre.",          CreatedAt = new DateTime(2025, 11, 1, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 5, Username = "CasualViewer",  Email = "casualviewer@email.com",  PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"), Avatar = "CV", Bio = "Weekend movie watcher.",                     CreatedAt = new DateTime(2025, 11, 15, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 6, Username = "ActionFan",     Email = "actionfan@email.com",     PasswordHash = BCrypt.Net.BCrypt.HashPassword("demo123"), Avatar = "AF", Bio = "If it has explosions, I'm watching it.",      CreatedAt = new DateTime(2025, 12, 1, 0, 0, 0, DateTimeKind.Utc) },
        };

        context.Users.AddRange(users);
        context.SaveChanges();


        var movies = new Movie[]
        {
            new() {
                Id = 1, Title = "Inception", Year = 2010,
                Genre = "[\"Sci-Fi\",\"Action\",\"Thriller\"]",
                Rating = 9.6, Director = "Christopher Nolan", Duration = "2h 28min",
                Description = "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.",
                Poster = "https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
                Cast = "[\"Leonardo DiCaprio\",\"Joseph Gordon-Levitt\",\"Elliot Page\",\"Tom Hardy\"]",
                ReviewCount = 324, FavoriteCount = 1580, DateAdded = "2026-04-10",
                Trending = true, TopRated = true
            },
            new() {
                Id = 2, Title = "The Dark Knight", Year = 2008,
                Genre = "[\"Action\",\"Crime\",\"Drama\"]",
                Rating = 9.8, Director = "Christopher Nolan", Duration = "2h 32min",
                Description = "When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
                Poster = "images/The Dark Knight  Movie Poster.jpg",
                Backdrop = "images/DarkKnightbackdrop.jpg",
                Cast = "[\"Christian Bale\",\"Heath Ledger\",\"Aaron Eckhart\",\"Gary Oldman\"]",
                ReviewCount = 512, FavoriteCount = 2100, DateAdded = "2026-03-15",
                Trending = true, TopRated = true
            },
            new() {
                Id = 3, Title = "Interstellar", Year = 2014,
                Genre = "[\"Sci-Fi\",\"Drama\",\"Adventure\"]",
                Rating = 9.4, Director = "Christopher Nolan", Duration = "2h 49min",
                Description = "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival as Earth becomes uninhabitable.",
                Poster = "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
                Backdrop = "images/Interstellarbackdrop.jpg",
                Cast = "[\"Matthew McConaughey\",\"Anne Hathaway\",\"Jessica Chastain\",\"Michael Caine\"]",
                ReviewCount = 289, FavoriteCount = 1420, DateAdded = "2026-04-01",
                Trending = true, TopRated = true
            },
            new() {
                Id = 4, Title = "Parasite", Year = 2019,
                Genre = "[\"Thriller\",\"Drama\",\"Comedy\"]",
                Rating = 9.2, Director = "Bong Joon-ho", Duration = "2h 12min",
                Description = "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
                Poster = "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
                Cast = "[\"Song Kang-ho\",\"Lee Sun-kyun\",\"Cho Yeo-jeong\",\"Choi Woo-shik\"]",
                ReviewCount = 198, FavoriteCount = 980, DateAdded = "2026-04-12",
                Trending = true, TopRated = true
            },
            new() {
                Id = 5, Title = "The Shawshank Redemption", Year = 1994,
                Genre = "[\"Drama\"]",
                Rating = 9.8, Director = "Frank Darabont", Duration = "2h 22min",
                Description = "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
                Poster = "images/The Shawshank Redemptionposter.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg",
                Cast = "[\"Tim Robbins\",\"Morgan Freeman\",\"Bob Gunton\",\"William Sadler\"]",
                ReviewCount = 678, FavoriteCount = 3200, DateAdded = "2026-02-20",
                Trending = false, TopRated = true
            },
            new() {
                Id = 6, Title = "Pulp Fiction", Year = 1994,
                Genre = "[\"Crime\",\"Drama\"]",
                Rating = 9.0, Director = "Quentin Tarantino", Duration = "2h 34min",
                Description = "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.",
                Poster = "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg",
                Cast = "[\"John Travolta\",\"Uma Thurman\",\"Samuel L. Jackson\",\"Bruce Willis\"]",
                ReviewCount = 445, FavoriteCount = 1850, DateAdded = "2026-03-01",
                Trending = false, TopRated = true
            },
            new() {
                Id = 7, Title = "Dune: Part Two", Year = 2024,
                Genre = "[\"Sci-Fi\",\"Adventure\",\"Drama\"]",
                Rating = 8.8, Director = "Denis Villeneuve", Duration = "2h 46min",
                Description = "Paul Atreides unites with the Fremen to seek revenge against those who destroyed his family, facing a choice between love and the fate of the universe.",
                Poster = "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
                Cast = "[\"Timothée Chalamet\",\"Zendaya\",\"Austin Butler\",\"Florence Pugh\"]",
                ReviewCount = 256, FavoriteCount = 1340, DateAdded = "2026-04-14",
                Trending = true, TopRated = false
            },
            new() {
                Id = 8, Title = "Spider-Man: Across the Spider-Verse", Year = 2023,
                Genre = "[\"Animation\",\"Action\",\"Adventure\"]",
                Rating = 9.0, Director = "Joaquim Dos Santos", Duration = "2h 20min",
                Description = "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
                Poster = "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
                Cast = "[\"Shameik Moore\",\"Hailee Steinfeld\",\"Oscar Isaac\",\"Jake Johnson\"]",
                ReviewCount = 312, FavoriteCount = 1650, DateAdded = "2026-04-08",
                Trending = true, TopRated = false
            },
            new() {
                Id = 9, Title = "Everything Everywhere All at Once", Year = 2022,
                Genre = "[\"Action\",\"Adventure\",\"Comedy\"]",
                Rating = 8.6, Director = "Daniel Kwan", Duration = "2h 19min",
                Description = "An aging Chinese immigrant is swept up in an insane adventure where she alone can save the world by exploring other universes.",
                Poster = "https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
                Backdrop = "images/Everything Everywhere All At Oncebackdrop.jpg",
                Cast = "[\"Michelle Yeoh\",\"Stephanie Hsu\",\"Ke Huy Quan\",\"Jamie Lee Curtis\"]",
                ReviewCount = 278, FavoriteCount = 1100, DateAdded = "2026-03-28",
                Trending = true, TopRated = false
            },
            new() {
                Id = 10, Title = "The Godfather", Year = 1972,
                Genre = "[\"Crime\",\"Drama\"]",
                Rating = 9.8, Director = "Francis Ford Coppola", Duration = "2h 55min",
                Description = "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.",
                Poster = "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/tmU7GeKVybMWFButWEGl2M4GeiP.jpg",
                Cast = "[\"Marlon Brando\",\"Al Pacino\",\"James Caan\",\"Robert Duvall\"]",
                ReviewCount = 567, FavoriteCount = 2800, DateAdded = "2026-01-15",
                Trending = false, TopRated = true
            },
            new() {
                Id = 11, Title = "Oppenheimer", Year = 2023,
                Genre = "[\"Drama\",\"Thriller\"]",
                Rating = 9.0, Director = "Christopher Nolan", Duration = "3h 0min",
                Description = "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
                Poster = "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/rLb2cwF3Pazuxe0Gy59czNMKKGB.jpg",
                Cast = "[\"Cillian Murphy\",\"Emily Blunt\",\"Robert Downey Jr.\",\"Matt Damon\"]",
                ReviewCount = 345, FavoriteCount = 1560, DateAdded = "2026-04-05",
                Trending = true, TopRated = false
            },
            new() {
                Id = 12, Title = "The Batman", Year = 2022,
                Genre = "[\"Action\",\"Crime\",\"Drama\"]",
                Rating = 8.4, Director = "Matt Reeves", Duration = "2h 56min",
                Description = "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption.",
                Poster = "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
                Backdrop = "images/TheBatmanbackdrop.jpg",
                Cast = "[\"Robert Pattinson\",\"Zoë Kravitz\",\"Paul Dano\",\"Colin Farrell\"]",
                ReviewCount = 234, FavoriteCount = 1120, DateAdded = "2026-03-20",
                Trending = false, TopRated = false
            },
            new() {
                Id = 13, Title = "Whiplash", Year = 2014,
                Genre = "[\"Drama\",\"Music\"]",
                Rating = 9.0, Director = "Damien Chazelle", Duration = "1h 47min",
                Description = "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.",
                Poster = "images/WHIPLASHposter.jpg",
                Backdrop = "images/whiplashbackdrop.jpg",
                Cast = "[\"Miles Teller\",\"J.K. Simmons\",\"Paul Reiser\",\"Melissa Benoist\"]",
                ReviewCount = 312, FavoriteCount = 1450, DateAdded = "2026-03-10",
                Trending = false, TopRated = true
            },
            new() {
                Id = 14, Title = "La La Land", Year = 2016,
                Genre = "[\"Comedy\",\"Drama\",\"Romance\"]",
                Rating = 8.8, Director = "Damien Chazelle", Duration = "2h 8min",
                Description = "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.",
                Poster = "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKRhcorwFR7lFc.jpg",
                Backdrop = "images/LaLaLandbackdrop.jpg",
                Cast = "[\"Ryan Gosling\",\"Emma Stone\",\"John Legend\",\"Rosemarie DeWitt\"]",
                ReviewCount = 289, FavoriteCount = 1380, DateAdded = "2026-03-05",
                Trending = false, TopRated = false
            },
            new() {
                Id = 15, Title = "Get Out", Year = 2017,
                Genre = "[\"Horror\",\"Mystery\",\"Thriller\"]",
                Rating = 8.8, Director = "Jordan Peele", Duration = "1h 44min",
                Description = "A young African-American visits his white girlfriend's parents for the weekend, where his simmering uneasiness about their reception of him eventually reaches a boiling point.",
                Poster = "https://image.tmdb.org/t/p/w500/qbav3BROVL8rzQSLSKV0w0yqfSk.jpg",
                Backdrop = "images/GetOutbackdrop.jpg",
                Cast = "[\"Daniel Kaluuya\",\"Allison Williams\",\"Bradley Whitford\",\"Catherine Keener\"]",
                ReviewCount = 256, FavoriteCount = 1200, DateAdded = "2026-03-25",
                Trending = false, TopRated = false
            },
            new() {
                Id = 16, Title = "The Grand Budapest Hotel", Year = 2014,
                Genre = "[\"Adventure\",\"Comedy\",\"Crime\"]",
                Rating = 8.6, Director = "Wes Anderson", Duration = "1h 39min",
                Description = "A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy in the hotel's glorious years under an exceptional concierge.",
                Poster = "https://image.tmdb.org/t/p/w500/eWDyYq3JoCtYHUk3oHUbiMFAS5b.jpg",
                Backdrop = "images/The Grand Budapest Hotel backdrop.jpg",
                Cast = "[\"Ralph Fiennes\",\"F. Murray Abraham\",\"Mathieu Amalric\",\"Adrien Brody\"]",
                ReviewCount = 198, FavoriteCount = 980, DateAdded = "2026-02-28",
                Trending = false, TopRated = false
            },
            new() {
                Id = 17, Title = "Mad Max: Fury Road", Year = 2015,
                Genre = "[\"Action\",\"Adventure\",\"Sci-Fi\"]",
                Rating = 9.0, Director = "George Miller", Duration = "2h 0min",
                Description = "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a group of female prisoners, a psychotic worshiper, and a drifter named Max.",
                Poster = "https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg",
                Backdrop = "images/MadMaxbackdrop.jpg",
                Cast = "[\"Tom Hardy\",\"Charlize Theron\",\"Nicholas Hoult\",\"Hugh Keays-Byrne\"]",
                ReviewCount = 445, FavoriteCount = 1850, DateAdded = "2026-02-14",
                Trending = false, TopRated = false
            },
            new() {
                Id = 18, Title = "Blade Runner 2049", Year = 2017,
                Genre = "[\"Action\",\"Drama\",\"Sci-Fi\"]",
                Rating = 8.6, Director = "Denis Villeneuve", Duration = "2h 44min",
                Description = "Young Blade Runner K's discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard, who's been missing for thirty years.",
                Poster = "https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/ilRyazdMJwN05exqhwlkpHKiVhb.jpg",
                Cast = "[\"Ryan Gosling\",\"Harrison Ford\",\"Ana de Armas\",\"Jared Leto\"]",
                ReviewCount = 234, FavoriteCount = 1120, DateAdded = "2026-03-18",
                Trending = false, TopRated = false
            },
            new() {
                Id = 19, Title = "Joker", Year = 2019,
                Genre = "[\"Crime\",\"Drama\",\"Thriller\"]",
                Rating = 8.8, Director = "Todd Phillips", Duration = "2h 2min",
                Description = "In Gotham City, mentally troubled comedian Arthur Fleck is disregarded and mistreated by society. He then embarks on a downward spiral of revolution and bloody crime.",
                Poster = "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
                Backdrop = "https://image.tmdb.org/t/p/original/n6bUvigpRFqSwmPp1m2YADdbRBc.jpg",
                Cast = "[\"Joaquin Phoenix\",\"Robert De Niro\",\"Zazie Beetz\",\"Frances Conroy\"]",
                ReviewCount = 412, FavoriteCount = 1890, DateAdded = "2026-03-22",
                Trending = false, TopRated = false
            },
            new() {
                Id = 20, Title = "The Social Network", Year = 2010,
                Genre = "[\"Drama\"]",
                Rating = 7.2, Director = "David Fincher", Duration = "2h 0min",
                Description = "As Harvard students create the social networking site that would become known as Facebook, they deal with lawsuits and betrayals.",
                Poster = "https://image.tmdb.org/t/p/w500/n0ybibhJtQ5icDqTp8eRytcIHJx.jpg",
                Backdrop = "images/TheSocialnetworkbackdrop.jpg",
                Cast = "[\"Jesse Eisenberg\",\"Andrew Garfield\",\"Justin Timberlake\",\"Armie Hammer\"]",
                ReviewCount = 156, FavoriteCount = 780, DateAdded = "2026-04-02",
                Trending = false, TopRated = false
            },
        };

        context.Movies.AddRange(movies);
        context.SaveChanges();


        var reviews = new Review[]
        {
            new() { Id = 1,  MovieId = 1,  UserId = 1, Rating = 10.0, Title = "A masterpiece of modern cinema",         Text = "Nolan delivers an intricate, multi-layered thriller that keeps you guessing. The visual effects are stunning, and the concept of dream-within-a-dream is executed brilliantly. DiCaprio gives one of his best performances.",  HelpfulCount = 45, CreatedAt = new DateTime(2026, 4, 8, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 2,  MovieId = 1,  UserId = 4, Rating = 10.0, Title = "Mind-bending brilliance",               Text = "This is one of those rare films that gets better with each viewing. The layers of the plot unfold beautifully, and Hans Zimmer's score is absolutely phenomenal. A must-watch for any science fiction fan.",                 HelpfulCount = 32, CreatedAt = new DateTime(2026, 4, 5, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 3,  MovieId = 1,  UserId = 5, Rating = 8.0,  Title = "Great but confusing at times",           Text = "The visual spectacle is undeniable, but I found myself lost during some of the deeper dream levels. Still a fantastic movie, just requires full attention. The ensemble cast is superb.",                                   HelpfulCount = 18, CreatedAt = new DateTime(2026, 4, 2, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 4,  MovieId = 2,  UserId = 2, Rating = 10.0, Title = "The definitive superhero film",          Text = "Heath Ledger's Joker is the greatest villain performance in cinema history. Every scene he's in is electric. Nolan crafted not just a superhero movie, but a genuine crime thriller.",                                     HelpfulCount = 78, CreatedAt = new DateTime(2026, 3, 20, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 5,  MovieId = 2,  UserId = 6, Rating = 10.0, Title = "Perfect action movie",                   Text = "The pacing is relentless and the practical effects hold up incredibly well. The truck flip scene was done for real! This movie set the standard that every superhero film since has tried to reach.",                       HelpfulCount = 56, CreatedAt = new DateTime(2026, 3, 18, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 6,  MovieId = 3,  UserId = 1, Rating = 10.0, Title = "Emotionally devastating and beautiful",  Text = "Interstellar is Nolan at his most personal. The relationship between Cooper and Murph is heartbreaking. The docking scene and the tesseract sequence are some of the most intense moments in cinema.",                    HelpfulCount = 41, CreatedAt = new DateTime(2026, 4, 3, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 7,  MovieId = 3,  UserId = 3, Rating = 8.0,  Title = "Ambitious and mostly succeeds",          Text = "The science is mostly accurate (Kip Thorne consulted!), and the visuals of the black hole Gargantua are breathtaking. The third act gets a bit heavy-handed with the love transcends dimensions angle, but overall magnificent.", HelpfulCount = 29, CreatedAt = new DateTime(2026, 3, 30, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 8,  MovieId = 4,  UserId = 5, Rating = 10.0, Title = "Genre-defying masterwork",               Text = "Bong Joon-ho created something truly unique here. The tonal shifts from comedy to horror to thriller are seamless. The metaphor of the stairs and vertical space is genius-level filmmaking.",                                HelpfulCount = 52, CreatedAt = new DateTime(2026, 4, 11, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 9,  MovieId = 5,  UserId = 2, Rating = 10.0, Title = "The greatest film ever made",            Text = "There's a reason this sits at the top of every 'best movies' list. The story of hope and perseverance is told with such grace. Morgan Freeman and Tim Robbins have perfect chemistry.",                                    HelpfulCount = 89, CreatedAt = new DateTime(2026, 2, 25, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 10, MovieId = 10, UserId = 6, Rating = 10.0, Title = "Cinema at its finest",                   Text = "Brando's portrayal of Don Corleone is iconic for a reason. Every frame of this film is composed like a painting. The wedding scene that opens the movie is a masterclass in establishing character and world.",              HelpfulCount = 67, CreatedAt = new DateTime(2026, 2, 1, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 11, MovieId = 7,  UserId = 4, Rating = 8.0,  Title = "Epic sequel delivers",                   Text = "Villeneuve expanded the scope magnificently while keeping the intimate character moments. The sandworm riding scene is absolutely exhilarating. Zendaya really gets to shine here.",                                       HelpfulCount = 34, CreatedAt = new DateTime(2026, 4, 13, 0, 0, 0, DateTimeKind.Utc) },
            new() { Id = 12, MovieId = 11, UserId = 3, Rating = 10.0, Title = "Haunting and powerful",                   Text = "Cillian Murphy is mesmerizing. The Trinity test sequence is the most intense filmmaking I've experienced in a theater. Nolan uses IMAX to its full potential here.",                                                        HelpfulCount = 48, CreatedAt = new DateTime(2026, 4, 6, 0, 0, 0, DateTimeKind.Utc) },
        };

        context.Reviews.AddRange(reviews);
        context.SaveChanges();

        context.Database.ExecuteSqlRaw("SELECT setval('\"Users_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Users\"))");
        context.Database.ExecuteSqlRaw("SELECT setval('\"Movies_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Movies\"))");
        context.Database.ExecuteSqlRaw("SELECT setval('\"Reviews_Id_seq\"', (SELECT MAX(\"Id\") FROM \"Reviews\"))");
    }
}
