using Microsoft.EntityFrameworkCore;
using VegetableStore.API.Models;

namespace VegetableStore.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options) { }

        public DbSet<Vegetable> Vegetables { get; set; }
        public DbSet<Category> Categories { get; set; }
    }
}
