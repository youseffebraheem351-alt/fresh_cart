import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { WishlistService } from '../../core/services/wishlist.service';
import { CartService } from '../../core/servies4/cart.service';
import { Iproduct } from '../../core/interface/iproduct';
import { TranslationService } from '../../core/i18n/translation.service';

/** Everything the shopper saved for later, with a way to move it into the cart. */
@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="mb-6">
        <span class="section-eyebrow">{{ i18n.t('wishlist.eyebrow') }}</span>
        <h1 class="section-title text-3xl mt-1">{{ i18n.t('wishlist.title') }}</h1>
      </div>

      @if (loading) {
        <div class="surface-card p-6 text-sm" style="color: var(--color-text-muted);">
          <i class="fa-solid fa-spinner fa-spin me-2"></i>{{ i18n.t('common.loading') }}
        </div>
      }

      @if (!loading && !items.length) {
        <div class="empty-state surface-card">
          <i class="fa-regular fa-heart"></i>
          <h2 class="section-title text-xl">{{ i18n.t('wishlist.emptyTitle') }}</h2>
          <p class="text-sm" style="color: var(--color-text-muted);">{{ i18n.t('wishlist.emptyBody') }}</p>
          <a routerLink="/product" class="btn-main mt-2 !px-6">{{ i18n.t('cart.startShopping') }}</a>
        </div>
      }

      @if (!loading && items.length) {
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          @for (item of items; track item._id) {
            <div class="product-card">
              <div class="product-card__media" [routerLink]="['/Prouductdetails', item._id]">
                <img [src]="item.imageCover" [alt]="item.title" loading="lazy">
              </div>
              <button type="button" class="product-card__wishlist" (click)="remove(item._id)" [attr.aria-label]="i18n.t('common.removeFromWishlist')">
                <i class="fa-solid fa-heart"></i>
              </button>
              <div class="product-card__body">
                <span class="product-card__eyebrow">{{ item.category ? i18n.categoryName(item.category._id, item.category.name) : i18n.t('details.productFallback') }}</span>
                <h3 class="product-card__title">{{ i18n.productName(item._id, item.title) }}</h3>
                <div class="product-card__footer">
                  <span class="product-card__price">{{ item.price }} {{ i18n.t('common.currency') }}</span>
                  <span class="product-card__rating"><i class="fa-solid fa-star"></i> {{ item.ratingsAverage }}</span>
                </div>
                <button class="btn-main product-card__cta" (click)="addToCart(item._id)">
                  {{ i18n.t('wishlist.moveToCart') }}
                </button>
              </div>
            </div>
          }
        </div>
      }
    </section>
  `
})
export class WishlistComponent implements OnInit {
  readonly i18n = inject(TranslationService);
  private wishlist = inject(WishlistService);
  private cart = inject(CartService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  items: Iproduct[] = [];
  loading = true;

  ngOnInit(): void {
    this.wishlist.items$.subscribe(items => (this.items = items));
    this.wishlist.load().subscribe({
      next: () => { this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  remove(productId: string): void {
    this.wishlist.remove(productId).subscribe({
      next: () => this.wishlist.load().subscribe()
    });
  }

  addToCart(productId: string): void {
    this.cart.addCarts(productId).subscribe({
      next: (res) => {
        this.cart.setCartCount(res.numOfCartItems);
        this.toastr.info(this.i18n.api(res.message), 'FreshCart', { timeOut: 2000, closeButton: true });
      }
    });
  }
}
