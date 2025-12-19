
export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: FoodCategory;
  image: string;
  calories?: number;
  rating: number;
}

export type FoodCategory = 'Burgers' | 'Pizza' | 'Sushi' | 'Desserts' | 'Healthy' | 'Drinks' | 'Indian' | 'Thai';

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  deliveryTime: string;
  minOrder: number;
  image: string;
  categories: FoodCategory[];
  items: FoodItem[];
}

export interface CartItem extends FoodItem {
  quantity: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
