export interface Vegetable {
  id: number;
  name: string;
  pricePerKg: number;
  stockKg: number;
  category?: {
    id: number;
    name: string;
  };
}
