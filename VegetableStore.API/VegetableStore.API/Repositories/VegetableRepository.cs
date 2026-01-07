using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using VegetableStore.API.Data;
using VegetableStore.API.Models;

namespace VegetableStore.API.Repositories
{
    public class VegetableRepository : IVegetableRepository
    {
        private readonly AppDbContext _context;

        public VegetableRepository(AppDbContext context)
        {
            _context = context;
        }

        // =========================
        // EF CORE (READ OPERATIONS)
        // =========================

        public async Task<IEnumerable<Vegetable>> GetAllAsync()
        {
            return await _context.Vegetables
                .Include(v => v.Category)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<Vegetable?> GetByIdAsync(int id)
        {
            return await _context.Vegetables
                .Include(v => v.Category)
                .AsNoTracking()
                .FirstOrDefaultAsync(v => v.Id == id);
        }

        // =========================
        // STORED PROCEDURES (WRITE)
        // =========================

        public async Task<int> AddUsingSpAsync(Vegetable veg)
        {
            var idParam = new SqlParameter("@Id", System.Data.SqlDbType.Int)
            {
                Direction = System.Data.ParameterDirection.Output
            };

            await _context.Database.ExecuteSqlRawAsync(
                "EXEC @Id = sp_Vegetable_Insert @Name, @PricePerKg, @StockKg, @CategoryId",
                idParam,
                new SqlParameter("@Name", veg.Name),
                new SqlParameter("@PricePerKg", veg.PricePerKg),
                new SqlParameter("@StockKg", veg.StockKg),
                new SqlParameter("@CategoryId", veg.CategoryId)
            );

            return (int)idParam.Value;
        }

        public async Task UpdateUsingSpAsync(Vegetable veg)
        {
            await _context.Database.ExecuteSqlRawAsync(
                "EXEC sp_Vegetable_Update @Id, @Name, @PricePerKg, @StockKg, @CategoryId, @IsAvailable",
                new SqlParameter("@Id", veg.Id),
                new SqlParameter("@Name", veg.Name),
                new SqlParameter("@PricePerKg", veg.PricePerKg),
                new SqlParameter("@StockKg", veg.StockKg),
                new SqlParameter("@CategoryId", veg.CategoryId),
                new SqlParameter("@IsAvailable", veg.IsAvailable)
            );
        }

        public async Task DeleteUsingSpAsync(int id)
        {
            await _context.Database.ExecuteSqlRawAsync(
                "EXEC sp_Vegetable_Delete @Id",
                new SqlParameter("@Id", id)
            );
        }
    }
}
