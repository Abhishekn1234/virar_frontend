import type { Product } from '../domain/entities'

export const demoProducts: Product[] = [
  { _id: 'p1', name: 'Raw Forest Honey', category: 'Pantry', price: 480, stock: 18, description: 'Unfiltered, unheated honey gathered from wild forest blooms.', image: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=900&q=85', featured: true },
  { _id: 'p2', name: 'Golden Turmeric', category: 'Spices', price: 220, stock: 23, description: 'Single-origin Lakadong turmeric, slow dried and stone ground.', image: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f6?auto=format&fit=crop&w=900&q=85', featured: true },
  { _id: 'p3', name: 'Cold-Pressed Coconut Oil', category: 'Pantry', price: 360, stock: 2, description: 'Fresh coconuts, one gentle press. Nothing added, nothing taken away.', image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=85', featured: true },
  { _id: 'p4', name: 'Alphonso Mango', category: 'Fruit', price: 650, stock: 12, description: 'Sun-ripened Ratnagiri Alphonsos, hand-picked at just the right moment.', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=85', featured: true },
  { _id: 'p5', name: 'Farmhouse Ghee', category: 'Dairy', price: 540, stock: 9, description: 'Traditional bilona ghee made in small batches from cultured, grass-fed cow milk.', image: 'https://images.unsplash.com/photo-1638108149393-fbbd8189593d?auto=format&fit=crop&w=900&q=85' },
  { _id: 'p6', name: 'Heirloom Red Rice', category: 'Grains', price: 190, stock: 30, description: 'Nutty, nourishing and grown without chemicals by small farmer partners.', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=85' },
  { _id: 'p7', name: 'Wild Forest Pepper', category: 'Spices', price: 290, stock: 14, description: 'Aromatic whole peppercorns from the misty Western Ghats.', image: 'https://images.unsplash.com/photo-1599909533730-f9d67d957208?auto=format&fit=crop&w=900&q=85' },
  { _id: 'p8', name: 'A2 Cow Milk', category: 'Dairy', price: 90, stock: 11, description: 'Fresh, unhomogenised A2 milk from happy, pasture-raised cows.', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=900&q=85' },
]
