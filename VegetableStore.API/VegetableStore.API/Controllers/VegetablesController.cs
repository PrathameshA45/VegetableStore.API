using Microsoft.AspNetCore.Mvc;
using VegetableStore.API.Models;
using VegetableStore.API.DTOs;
using VegetableStore.API.Repositories;

namespace VegetableStore.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VegetablesController : ControllerBase
    {
        private readonly IVegetableRepository _repo;

        public VegetablesController(IVegetableRepository repo)
        {
            _repo = repo;
        }

        // =========================
        // READ (EF CORE)
        // =========================

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _repo.GetAllAsync();
            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var veg = await _repo.GetByIdAsync(id);
            if (veg == null) return NotFound();
            return Ok(veg);
        }

        // =========================
        // CREATE (STORED PROCEDURE)
        // =========================

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] VegetableDto dto)
        {
            var veg = new Vegetable
            {
                Name = dto.Name,
                PricePerKg = dto.PricePerKg,
                StockKg = dto.StockKg,
                CategoryId = dto.CategoryId,
                IsAvailable = true
            };

            var id = await _repo.AddUsingSpAsync(veg);
            veg.Id = id;

            return CreatedAtAction(
                nameof(GetById),
                new { id = veg.Id },
                veg
            );
        }

        // =========================
        // UPDATE (STORED PROCEDURE)
        // =========================

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] VegetableDto dto)
        {
            var veg = new Vegetable
            {
                Id = id,
                Name = dto.Name,
                PricePerKg = dto.PricePerKg,
                StockKg = dto.StockKg,
                CategoryId = dto.CategoryId,
                IsAvailable = true
            };

            await _repo.UpdateUsingSpAsync(veg);
            return NoContent();
        }

        // =========================
        // DELETE (STORED PROCEDURE)
        // =========================

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _repo.DeleteUsingSpAsync(id);
            return NoContent();
        }
    }
}
