/**
 * Allergen keys as stored in the data. They are stable identifiers (no accents);
 * the visible, localized names live in src/i18n/{es,en}.json under CARTA.ALLERGENS.
 */
export type Alergeno =
  | 'Gluten'
  | 'Crustaceos'
  | 'Huevos'
  | 'Pescado'
  | 'Cacahuetes'
  | 'Soja'
  | 'Lacteos'
  | 'Frutos de cascara'
  | 'Apio'
  | 'Mostaza'
  | 'Granos de sesamo'
  | 'Sulfitos'
  | 'Altramuces'
  | 'Moluscos'

export type Category = 'Caliente' | 'Frio'

export interface Product {
  id: number
  name: {
    es: string
    en: string
  }
  price: number | { [size: string]: number }
  image: string
  category: Category
  /** Shows the "Novedad" / "New" badge on the menu. */
  isNew?: boolean
  description: {
    es: string
    en: string
  }
  alergenos?: Alergeno[]
  trazas?: Alergeno[]
}
export const productos: Product[] = [
  {
    id: 1,
    name: {
      es: 'Pollo asado',
      en: 'Roast Chicken'
    },
    price: { 1: 12, '1/2': 6.5 },
    image: '/images/galeria/Pollo Asado.webp',
    category: 'Caliente',
    description: {
      es: 'Pollo asado sazonado con hierbas naturales sin aditivos ni conservantes. Entero o medio.',
      en: 'Roast chicken seasoned with natural herbs and without any additives or preservatives. Whole or half.'
    }
  },
  {
    id: 2,
    name: {
      es: 'Patatas asadas',
      en: 'Baked Potatoes'
    },
    price: 5.8,
    image: '/images/galeria/Patatas Asadas.webp',
    category: 'Caliente',
    description: {
      es: 'Patatas confitadas a baja temperatura y terminadas en el horno',
      en: 'Confit potatoes finished in the oven'
    },
    trazas: ['Gluten']
  },
  {
    id: 3,
    name: {
      es: 'Patatas fritas',
      en: 'Fries'
    },
    price: { S: 2.7, M: 4.9, G: 5.8 },
    image: '/images/galeria/Patatas Fritas.webp',
    category: 'Caliente',
    description: {
      es: 'Patatas fritas de bastones de 1 cm de grosor, de alta calidad. Tamaño pequeño, mediano o grande.',
      en: 'High quality 1 cm thick stick chips. Small, medium or large.'
    },
    trazas: ['Gluten']
  },
  {
    id: 4,
    name: {
      es: 'Muslo relleno',
      en: 'Stuffed Chicken Thigh'
    },
    price: 8.0,
    image: '/images/galeria/Muslo Relleno.webp',
    category: 'Caliente',
    description: {
      es: 'Muslo de pollo deshuesado y relleno de jamón serrano y queso',
      en: 'Boneless chicken thigh stuffed with Serrano ham and cheese'
    },
    alergenos: ['Lacteos']
  },
  {
    id: 5,
    name: {
      es: 'Caracoles',
      en: 'Snails'
    },
    price: 14.0,
    image: '/images/galeria/Caracoles.webp',
    category: 'Caliente',
    description: {
      es: 'Caracoles cabrilla con salsa picante y almendras',
      en: 'Goat snails with spicy sauce and almonds'
    },
    alergenos: ['Pescado', 'Sulfitos', 'Moluscos', 'Frutos de cascara']
  },
  {
    id: 6,
    name: {
      es: 'Croquetas',
      en: 'Croquettes'
    },
    price: 9.0,
    image: '/images/galeria/Croquetas.webp',
    category: 'Caliente',
    description: {
      es: 'Bandeja de 6 unidades, croquetas caseras de distintos tipos: pollo, jamón o setas shiitake',
      en: 'Tray of 6 homemade croquettes of different types: chicken, ham or shiitake mushroom'
    },
    alergenos: ['Lacteos', 'Gluten']
  },
  {
    id: 7,
    name: {
      es: 'Empanadillas argentinas',
      en: 'Argentine Empanadas'
    },
    price: 2.8,
    image: '/images/galeria/Empanadilas.webp',
    category: 'Caliente',
    isNew: true,
    description: {
      es: 'Empanadillas argentinas de carne picada, aceituna y huevo duro',
      en: 'Argentine empanadas with minced meat, olives and hard-boiled egg'
    },
    alergenos: ['Gluten', 'Sulfitos', 'Lacteos', 'Huevos']
  },
  {
    id: 8,
    name: {
      es: 'Canelones de paté',
      en: 'Pâté Cannelloni'
    },
    price: 7.2,
    image: '/images/galeria/Canelones.webp',
    category: 'Caliente',
    isNew: true,
    description: {
      es: 'Canelones rellenos de pollo, paté de oca y setas',
      en: 'Cannelloni stuffed with chicken, goose pâté and mushrooms'
    },
    alergenos: ['Lacteos', 'Gluten', 'Sulfitos']
  },
  {
    id: 9,
    name: {
      es: 'Paella',
      en: 'Paella'
    },
    price: 6,
    image: '/images/galeria/Paella.webp',
    category: 'Caliente',
    description: {
      es: 'Paella de pollo y verduras, con caldo de huesos casero',
      en: 'Chicken and vegetable paella with homemade bone broth'
    },
    alergenos: ['Apio']
  },
  {
    id: 10,
    name: {
      es: 'Salmorejo',
      en: 'Salmorejo'
    },
    price: 3.5,
    image: '/images/galeria/Salmorejo.webp',
    category: 'Frio',
    description: {
      es: 'Salmorejo suave, hecho con tomates maduros y pan de masa madre',
      en: 'Smooth salmorejo made with ripe tomatoes and sourdough bread'
    },
    alergenos: ['Gluten', 'Sulfitos']
  },

  {
    id: 11,
    name: {
      es: 'Ensalada mixta',
      en: 'Mixed Salad'
    },
    price: 3.5,
    image: '/images/galeria/Ensalada Mixta.webp',
    category: 'Frio',
    description: {
      es: 'Ensalada mixta con lechuga, tomate, zanahoria, maíz y pepinillos',
      en: 'Mixed salad with lettuce, tomato, carrot, corn and pickles'
    },
    alergenos: ['Sulfitos']
  },
  {
    id: 12,
    name: {
      es: 'Alioli',
      en: 'Garlic Sauce'
    },
    price: 1.7,
    image: '/images/galeria/alioli.webp',
    category: 'Frio',
    description: {
      es: 'Salsa alioli poco picante hecha con ajo y aceite',
      en: 'Mild aioli sauce made with garlic and oil'
    },
    alergenos: ['Lacteos']
  }
]
