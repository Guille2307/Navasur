import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, ElementRef, HostListener, inject, Injector, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthStore } from './account/auth.store';
import { CartStore } from './cart.store';
import { fillText, UiTexts } from './ui-texts';
import { mediaUrl } from './media-url';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly cart = inject(CartStore);
  protected readonly auth = inject(AuthStore);
  protected readonly texts = inject(UiTexts).account;
  protected readonly mediaUrl = mediaUrl;
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  protected readonly menuOpen = signal(false);
  protected readonly showScrollTop = signal(false);
  protected readonly emptyCartOpen = signal(false);
  private readonly injector = inject(Injector);
  private readonly cartLink = viewChild<ElementRef<HTMLAnchorElement>>('cartLink');
  private readonly emptyCartPanel = viewChild<ElementRef<HTMLElement>>('emptyCartPanel');
  private readonly emptyCartContinue = viewChild<ElementRef<HTMLButtonElement>>('emptyCartContinue');
  private readonly currentUrl = signal(this.router.url);
  /** Al ingresar desde una página pública se vuelve a ella (salvo desde la propia pantalla de acceso). */
  protected readonly signInParams = computed(() => {
    // Sin fragmento: los enlaces de correo llevan ahí su token y no debe acabar en una URL.
    const url = this.currentUrl().split('#')[0];
    return url === '/' || /^\/(ingresar|verificar-email|restablecer-contrasena)/.test(url) ? {} : { volver: url };
  });
  protected readonly isCheckoutRoute = computed(() => /\/(envio|pago|confirmacion)(?:$|\?)/.test(this.currentUrl()));
  /** «Hola, Nombre» en la cabecera con sesión iniciada (solo el primer nombre). */
  protected readonly headerGreeting = computed(() => {
    const firstName = this.auth.user()?.name.trim().split(/\s+/)[0] ?? '';
    return firstName ? fillText(this.texts().header.greeting, { name: firstName }) : '';
  });
  private readonly scrollThreshold = 520;

  constructor() {
    afterNextRender(() => void this.auth.ensureLoaded());
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map((event) => event.urlAfterRedirects),
        startWith(this.router.url),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((url) => {
        this.currentUrl.set(url);
        this.menuOpen.set(false);
        this.emptyCartOpen.set(false);
      });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected openCart(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (this.cart.count() > 0) {
      void this.router.navigateByUrl('/cesta');
      return;
    }
    this.menuOpen.set(false);
    this.emptyCartOpen.set(true);
    afterNextRender(() => this.emptyCartContinue()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeEmptyCart(restoreFocus = true): void {
    if (!this.emptyCartOpen()) return;
    this.emptyCartOpen.set(false);
    if (restoreFocus) this.cartLink()?.nativeElement.focus();
  }

  protected continueShopping(): void {
    this.closeEmptyCart(false);
    void this.router.navigateByUrl('/catalogo');
  }

  @HostListener('document:keydown.escape')
  protected handleEscape(): void {
    this.closeEmptyCart();
  }

  protected handleEmptyCartKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;
    const panel = this.emptyCartPanel()?.nativeElement;
    if (!panel) return;
    const focusable = Array.from(panel.querySelectorAll<HTMLElement>('button, a[href]'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('window:scroll')
  protected handleWindowScroll(): void {
    const scrollPosition = this.document.defaultView?.scrollY ?? this.document.documentElement.scrollTop ?? 0;
    this.showScrollTop.set(scrollPosition > this.scrollThreshold);
  }

  protected scrollToTop(): void {
    this.document.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
