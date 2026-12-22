import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CartService } from '../../core/servies4/cart.service';
import { Subscription } from 'rxjs';
import { Icart } from '../../core/interface/icart';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { WishlistService } from '../../core/services/wishlist.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, FormsModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);

  constructor(
    private _CartService: CartService,
    public wishlist: WishlistService,
    private toastr: ToastrService
  ) {}

  cartData: Icart | null = null;
  cartsub!: Subscription;
  cartLoading = true;

  couponName = '';
  couponBusy = false;
  couponApplied = false;

  ngOnInit(): void {
    this.wishlist.load().subscribe();
    this.loadCart();
  }

  loadCart(): void {
    this.cartLoading = true;
    this.cartsub = this._CartService.getUserCarts().subscribe({
      next: (res) => {
        this.cartData = res.data;
        this.cartLoading = false;
      },
      error: () => {
        this.cartData = null;
        this.cartLoading = false;
      }
    });
  }

  get discount(): number {
    const data: any = this.cartData;
    if (!data) return 0;
    const after = data.totalPriceAfterDiscount ?? data.totalAfterDiscount;
    if (after == null) return 0;
    return Math.max(0, Number(data.totalCartPrice ?? 0) - Number(after));
  }

  get payable(): number {
    const data: any = this.cartData;
    if (!data) return 0;
    return Number(data.totalPriceAfterDiscount ?? data.totalAfterDiscount ?? data.totalCartPrice ?? 0);
  }

  applyCoupon(): void {
    const name = this.couponName.trim();
    if (!name) {
      this.toastr.warning(this.i18n.t('cart.couponRequired'), 'FreshCart');
      return;
    }
    this.couponBusy = true;
    this._CartService.applyCoupon(name).subscribe({
      next: (res) => {
        this.couponBusy = false;
        this.couponApplied = true;
        this.cartData = res?.data ?? this.cartData;
        this.toastr.success(this.i18n.api(res?.message) || this.i18n.t('cart.couponApplied'), 'FreshCart');
      },
      error: (err) => {
        this.couponBusy = false;
        this.couponApplied = false;
        const message = this.i18n.api(err?.error?.message) || this.i18n.t('cart.couponFailed');
        this.toastr.error(message, 'FreshCart');
      }
    });
  }

  clearCart(): void {
    this._CartService.clearCarts().subscribe({
      next: () => {
        this.cartData = null;
        this.couponApplied = false;
        this.couponName = '';
        this.toastr.success(this.i18n.t('cart.cleared'), 'FreshCart');
      }
    });
  }

  toggleWishlist(productId: string): void {
    const request = this.wishlist.has(productId) ? this.wishlist.remove(productId) : this.wishlist.add(productId);
    request.subscribe();
  }

  ngOnDestroy(): void {
    this.cartsub?.unsubscribe();
  }

  removeitem(productId: string): void {
    this._CartService.deleteItem(productId).subscribe({
      next: (res) => {
        this._CartService.cartcount.next(res.numOfCartItems);
        this.cartData = res.data;
      }
    });
  }

  updatequant(productId: string, count: number): void {
    if (count > 0) {
      this._CartService.updateCarts(productId, count).subscribe({
        next: (res) => {
          this.cartData = res.data;
        }
      });
    }
  }
}
