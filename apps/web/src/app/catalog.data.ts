export interface ProductOption {
  id: string;
  label: string;
  price: number;
  unitPrice: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  eyebrow: string;
  shortTitle: string;
  tagline: string;
  description: string;
  image: string;
  /** Horizontal 3:2 photo used on the catalog cards. */
  cardImage: string;
  options: ProductOption[];
  details: string[];
  specs: ProductSpec[];
  story: string;
  idealFor: string;
  shippingNote: string;
}

export const PRODUCTS: Product[] = [
  {
    slug: 'limitada',
    name: 'Navasur Edición Limitada',
    eyebrow: 'Aceite de oliva virgen extra',
    shortTitle: 'Edición Limitada',
    tagline: 'Un pequeño lujo para cualquier día.',
    description: 'Un aceite para disfrutar, compartir y convertir cualquier plato en un pequeño capricho.',
    image: 'Recursos_web/limitada.webp',
    cardImage: 'drive/card-limitada-white.webp',
    options: [
      { id: 'limitada-250', label: '12 botellas de 250 ml', price: 58, unitPrice: '19,33 €/L' },
      { id: 'limitada-500', label: '12 botellas de 500 ml', price: 69.4, unitPrice: '11,57 €/L' },
    ],
    details: ['Variedad Picual', 'Intenso, fresco y con carácter', 'Botella de vidrio'],
    specs: [
      { label: 'Variedad', value: 'Picual' },
      { label: 'Perfil', value: 'Frutado, con notas amargas y picantes' },
      { label: 'Envase', value: 'Botella de vidrio' },
      { label: 'Formatos', value: '250 ml y 500 ml' },
    ],
    story: 'Un aceite pensado para esos momentos que convierten cualquier día en algo especial.',
    idealFor: 'En ensaladas, verduras, quesos, pescados o con ese trozo de pan que siempre acaba en el plato.',
    shippingNote: 'Envío gratuito en la Península, pendiente de confirmación de zonas y tarifas.',
  },
  {
    slug: 'acero',
    name: 'aCero',
    eyebrow: 'Cosecha temprana Picual',
    shortTitle: 'aCero',
    tagline: 'Lo extraordinario tiene su origen.',
    description: 'Aceite de oliva virgen extra Picual de cosecha temprana.',
    image: 'Recursos_web/acero.webp',
    cardImage: 'drive/card-acero-white.webp',
    options: [{ id: 'acero-500', label: '6 botellas de 500 ml', price: 98, unitPrice: '32,67 €/L' }],
    details: ['Picual de cosecha temprana', 'Sierra del Acero, Jaén', 'Extracción en frío'],
    specs: [
      { label: 'Variedad', value: 'Picual' },
      { label: 'Origen', value: 'Sierra del Acero, Jaén' },
      { label: 'Recolección', value: 'Principios de octubre' },
      { label: 'Extracción', value: 'En frío' },
      { label: 'Perfil', value: 'Frutado intenso, con carácter' },
      { label: 'Envase', value: 'Botella de 500 ml' },
    ],
    story: 'Todo empieza en nuestros olivares centenarios. Recolectamos temprano y extraemos en frío para conservar la intensidad y el carácter de la cosecha.',
    idealFor: 'Sobre una buena tostada, acompañando tus platos favoritos o, sencillamente, con un trozo de pan.',
    shippingNote: 'Envío gratuito en la Península, pendiente de confirmación de zonas y tarifas.',
  },
  {
    slug: 'familia',
    name: 'Formatos familiares',
    eyebrow: 'Aceite de oliva virgen extra',
    shortTitle: 'Formatos familiares',
    tagline: 'Que nunca falte lo bueno.',
    description: 'Que nunca falte lo bueno. El mismo aceite de oliva virgen extra en formatos pensados para disfrutarlo todos los días.',
    image: 'Recursos_web/familia.webp',
    cardImage: 'drive/card-familia.webp',
    options: [
      { id: 'familia-2l-3', label: '3 garrafas de 2 L', price: 45, unitPrice: '7,50 €/L' },
      { id: 'familia-2l-8', label: '8 garrafas de 2 L', price: 114, unitPrice: '7,13 €/L' },
      { id: 'familia-5l-3', label: '3 garrafas de 5 L', price: 103, unitPrice: '6,87 €/L' },
    ],
    details: ['Aceite de oliva virgen extra', 'Formatos de 2 L y 5 L', 'Venta por cajas completas'],
    specs: [
      { label: 'Variedad', value: 'Picual' },
      { label: 'Formatos', value: '2 L y 5 L' },
      { label: 'Presentación', value: 'Cajas completas' },
      { label: 'Uso', value: 'Cocinar, aliñar y compartir' },
    ],
    story: 'Formatos para que el buen aceite forme parte de todos los días: cocinar, aliñar, compartir y volver a empezar.',
    idealFor: 'En tus recetas de siempre, en las que estás a punto de descubrir y en todos esos pequeños momentos que hacen especial cada día.',
    shippingNote: 'Los precios y posibles promociones por caja deben validarse antes de publicar.',
  },
];

export function getProduct(slug: string | null): Product {
  return PRODUCTS.find((product) => product.slug === slug) ?? PRODUCTS[0];
}
