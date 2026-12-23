import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CartService } from '../../core/servies4/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { Address, AddressesService } from '../../core/services/addresses.service';
import { Icart } from '../../core/interface/icart';

import { TranslationService } from '../../core/i18n/translation.service';
/**
 * Normalizes a product name for comparison: trims outer whitespace,
 * collapses repeated internal whitespace, and lower-cases it.
 * This intentionally stays a *safe* normalization — it does not strip
 * meaningful characters, so it can't accidentally accept a wrong product.
 */
function normalizeProductName(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Validates that the entered product name matches one of the real,
 * currently-selected cart products (by normalized title).
 * Empty input is left to Validators.required — this validator only ever
 * reports a mismatch, never "required".
 */
function matchProductNameValidator(getExpectedNames: () => string[]) {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;

    const normalizedInput = normalizeProductName(value);
    const expectedNames = getExpectedNames();

    // If we haven't loaded the real cart data yet, don't fail the user
    // with a false "mismatch" — just wait for real data.
    if (!expectedNames.length) return null;

    const isMatch = expectedNames.some(
      (name) => normalizeProductName(name) === normalizedInput
    );

    return isMatch ? null : { nameMismatch: true };
  };
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);

  constructor(
    private _ActivatedRoute: ActivatedRoute,
    private _OrdersService: OrdersService,
    private _AddressesService: AddressesService,
    private _CartService: CartService,
    private _Router: Router,
    private toastr: ToastrService
  ) {}

  cartID!: string | null;
  cartData: Icart | null = null;
  cartSub!: Subscription;

  /** Real product names sourced from the actual cart API response — never hardcoded. */
  selectedProductNames: string[] = [];
  cartLoading = true;
  cartLoadError = false;

  addresses: Address[] = [];
  selectedAddressId: string | null = null;
  addressesLoading = true;

  paymentMethod: 'cash' | 'card' = 'card';
  placing = false;

  shipingaddress: FormGroup = new FormGroup({
    details: new FormControl(null, [Validators.required]),

    phone: new FormControl(null, [
      Validators.required,
      Validators.pattern(/^01[0,1,2,5][0-9]{8}$/)
    ]),

    city: new FormControl(null, [
      Validators.required,
      Validators.pattern('^[a-zA-Z\u0600-\u06FF ]+$')
    ]),

    productName: new FormControl(null, [
      Validators.required,
      matchProductNameValidator(() => this.selectedProductNames)
    ])
  });

  ngOnInit(): void {
    this.cartID = this._ActivatedRoute.snapshot.paramMap.get('cart_id');

    // The Product Name field must be validated against the *real* selected
    // product(s), so we load the actual cart from the API — the same
    // source of truth used by the Cart page — instead of trusting route
    // params (which never carried this data) or any stale/hardcoded list.
    this.cartSub = this._CartService.getUserCarts().subscribe({
      next: (res) => {
        this.cartData = res.data;
        this.selectedProductNames = (res.data?.products ?? []).map(
          (item: any) => this.i18n.productName(item.product?._id, item.product?.title ?? '')
        ).filter(Boolean);

        const firstProductName = this.selectedProductNames[0] ?? '';
        if (firstProductName && !this.shipingaddress.get('productName')?.value) {
          this.shipingaddress.get('productName')?.setValue(firstProductName);
        }

        this.cartLoading = false;

        // Re-run validation now that the real product names are known,
        // in case the user already typed something.
        this.shipingaddress.get('productName')?.updateValueAndValidity();
      },
      error: () => {
        this.cartLoading = false;
        this.cartLoadError = true;
      }
    });

    this.loadAddresses();
  }

  ngOnDestroy(): void {
    this.cartSub?.unsubscribe();
  }

  /** Saved addresses fill the form in one click instead of retyping them. */
  loadAddresses(): void {
    this.addressesLoading = true;
    this._AddressesService.list().subscribe({
      next: (res) => {
        this.addresses = res?.data ?? [];
        this.addressesLoading = false;
        if (this.addresses.length) {
          this.useAddress(this.addresses[0]._id);
        }
      },
      error: () => {
        this.addresses = [];
        this.addressesLoading = false;
      }
    });
  }

  /** Reads the chosen address from the API so the form always gets the saved copy. */
  useAddress(id: string): void {
    this.selectedAddressId = id;
    this._AddressesService.get(id).subscribe({
      next: (res) => {
        const address: Address | undefined = res?.data;
        if (!address) return;
        this.shipingaddress.patchValue({
          details: address.details,
          phone: address.phone,
          city: address.city
        });
      }
    });
  }

  setPaymentMethod(method: 'cash' | 'card'): void {
    this.paymentMethod = method;
  }

  private shippingAddress() {
    const { details, phone, city } = this.shipingaddress.value;
    return { details, phone, city };
  }

  payorder(): void {
    if (this.shipingaddress.invalid) {
      this.shipingaddress.markAllAsTouched();
      return;
    }
    if (!this.cartID) return;
    if (!this.cartData?.products?.length) {
      this.toastr.warning(this.i18n.t('cart.emptyTitle'), 'FreshCart');
      return;
    }

    this.placing = true;
    const shippingAddress = this.shippingAddress();

    if (this.paymentMethod === 'cash') {
      this._OrdersService.createCashOrder(this.cartID, shippingAddress).subscribe({
        next: () => {
          this.placing = false;
          this._CartService.setCartCount(0);
          this.toastr.success(this.i18n.t('payment.cashOrderPlaced'), 'FreshCart');
          this._Router.navigate(['/my-orders']);
        },
        error: () => { this.placing = false; }
      });
      return;
    }

    this._OrdersService.checkoutSession(this.cartID, shippingAddress).subscribe({
      next: (res) => {
        this.placing = false;
        const url = res?.session?.url;
        if (url) {
          window.location.href = url;
        }
      },
      error: () => { this.placing = false; }
    });
  }
}
