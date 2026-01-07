using System.Text.Json.Serialization;

namespace VegetableStore.API.Models
{
    public class Category
    {
        public int Id { get; set; }
        public string Name { get; set; }

        [JsonIgnore]   // 🔥 THIS LINE IS CRITICAL
        public ICollection<Vegetable> Vegetables { get; set; }
    }
}
