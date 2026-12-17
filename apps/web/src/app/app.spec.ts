import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore } from './account/auth.store';
import { CartStore } from './cart.store';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the legal footer links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const footerLinks = Array.from(compiled.querySelectorAll('.footer-main-links a')).map((link) => link.textContent?.trim());
    expect(footerLinks).toEqual(['Política de privacidad', 'Términos y condiciones', 'Contacto']);
    expect(compiled.querySelector('.site-footer .logo')).toBeNull();
    expect(compiled.querySelector('.site-footer')?.textContent).not.toContain('Tu capricho cotidiano.');
    expect(compiled.textContent).not.toContain('Soy profesional');
    expect(compiled.textContent).not.toContain('Soy particular');
    expect(compiled.textContent).not.toContain('Prototipo de desarrollo');
    expect(compiled.querySelector('.scroll-top')).toBeNull();
  });

  it('should show and use the back-to-top button after passing the scroll threshold', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 600 });
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    const scrollTopButton = fixture.nativeElement.querySelector('.scroll-top') as HTMLButtonElement | null;
    expect(scrollTopButton).not.toBeNull();
    expect(scrollTopButton?.getAttribute('aria-label')).toBe('Volver arriba');

    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    scrollTopButton?.click();
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    scrollToSpy.mockRestore();

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  it('should keep icons only on the cart and back-to-top buttons', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const menuToggle = compiled.querySelector('.menu-toggle');
    expect(menuToggle?.querySelector('svg')).toBeNull();
    expect(menuToggle?.textContent?.trim()).toBe('Menú');
    expect(compiled.querySelector('.cart-link svg')).not.toBeNull();

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 600 });
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(compiled.querySelector('.scroll-top svg')).not.toBeNull();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });
  it('should open the empty-cart dialog instead of the basket when the cart is empty', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    (compiled.querySelector('.cart-link') as HTMLAnchorElement).click();
    fixture.detectChanges();
    expect(navigateSpy).not.toHaveBeenCalled();
    const dialog = compiled.querySelector('.empty-cart-dialog');
    expect(dialog?.getAttribute('role')).toBe('dialog');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.textContent).toContain('Aún no tienes ningún producto seleccionado.');
    const continueButton = dialog?.querySelector('.button') as HTMLButtonElement;
    expect(continueButton.textContent?.trim()).toBe('Seguir comprando');
    expect(continueButton.querySelector('svg')).toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(compiled.querySelector('.empty-cart-dialog')).toBeNull();

    (compiled.querySelector('.cart-link') as HTMLAnchorElement).click();
    fixture.detectChanges();
    (compiled.querySelector('.empty-cart-dialog .button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.empty-cart-dialog')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/catalogo');
    navigateSpy.mockRestore();
  });

  it('should not open the empty-cart dialog when the cart has products', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(CartStore).add('acero-picual', 'caja-6', 1);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    (compiled.querySelector('.cart-link') as HTMLAnchorElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.empty-cart-dialog')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/cesta');
    navigateSpy.mockRestore();
  });

  it('should greet the signed-in user above «Mi cuenta» and not greet anonymous visitors', async () => {
    const fixture = TestBed.createComponent(App);
    const auth = TestBed.inject(AuthStore);
    vi.spyOn(auth, 'ensureLoaded').mockResolvedValue(null);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.account-greeting')).toBeNull();
    expect(compiled.querySelector('.account-link')?.textContent?.trim()).toBe('Ingresar');

    auth.setUser({ id: 'u1', email: 'g@example.com', name: 'Guillermo Piñate', phone: '', role: 'user', emailVerified: true });
    fixture.detectChanges();
    const link = compiled.querySelector('.account-link') as HTMLAnchorElement;
    expect(link.querySelector('.account-greeting')?.textContent?.trim()).toBe('Hola, Guillermo');
    expect(link.querySelector('.account-label')?.textContent?.trim()).toBe('Mi cuenta');
    expect(link.getAttribute('href')).toBe('/cuenta');

    (compiled.querySelector('.menu-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.mobile-menu-greeting')?.textContent?.trim()).toBe('Hola, Guillermo');
  });
});
