export type EditorialCategory = 'recetas' | 'momentos' | 'locuras';
export type ProductSlug = 'acero' | 'limitada' | 'familia';

export interface EditorialEntry {
  slug: string;
  title: string;
  category: EditorialCategory;
  image: string;
  /** Frase corta bajo el título de la ficha. */
  subtitle: string;
  /** Tiempo, raciones y dificultad, o el equivalente en momentos y locuras. */
  meta: string[];
  /** Párrafo de entrada (sobre todo para momentos y locuras). */
  intro?: string;
  ingredients: string[];
  steps: string[];
  tipTitle: string;
  tip: string;
  product: ProductSlug;
}

export const CATEGORY_LABELS: Record<EditorialCategory, { kicker: string; link: string; share: string; ingredients: string; steps: string; back: string }> = {
  recetas: {
    kicker: 'RECETAS · NAVASUR',
    link: 'Ver receta',
    share: 'Compartir receta',
    ingredients: 'Ingredientes',
    steps: 'Preparación',
    back: '← Volver a recetas',
  },
  momentos: {
    kicker: 'MOMENTOS · NAVASUR',
    link: 'Ver momento',
    share: 'Compartir momento',
    ingredients: 'Lo que necesitas',
    steps: 'Cómo disfrutarlo',
    back: '← Volver a momentos',
  },
  locuras: {
    kicker: 'ACEITE Y OTRAS LOCURAS · NAVASUR',
    link: 'Ver aceite y otras locuras',
    share: 'Compartir locura',
    ingredients: 'Lo que necesitas',
    steps: 'Cómo hacerlo',
    back: '← Volver a aceite y otras locuras',
  },
};

export const RECOMMENDED_PRODUCTS: Record<ProductSlug, { name: string; image: string }> = {
  acero: { name: 'aCero Cosecha Temprana', image: 'Recursos_web/acero.webp' },
  limitada: { name: 'Navasur Edición Limitada', image: 'Recursos_web/limitada.webp' },
  familia: { name: 'Formatos familiares', image: 'Recursos_web/familia.webp' },
};

/**
 * Banco editorial de /recetas. La ensalada de pasta procede del Content Master;
 * el resto es contenido propio redactado a partir de recetas tradicionales y
 * queda pendiente de validación del cliente (ver docs/changes/2026-12-17-recipe-detail-pages.md).
 */
