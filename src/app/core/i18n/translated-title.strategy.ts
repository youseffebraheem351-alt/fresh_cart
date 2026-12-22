import { Injectable, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslationService } from './translation.service';
import { TranslationKey } from './translations';

/** Route titles are set in English in app.routes.ts; this maps them to keys. */
const ROUTE_TITLE_KEYS: Record<string, TranslationKey> = {
  home: 'title.home',
  product: 'title.products',
  categories: 'title.categories',
  category: 'title.categories',
  brand: 'title.brands',
  details: 'title.productDetails',
  cart: 'title.cart',
  'check-out': 'title.checkout',
  profile: 'title.profile',
  'my orders': 'title.myOrders',
  'order details': 'title.orderDetails',
  login: 'title.login',
  register: 'title.register',
  admin: 'title.admin',
  wishlist: 'title.wishlist',
  'forgot password': 'title.forgot',
  'error 404': 'title.notFound',
};

/** Keeps the browser tab title in the language the visitor is reading. */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly i18n = inject(TranslationService);
  private readonly titleService = inject(Title);

  private currentKey: TranslationKey | null = null;
  private fallback = '';

  constructor() {
    super();
    effect(() => {
      // Re-applied whenever the language changes.
      this.i18n.lang();
      this.apply();
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const routeTitle = this.buildTitle(snapshot) ?? '';
    this.currentKey = ROUTE_TITLE_KEYS[routeTitle.trim().toLowerCase()] ?? null;
    this.fallback = routeTitle;
    this.apply();
  }

  private apply(): void {
    if (this.currentKey) {
      this.titleService.setTitle(`${this.i18n.t(this.currentKey)} · FreshCart`);
    } else if (this.fallback) {
      this.titleService.setTitle(this.fallback);
    }
  }
}
