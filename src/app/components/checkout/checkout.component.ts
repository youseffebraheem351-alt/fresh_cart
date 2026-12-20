import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { PaymentService } from '../../core/servies5/payment.service';
import { CartService } from '../../core/servies4/cart.service';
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
  imports: [ReactiveFormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);


  constructor(
    private _ActivatedRoute: ActivatedRoute,
    private _PaymentService: PaymentService,
    private _CartService: CartService
  ) {}

  cartID!: string | null;
  cartData: Icart | null = null;
  cartSub!: Subscription;

  /** Real product names sourced from the actual cart API response — never hardcoded. */
  selectedProductNames: string[] = [];
  cartLoading = true;
  cartLoadError = false;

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
          (item: any) => item.product?.title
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
  }

  ngOnDestroy(): void {
    this.cartSub?.unsubscribe();
  }

  payorder(): void {
    if (this.shipingaddress.invalid) {
      this.shipingaddress.markAllAsTouched();
      return;
    }

    this._PaymentService.Checkoutsession(
      this.cartID,
      this.shipingaddress.value
    ).subscribe({
      next: (res) => {
        window.open(res.session.url, '_self');
      }
    });
  }
}
