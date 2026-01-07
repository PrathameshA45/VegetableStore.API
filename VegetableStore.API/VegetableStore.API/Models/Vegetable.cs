using VegetableStore.API.Models;

public class Vegetable
{
    public int Id { get; set; }
    public string Name { get; set; }
    public decimal PricePerKg { get; set; }
    public int StockKg { get; set; }

    public bool IsAvailable { get; set; } = true;

    public int CategoryId { get; set; }
    public Category Category { get; set; }
}