export const EDITORIAL_ENTRIES: EditorialEntry[] = [
  {
    slug: 'ensalada-pasta',
    title: 'Ensalada de pasta mediterránea',
    category: 'recetas',
    image: 'recipes/ensalada-pasta-mediterranea.png',
    subtitle: 'Fresca, sencilla y con todo el sabor de las cosas buenas.',
    meta: ['20 min', '4 personas', 'Fácil'],
    ingredients: ['300 g de pasta', '200 g de tomates cherry', '150 g de mozzarella', '80 g de aceitunas', 'Albahaca fresca', '4 cucharadas de AOVE Navasur', 'Sal y pimienta'],
    steps: [
      'Cuece la pasta y déjala enfriar.',
      'Corta los tomates y la mozzarella.',
      'Mezcla todos los ingredientes en un bol.',
      'Añade la albahaca y aliña generosamente con AOVE Navasur.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Añade un último hilo de aceite justo antes de servir.',
    product: 'limitada',
  },
  {
    slug: 'ensalada-tomate',
    title: 'Ensalada de tomate',
    category: 'recetas',
    image: 'recipes/ensalada-tomate.png',
    subtitle: 'Cuando el tomate es bueno, solo hace falta un buen aceite.',
    meta: ['10 min', '2 personas', 'Muy fácil'],
    ingredients: [
      '3 tomates maduros de temporada',
      '½ cebolleta tierna',
      '1 diente de ajo (opcional)',
      'Orégano seco o unas hojas de albahaca',
      '3 cucharadas de AOVE Navasur',
      '1 cucharadita de vinagre de Jerez',
      'Sal en escamas',
    ],
    steps: [
      'Saca los tomates de la nevera un rato antes: a temperatura ambiente tienen mucho más sabor.',
      'Córtalos en rodajas o en gajos generosos y colócalos en una fuente amplia.',
      'Corta la cebolleta en juliana fina y repártela por encima. Si quieres, añade el ajo muy picado.',
      'Sala con escamas y espolvorea el orégano o reparte la albahaca.',
      'Riega con el vinagre y termina con el AOVE Navasur. Deja reposar cinco minutos antes de servir.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Guarda un trozo de pan para el final: el jugo del tomate con el aceite es lo mejor del plato.',
    product: 'acero',
  },
  {
    slug: 'migas-tradicionales',
    title: 'Migas tradicionales',
    category: 'recetas',
    image: 'recipes/migas-tradicionales.png',
    subtitle: 'Pan del día anterior, paciencia y un buen chorro de aceite.',
    meta: ['45 min + reposo', '4 personas', 'Media'],
    ingredients: [
      '500 g de pan de pueblo del día anterior',
      '6 dientes de ajo',
      '150 g de chorizo',
      '150 g de panceta',
      '1 pimiento verde',
      '100 ml de AOVE Navasur',
      '100 ml de agua',
      'Sal y pimentón dulce',
    ],
    steps: [
      'La víspera, corta el pan en dados pequeños o lascas finas. Humedécelo con el agua ligeramente salada, cúbrelo con un paño y déjalo reposar unas horas.',
      'Calienta el AOVE Navasur en una sartén grande y dora los ajos enteros con su piel. Resérvalos.',
      'En el mismo aceite, fríe la panceta, el chorizo y el pimiento en trozos. Retíralos y resérvalos.',
      'Añade el pan al aceite y remueve sin parar, a fuego medio, durante 20 o 25 minutos, hasta que quede suelto y dorado.',
      'Vuelve a incorporar los ajos, las carnes y el pimiento, espolvorea un poco de pimentón y sirve bien caliente.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'No tengas prisa al remover: el pan tiene que ir absorbiendo el aceite poco a poco para quedar suelto y crujiente.',
    product: 'familia',
  },
  {
    slug: 'salmorejo',
    title: 'Salmorejo',
    category: 'recetas',
    image: 'recipes/salmorejo.png',
    subtitle: 'Tomate, pan y aceite. La crema fría más andaluza.',
    meta: ['15 min + frío', '4 personas', 'Fácil'],
    ingredients: [
      '1 kg de tomates pera muy maduros',
      '200 g de pan de miga compacta del día anterior',
      '1 diente de ajo pequeño',
      '150 ml de AOVE Navasur',
      'Sal',
      'Para servir: huevo duro y jamón en taquitos',
    ],
    steps: [
      'Lava los tomates, trocéalos y tritúralos bien. Pásalos por un colador para quitar pieles y pepitas.',
      'Añade el pan troceado al tomate y deja que se empape unos diez minutos.',
      'Incorpora el ajo y la sal y tritura de nuevo hasta que no quede ningún grumo.',
      'Con la batidora en marcha, añade el AOVE Navasur en un hilo fino para que la crema emulsione y quede espesa y brillante.',
      'Enfría en la nevera al menos una hora y sirve con huevo duro, jamón y un hilo más de aceite.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'El aceite no es solo un ingrediente: es lo que le da al salmorejo su textura. Con un AOVE intenso, el resultado cambia por completo.',
    product: 'acero',
  },
  {
    slug: 'hummus-casero',
    title: 'Hummus casero',
    category: 'recetas',
    image: 'recipes/hummus-casero.png',
    subtitle: 'Cremoso, suave y listo para mojar.',
    meta: ['15 min', '4 personas', 'Fácil'],
    ingredients: [
      '400 g de garbanzos cocidos',
      '2 cucharadas de tahini',
      'El zumo de ½ limón',
      '1 diente de ajo',
      '2 o 3 cucharadas de agua fría',
      '3 cucharadas de AOVE Navasur, y un poco más para servir',
      'Comino molido, pimentón y sal',
    ],
    steps: [
      'Escurre y enjuaga los garbanzos. Si tienes tiempo, quítales la piel: el hummus quedará mucho más fino.',
      'Tritura los garbanzos con el tahini, el zumo de limón, el ajo, una pizca de comino y sal.',
      'Añade el agua fría poco a poco y el AOVE Navasur mientras sigues triturando, hasta lograr una crema lisa.',
      'Prueba y ajusta de limón y sal.',
      'Sirve en un plato hondo, haz un surco con una cuchara y llénalo de AOVE Navasur. Termina con pimentón.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Ese charquito de aceite en el centro no es decoración: es la mejor parte. Acompáñalo con pan de pita o crudités.',
    product: 'limitada',
  },
  {
    slug: 'burrata-con-tomate',
    title: 'Burrata con tomate',
    category: 'recetas',
    image: 'recipes/burrata-con-tomate.png',
    subtitle: 'Un plato de cinco minutos que parece de restaurante.',
    meta: ['10 min', '2 personas', 'Muy fácil'],
    ingredients: [
      '1 burrata fresca (unos 200 g)',
      '250 g de tomates de colores o cherry',
      'Hojas de albahaca fresca',
      '3 cucharadas de AOVE Navasur',
      'Sal en escamas y pimienta negra',
      'Pan tostado para acompañar',
    ],
    steps: [
      'Saca la burrata de la nevera 20 minutos antes para que esté cremosa.',
      'Corta los tomates por la mitad o en rodajas y alíñalos con una pizca de sal y una cucharada de AOVE Navasur.',
      'Coloca la burrata en el centro del plato y reparte los tomates alrededor.',
      'Ábrela justo en la mesa, añade la albahaca, pimienta recién molida, escamas de sal y el resto del aceite.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Sirve el aceite al final, sobre la burrata ya abierta: se mezcla con la crema y crea una salsa irresistible.',
    product: 'limitada',
  },
  {
    slug: 'desayuno-perfecto',
    title: 'El desayuno perfecto',
    category: 'momentos',
    image: 'Recursos_web/desayuno.webp',
    subtitle: 'Pan tostado, tomate y aceite. Así empiezan los buenos días.',
    meta: ['5 min', 'Cada mañana'],
    intro: 'No hace falta más. Un buen pan recién tostado, tomate rallado y un chorro generoso de AOVE. El desayuno de siempre, el que sabe a casa y a calma antes de que empiece el día.',
    ingredients: [
      'Pan de pueblo o mollete',
      '1 tomate maduro',
      'AOVE Navasur',
      'Sal',
      'Opcional: jamón, aguacate o un poco de ajo',
    ],
    steps: [
      'Tuesta el pan hasta que esté crujiente por fuera y tierno por dentro.',
      'Ralla el tomate y sálalo ligeramente.',
      'Riega el pan con AOVE Navasur antes del tomate, para que lo absorba bien.',
      'Reparte el tomate, añade otro hilo de aceite y siéntate a disfrutarlo sin prisa.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Aceite primero, tomate después y aceite otra vez. Así cada bocado sabe a aceite de principio a fin.',
    product: 'familia',
  },
  {
    slug: 'placer-mojar-pan',
    title: 'El placer de mojar pan',
    category: 'momentos',
    image: 'recipes/placer-mojar-pan.png',
    subtitle: 'Porque la vida está para mojar pan.',
    meta: ['1 min', 'Siempre que quieras'],
    intro: 'Es el gesto más sencillo y quizá el más nuestro. Un plato pequeño, un buen AOVE y un trozo de pan. Sin receta, sin reglas, sin excusas. Solo el placer de probar un aceite tal y como es.',
    ingredients: [
      'Un buen pan de corteza crujiente',
      'AOVE Navasur',
      'Opcional: una pizca de sal en escamas',
    ],
    steps: [
      'Vierte el aceite en un plato pequeño y llano.',
      'Huélelo antes de probarlo: notarás el frutado de la aceituna.',
      'Moja el pan y disfrútalo despacio. Con aCero notarás el picor y el amargor en la garganta: es la señal de un aceite fresco.',
      'Si te animas, compara nuestros aceites uno al lado del otro y descubre tu favorito.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Prueba el aceite a temperatura ambiente y con pan neutro: así apreciarás todos sus matices.',
    product: 'acero',
  },
  {
    slug: 'aperitivo-improvisado',
    title: 'Un aperitivo improvisado',
    category: 'momentos',
    image: 'recipes/aperitivo-improvisado.png',
    subtitle: 'Lo que hay en la nevera, un buen aceite y buena compañía.',
    meta: ['10 min', 'Para compartir'],
    intro: 'Llegan visitas sin avisar o simplemente apetece algo rico antes de comer. No hace falta cocinar: con unos pocos básicos y un buen chorro de AOVE, cualquier tabla se convierte en un pequeño banquete.',
    ingredients: [
      'Queso curado en lascas',
      'Aceitunas',
      'Tomates cherry',
      'Pan tostado o picos',
      'Conservas: anchoas, mejillones o ventresca',
      'AOVE Navasur, orégano o romero',
    ],
    steps: [
      'Saca una tabla o una fuente grande y reparte lo que tengas a mano.',
      'Aliña las aceitunas y los cherry con AOVE Navasur y unas hierbas.',
      'Pon un platito de aceite con una pizca de sal para mojar pan.',
      'Termina regando el queso con un hilo de aceite. Y a compartir.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Un hilo de AOVE sobre el queso curado realza su sabor y lo hace todavía más irresistible.',
    product: 'limitada',
  },
  {
    slug: 'helado-vainilla-aove',
    title: 'Helado de vainilla y AOVE',
    category: 'locuras',
    image: 'recipes/helado-vainilla-aove.png',
    subtitle: 'Dulce, salado y sorprendentemente adictivo.',
    meta: ['2 min', '1 persona'],
    intro: 'Suena raro hasta que lo pruebas. El AOVE aporta un punto afrutado y ligeramente picante que contrasta con la vainilla, y la sal en escamas lo convierte en un postre de restaurante en dos minutos.',
    ingredients: [
      '2 bolas de helado de vainilla de calidad',
      '1 cucharada de AOVE Navasur',
      'Una pizca de sal en escamas',
      'Opcional: ralladura de limón o pimienta rosa',
    ],
    steps: [
      'Sirve el helado en un cuenco frío.',
      'Riega con el AOVE Navasur justo antes de comerlo.',
      'Termina con unas escamas de sal y, si te atreves, un poco de ralladura de limón.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Con un aceite intenso, el contraste es mayor. Empieza con poca cantidad y ve probando.',
    product: 'acero',
  },
  {
    slug: 'chocolate-negro-aove',
    title: 'Chocolate negro y AOVE',
    category: 'locuras',
    image: 'recipes/chocolate-negro-aove.png',
    subtitle: 'La merienda de siempre, con una vuelta de tuerca.',
    meta: ['5 min', '2 personas'],
    intro: 'Pan, chocolate y aceite: una combinación que muchas abuelas ya conocían. El amargor del cacao y el frutado del AOVE se entienden de maravilla, y la sal hace el resto.',
    ingredients: [
      '2 rebanadas de pan de pueblo',
      '50 g de chocolate negro (70 % o más)',
      '2 cucharadas de AOVE Navasur',
      'Sal en escamas',
    ],
    steps: [
      'Tuesta ligeramente el pan.',
      'Colócale encima unas onzas de chocolate y deja que el calor del pan las ablande. Si quieres, dale un toque de horno o microondas.',
      'Riega con el AOVE Navasur y termina con unas escamas de sal.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Cuanto más puro es el chocolate, mejor combina con el amargor y el picor del aceite.',
    product: 'limitada',
  },
  {
    slug: 'aove-sal-negra',
    title: 'AOVE y sal negra del Himalaya',
    category: 'locuras',
    image: 'recipes/aove-sal-negra.png',
    subtitle: 'Un contraste de color y sabor que no deja indiferente.',
    meta: ['2 min', 'Para picar'],
    intro: 'La sal negra del Himalaya, conocida como kala namak, tiene un sabor muy particular que recuerda al huevo cocido. Sobre un buen AOVE y un trozo de pan, crea un bocado tan sencillo como sorprendente.',
    ingredients: [
      'AOVE Navasur',
      'Sal negra del Himalaya (kala namak), en poca cantidad',
      'Pan tostado, tomate o aguacate',
    ],
    steps: [
      'Vierte el AOVE en un plato pequeño.',
      'Espolvorea solo una pizca de sal negra: su sabor es intenso.',
      'Moja el pan o úsalo para aliñar una tostada de tomate o de aguacate.',
    ],
    tipTitle: 'El toque Navasur.',
    tip: 'Prueba primero el aceite solo y después con la sal: verás cómo cambian los dos.',
    product: 'acero',
  },
];

export function getEditorialEntry(slug: string | null): EditorialEntry | undefined {
  return EDITORIAL_ENTRIES.find((entry) => entry.slug === slug);
}

export function editorialRoute(entry: EditorialEntry): string {
  return `/recetas/${entry.slug}`;
}
