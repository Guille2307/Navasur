import { DOCUMENT } from '@angular/common';
import { Component, computed, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { CartStore } from './cart.store';
import { mediaUrl } from './media-url';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly cart = inject(CartStore);
  protected readonly mediaUrl = mediaUrl;
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  protected readonly menuOpen = signal(false);
  protected readonly showScrollTop = signal(false);
  private readonly currentUrl = signal(this.router.url);
  protected readonly isCheckoutRoute = computed(() => /\/(envio|pago|confirmacion)(?:$|\?)/.test(this.currentUrl()));
  private readonly scrollThreshold = 520;

  constructor() {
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
      });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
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
