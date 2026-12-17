import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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
});
