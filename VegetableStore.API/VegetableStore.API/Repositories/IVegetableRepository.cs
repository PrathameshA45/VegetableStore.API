using VegetableStore.API.Models;

namespace VegetableStore.API.Repositories
{
    public interface IVegetableRepository
    {
        // EF Core
        Task<IEnumerable<Vegetable>> GetAllAsync();
        Task<Vegetable?> GetByIdAsync(int id);

        // Stored Procedures
        Task<int> AddUsingSpAsync(Vegetable vegetable);
        Task UpdateUsingSpAsync(Vegetable vegetable);
        Task DeleteUsingSpAsync(int id);
    }
}
