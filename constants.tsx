
import { Restaurant, FoodCategory } from './types';

export const CATEGORIES: { name: FoodCategory; icon: string }[] = [
  { name: 'Burgers', icon: '🍔' },
  { name: 'Pizza', icon: '🍕' },
  { name: 'Sushi', icon: '🍣' },
  { name: 'Healthy', icon: '🥗' },
  { name: 'Indian', icon: '🍛' },
  { name: 'Thai', icon: '🍜' },
  { name: 'Desserts', icon: '🍰' },
  { name: 'Drinks', icon: '🥤' },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: '1',
    name: 'Burger Craft',
    rating: 4.8,
    deliveryTime: '20-30 min',
    minOrder: 15,
    image: 'https://picsum.photos/seed/burger1/800/600',
    categories: ['Burgers', 'Drinks'],
    items: [
      { id: 'b1', name: 'Signature Truffle Burger', description: 'Double beef patty with truffle mayo and caramelized onions.', price: 14.99, category: 'Burgers', rating: 4.9, image: 'https://picsum.photos/seed/b1/400/400' },
      { id: 'b2', name: 'Classic Cheeseburger', description: 'Cheddar cheese, pickles, and our secret sauce.', price: 10.99, category: 'Burgers', rating: 4.6, image: 'https://picsum.photos/seed/b2/400/400' },
      { id: 'd1', name: 'Craft Vanilla Shake', description: 'Hand-spun with real vanilla beans.', price: 5.99, category: 'Drinks', rating: 4.7, image: 'https://picsum.photos/seed/d1/400/400' },
    ]
  },
  {
    id: '2',
    name: 'Sushi Zen',
    rating: 4.9,
    deliveryTime: '35-45 min',
    minOrder: 25,
    image: 'https://picsum.photos/seed/sushi1/800/600',
    categories: ['Sushi', 'Healthy'],
    items: [
      { id: 's1', name: 'Dragon Roll', description: 'Shrimp tempura, avocado, and unagi sauce.', price: 18.99, category: 'Sushi', rating: 4.9, image: 'https://picsum.photos/seed/s1/400/400' },
      { id: 's2', name: 'Miso Glazed Salmon', description: 'Atlantic salmon with grilled asparagus.', price: 22.99, category: 'Healthy', rating: 4.8, image: 'https://picsum.photos/seed/s2/400/400' },
    ]
  },
  {
    id: '3',
    name: 'Napoli Express',
    rating: 4.5,
    deliveryTime: '15-25 min',
    minOrder: 12,
    image: 'https://picsum.photos/seed/pizza1/800/600',
    categories: ['Pizza'],
    items: [
      { id: 'p1', name: 'Margherita DOC', description: 'San Marzano tomatoes, buffalo mozzarella, fresh basil.', price: 13.99, category: 'Pizza', rating: 4.7, image: 'https://picsum.photos/seed/p1/400/400' },
      { id: 'p2', name: 'Spicy Diavola', description: 'Spicy salami, chili flakes, and honey drizzle.', price: 15.99, category: 'Pizza', rating: 4.6, image: 'https://picsum.photos/seed/p2/400/400' },
    ]
  },
  {
    id: '4',
    name: 'Green Bowl Co.',
    rating: 4.7,
    deliveryTime: '20-30 min',
    minOrder: 10,
    image: 'https://picsum.photos/seed/salad1/800/600',
    categories: ['Healthy'],
    items: [
      { id: 'h1', name: 'Quinoa Power Bowl', description: 'Kale, quinoa, roasted chickpeas, and tahini.', price: 12.99, category: 'Healthy', rating: 4.8, image: 'https://picsum.photos/seed/h1/400/400' },
      { id: 'h2', name: 'Avocado Toast Deluxe', description: 'Poached egg, sourdough, and red pepper flakes.', price: 11.50, category: 'Healthy', rating: 4.9, image: 'https://picsum.photos/seed/h2/400/400' },
    ]
  }
];
