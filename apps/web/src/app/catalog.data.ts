export interface ProductOption {
  id: string;
  label: string;
  price: number;
  unitPrice: string;
}

export interface Product {
  slug: string;
  name: string;
  eyebrow: string;
  shortTitle: string;
  tagline: string;
  description: string;
  image: string;
  options: ProductOption[];
  details: string[];
  idealFor: string;
}

export const PRODUCTS: Product[] = [
  {
    slug: 'limitada',
    name: 'Navasur Edición Limitada',
    eyebrow: 'Aceite de oliva virgen extra',
    shortTitle: 'Edición Limitada',
    tagline: 'El buen gusto de cada día.',
    description: 'Un virgen extra de variedad Picual, intenso, fresco y equilibrado, que aporta carácter a tus platos.',
    image: '/assets/Recursos_web/limitada.webp',
    options: [
      { id: 'limitada-250', label: '12 botellas de 250 ml', price: 58, unitPrice: '19,33 €/L' },
      { id: 'limitada-500', label: '12 botellas de 500 ml', price: 69.4, unitPrice: '11,57 €/L' },
    ],
    details: ['Variedad Picual', 'Perfil frutado, con notas amargas y picantes', 'Envase de vidrio'],
    idealFor: 'En ensaladas, verduras, quesos, pescados o con ese trozo de pan que siempre acaba en el plato.',
  },
  {
    slug: 'acero',
    name: 'aCero Picual',
    eyebrow: 'Aceite de oliva virgen extra',
    shortTitle: 'aCero Picual',
    tagline: 'El primer capricho de la cosecha.',
    description: 'Un aceite de oliva virgen extra de cosecha temprana, nacido en los olivares centenarios de altura de la Sierra del Acero, en Jaén.',
    image: '/assets/Recursos_web/acero.webp',
    options: [{ id: 'acero-500', label: '6 botellas de 500 ml', price: 98, unitPrice: '32,67 €/L' }],
    details: ['Variedad Picual', 'Origen Sierra del Acero, Jaén', 'Cosecha temprana y extracción en frío'],
    idealFor: 'Sobre una buena tostada, acompañando tus platos favoritos o, sencillamente, con un trozo de pan.',
  },
  {
    slug: 'familia',
    name: 'Formatos familiares',
    eyebrow: 'Aceite de oliva virgen extra',
    shortTitle: 'Formatos familiares',
    tagline: 'Todo el carácter del Picual.',
    description: 'El mismo aceite de siempre en formatos pensados para disfrutarlo todos los días.',
    image: '/assets/Recursos_web/familia.webp',
    options: [
      { id: 'familia-2l-3', label: '3 garrafas de 2 L', price: 45, unitPrice: '7,50 €/L' },
      { id: 'familia-2l-8', label: '8 garrafas de 2 L', price: 114, unitPrice: '7,13 €/L' },
      { id: 'familia-5l-3', label: '3 garrafas de 5 L', price: 103, unitPrice: '6,87 €/L' },
    ],
    details: ['Aceite de oliva virgen extra', 'Formatos para cocinar, aliñar y compartir', 'Venta por cajas completas'],
    idealFor: 'En tus recetas de siempre, en las que estás a punto de descubrir y en todos esos pequeños momentos que hacen especial cada día.',
  },
];

export function getProduct(slug: string | null): Product {
  return PRODUCTS.find((product) => product.slug === slug) ?? PRODUCTS[0];
}
