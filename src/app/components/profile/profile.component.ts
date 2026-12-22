import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../core/services/auth.service';
import { AccountService } from '../../core/services/account.service';
import { Address, AddressesService } from '../../core/services/addresses.service';
import { OrdersService } from '../../core/services/orders.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  user: any = null;
  lastOrder: any = null;
  loading = true;

  addresses: Address[] = [];
  addressesLoading = true;
  viewingAddress: Address | null = null;

  profileBusy = false;
  passwordBusy = false;
  addressBusy = false;

  readonly profileForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(15)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^01[0,1,2,5][0-9]{8}$/)])
  });

  readonly passwordForm = new FormGroup({
    currentPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    rePassword: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  readonly addressForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    details: new FormControl('', [Validators.required]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^01[0,1,2,5][0-9]{8}$/)]),
    city: new FormControl('', [Validators.required, Validators.pattern('^[a-zA-Z\u0600-\u06FF ]+$')])
  });

  constructor(
    public auth: AuthService,
    private accountApi: AccountService,
    private addressesApi: AddressesService,
    private ordersApi: OrdersService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.auth.saveduser();
    this.user = this.auth.decodeduser ?? null;

    this.profileForm.patchValue({
      name: this.user?.name ?? '',
      email: this.user?.email ?? '',
      phone: this.user?.phone ?? ''
    });

    this.loadLastOrder();
    this.loadAddresses();
  }

  private get userId(): string | null {
    return this.auth.userId;
  }

  loadLastOrder(): void {
    const id = this.userId;
    if (!id) {
      this.loading = false;
      return;
    }
    this.ordersApi.getUserOrders(id).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        this.lastOrder = list[0] ?? null;
        this.loading = false;
      },
      error: () => {
        this.lastOrder = null;
        this.loading = false;
      }
    });
  }

  loadAddresses(): void {
    this.addressesLoading = true;
    this.addressesApi.list().subscribe({
      next: (res) => {
        this.addresses = res?.data ?? [];
        this.addressesLoading = false;
      },
      error: () => {
        this.addresses = [];
        this.addressesLoading = false;
      }
    });
  }

  /** Reads one address from the API and shows it on its own. */
  viewAddress(id: string): void {
    this.addressesApi.get(id).subscribe({
      next: (res) => { this.viewingAddress = res?.data ?? null; }
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    const value = this.profileForm.getRawValue();
    const body: any = { name: value.name, phone: value.phone };
    // The API refuses an update that repeats the current e-mail, so it is only
    // sent when it actually changed.
    if ((value.email ?? '').toLowerCase() !== (this.user?.email ?? '').toLowerCase()) {
      body.email = value.email;
    }

    this.profileBusy = true;
    this.accountApi.updateMe(body).subscribe({
      next: (res) => {
        this.profileBusy = false;
        const updated = res?.data?.user ?? res?.data ?? {};
        this.auth.updateStoredUser({
          name: updated.name ?? value.name ?? undefined,
          email: updated.email ?? value.email ?? undefined,
          phone: updated.phone ?? value.phone ?? undefined
        });
        this.user = this.auth.decodeduser;
        this.toastr.success(this.i18n.t('account.saved'), 'FreshCart');
      },
      error: () => { this.profileBusy = false; }
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const value = this.passwordForm.getRawValue();
    if (value.password !== value.rePassword) {
      this.toastr.warning(this.i18n.t('auth.confirmMismatch'), 'FreshCart');
      return;
    }

    this.passwordBusy = true;
    this.accountApi.changeMyPassword({
      currentPassword: value.currentPassword!,
      password: value.password!,
      rePassword: value.rePassword!
    }).subscribe({
      next: (res) => {
        this.passwordBusy = false;
        this.passwordForm.reset();
        this.toastr.success(this.i18n.api(res?.message) || this.i18n.t('account.passwordChanged'), 'FreshCart');
      },
      error: () => { this.passwordBusy = false; }
    });
  }

  addAddress(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.addressBusy = true;
    this.addressesApi.add(this.addressForm.getRawValue() as any).subscribe({
      next: (res) => {
        this.addressBusy = false;
        this.addresses = res?.data ?? this.addresses;
        this.addressForm.reset();
        this.toastr.success(this.i18n.t('addresses.added'), 'FreshCart');
      },
      error: () => { this.addressBusy = false; }
    });
  }

  removeAddress(id: string): void {
    this.addressesApi.remove(id).subscribe({
      next: (res) => {
        this.addresses = res?.data ?? this.addresses.filter(address => address._id !== id);
        if (this.viewingAddress?._id === id) this.viewingAddress = null;
        this.toastr.success(this.i18n.t('addresses.removed'), 'FreshCart');
      }
    });
  }
}
