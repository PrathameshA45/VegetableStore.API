namespace VegetableStore.API.DTOs
{
    public class VegetableDto
    {
        public string Name { get; set; }
        public decimal PricePerKg { get; set; }
        public int StockKg { get; set; }
        public int CategoryId { get; set; }
    }
}
