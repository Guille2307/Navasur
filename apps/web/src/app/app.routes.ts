import { CanMatchFn, ResolveFn, Routes } from '@angular/router';
import { getEditorialEntry } from './recipes.data';
import { requireSignedIn } from './account/auth.store';

/** Solo casan con /recetas/:slug las fichas que existen; el resto cae en la redirección final. */
const editorialEntryExists: CanMatchFn = (_route, segments) => Boolean(getEditorialEntry(segments[1]?.path ?? null));
const editorialEntryTitle: ResolveFn<string> = (route) => `${getEditorialEntry(route.paramMap.get('slug'))?.title ?? 'Recetas y momentos'} | Navasur`;

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home.page').then((m) => m.HomePage),
    title: 'Navasur | Tu capricho cotidiano',
  },
  {
    path: 'catalogo',
    loadComponent: () => import('./pages/catalog.page').then((m) => m.CatalogPage),
    title: 'Nuestros aceites | Navasur',
  },
  {
    path: 'producto/:slug',
    loadComponent: () => import('./pages/product.page').then((m) => m.ProductPage),
  },
  { path: 'acero', redirectTo: 'producto/acero', pathMatch: 'full' },
  { path: 'limitada', redirectTo: 'producto/limitada', pathMatch: 'full' },
  { path: 'familia', redirectTo: 'producto/familia', pathMatch: 'full' },
  {
    path: 'origen',
    loadComponent: () => import('./pages/origin.page').then((m) => m.OriginPage),
    title: 'Nuestro origen | Navasur',
  },
  {
    path: 'nicoliva',
    loadComponent: () => import('./pages/nicoliva.page').then((m) => m.NicolivaPage),
    title: 'Universo Nicoliva | Navasur',
  },
  {
    path: 'recetas',
    loadComponent: () => import('./pages/recipes.page').then((m) => m.RecipesPage),
    title: 'Recetas y momentos | Navasur',
  },
  {
    path: 'recetas/:slug',
    canMatch: [editorialEntryExists],
    loadComponent: () => import('./pages/recipe-detail.page').then((m) => m.RecipeDetailPage),
    title: editorialEntryTitle,
  },
  {
    path: 'contacto',
    loadComponent: () => import('./pages/contact.page').then((m) => m.ContactPage),
    title: 'Contacto | Navasur',
  },
  {
    path: 'profesional',
    loadComponent: () => import('./pages/professional.page').then((m) => m.ProfessionalPage),
    title: 'Soy profesional | Navasur',
  },
  {
    path: 'privacidad',
    loadComponent: () => import('./pages/privacy.page').then((m) => m.PrivacyPage),
    title: 'Política de privacidad | Navasur',
  },
  {
    path: 'terminos',
    loadComponent: () => import('./pages/terms.page').then((m) => m.TermsPage),
    title: 'Términos y condiciones | Navasur',
  },
  {
    path: 'cesta',
    loadComponent: () => import('./pages/basket.page').then((m) => m.BasketPage),
    title: 'Tu cesta | Navasur',
  },
  {
    path: 'ingresar',
    loadComponent: () => import('./pages/sign-in.page').then((m) => m.SignInPage),
    title: 'Ingresar | Navasur',
  },
  {
    path: 'verificar-email',
    loadComponent: () => import('./pages/verify-email.page').then((m) => m.VerifyEmailPage),
    title: 'Confirmar correo | Navasur',
  },
  {
    path: 'restablecer-contrasena',
    loadComponent: () => import('./pages/reset-password.page').then((m) => m.ResetPasswordPage),
    title: 'Nueva contraseña | Navasur',
  },
  {
    path: 'cuenta',
    canActivate: [requireSignedIn],
    loadComponent: () => import('./pages/account.page').then((m) => m.AccountPage),
    title: 'Mi cuenta | Navasur',
  },
  {
    path: 'envio',
    canActivate: [requireSignedIn],
    loadComponent: () => import('./pages/checkout.page').then((m) => m.CheckoutPage),
    title: 'Datos y envío | Navasur',
  },
  {
    path: 'pago',
    canActivate: [requireSignedIn],
    loadComponent: () => import('./pages/checkout.page').then((m) => m.CheckoutPage),
    title: 'Pago y resumen | Navasur',
  },
  {
    path: 'confirmacion',
    canActivate: [requireSignedIn],
    loadComponent: () => import('./pages/checkout.page').then((m) => m.CheckoutPage),
    title: 'Confirmación | Navasur',
  },
  {
    path: 'pago-cancelado',
    canActivate: [requireSignedIn],
    loadComponent: () => import('./pages/checkout.page').then((m) => m.CheckoutPage),
    title: 'Pago cancelado | Navasur',
  },
  { path: '**', redirectTo: '' },
];
