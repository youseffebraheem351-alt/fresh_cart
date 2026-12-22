import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AccountService } from '../../core/services/account.service';
import { TranslationService } from '../../core/i18n/translation.service';

type Step = 'email' | 'code' | 'password' | 'done';

/**
 * Password recovery in the three steps the API expects:
 * ask for a code, confirm the code, then set the new password.
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-form surface-card w-full mx-auto p-5 sm:p-6">
      <h1 class="section-title text-2xl mb-1">{{ i18n.t('forgot.title') }}</h1>
      <p class="text-sm mb-4" style="color: var(--color-text-muted);">{{ i18n.t('forgot.subtitle') }}</p>

      @if (step === 'email') {
        <form [formGroup]="emailForm" (ngSubmit)="sendCode()" class="space-y-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="fp-email" style="color: var(--color-text);">{{ i18n.t('auth.email') }}</label>
            <input id="fp-email" type="email" formControlName="email" class="form-control w-full p-2.5 text-sm" placeholder="you@example.com" />
            @if (emailForm.get('email')?.touched && emailForm.get('email')?.invalid) {
              <p class="text-xs mt-1.5" style="color: var(--color-error);">{{ i18n.t('auth.emailInvalid') }}</p>
            }
          </div>
          <button type="submit" class="btn-main w-full !py-2.5" [disabled]="busy">
            @if (busy) { <i class="fa-solid fa-spinner fa-spin me-1"></i> }
            {{ i18n.t('forgot.sendCode') }}
          </button>
        </form>
      }

      @if (step === 'code') {
        <form [formGroup]="codeForm" (ngSubmit)="verifyCode()" class="space-y-4">
          <p class="text-sm" style="color: var(--color-text-muted);">{{ i18n.t('forgot.codeSent', { email: email }) }}</p>
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="fp-code" style="color: var(--color-text);">{{ i18n.t('forgot.code') }}</label>
            <input id="fp-code" type="text" inputmode="numeric" formControlName="resetCode" class="form-control w-full p-2.5 text-sm" placeholder="123456" />
            @if (codeForm.get('resetCode')?.touched && codeForm.get('resetCode')?.invalid) {
              <p class="text-xs mt-1.5" style="color: var(--color-error);">{{ i18n.t('forgot.codeRequired') }}</p>
            }
          </div>
          <button type="submit" class="btn-main w-full !py-2.5" [disabled]="busy">
            @if (busy) { <i class="fa-solid fa-spinner fa-spin me-1"></i> }
            {{ i18n.t('forgot.verify') }}
          </button>
        </form>
      }

      @if (step === 'password') {
        <form [formGroup]="passwordForm" (ngSubmit)="resetPassword()" class="space-y-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="fp-password" style="color: var(--color-text);">{{ i18n.t('account.newPassword') }}</label>
            <input id="fp-password" type="password" formControlName="password" class="form-control w-full p-2.5 text-sm" />
            @if (passwordForm.get('password')?.touched && passwordForm.get('password')?.invalid) {
              <p class="text-xs mt-1.5" style="color: var(--color-error);">{{ i18n.t('auth.passwordMin') }}</p>
            }
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="fp-confirm" style="color: var(--color-text);">{{ i18n.t('auth.confirmPassword') }}</label>
            <input id="fp-confirm" type="password" formControlName="rePassword" class="form-control w-full p-2.5 text-sm" />
          </div>
          <button type="submit" class="btn-main w-full !py-2.5" [disabled]="busy">
            @if (busy) { <i class="fa-solid fa-spinner fa-spin me-1"></i> }
            {{ i18n.t('forgot.reset') }}
          </button>
        </form>
      }

      @if (step === 'done') {
        <div class="empty-state">
          <i class="fa-solid fa-circle-check" style="color: var(--color-primary);"></i>
          <p class="text-sm" style="color: var(--color-text-muted);">{{ i18n.t('forgot.done') }}</p>
          <a routerLink="/login" class="btn-main mt-2 !px-6">{{ i18n.t('forgot.backToLogin') }}</a>
        </div>
      }

      @if (step !== 'done') {
        <p class="text-center text-sm mt-4" style="color: var(--color-text-muted);">
          <a routerLink="/login" class="font-semibold" style="color: var(--color-primary);">{{ i18n.t('forgot.backToLogin') }}</a>
        </p>
      }
    </section>
  `
})
export class ForgotPasswordComponent {
  readonly i18n = inject(TranslationService);
  private accountApi = inject(AccountService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  step: Step = 'email';
  busy = false;
  email = '';

  readonly emailForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  readonly codeForm = new FormGroup({
    resetCode: new FormControl('', [Validators.required, Validators.minLength(4)])
  });

  readonly passwordForm = new FormGroup({
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    rePassword: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  sendCode(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    this.busy = true;
    this.email = this.emailForm.value.email!;
    this.accountApi.forgotPassword(this.email).subscribe({
      next: (res) => {
        this.busy = false;
        this.step = 'code';
        this.toastr.success(this.i18n.api(res?.message) || this.i18n.t('forgot.codeSentTitle'), 'FreshCart');
      },
      error: () => { this.busy = false; }
    });
  }

  verifyCode(): void {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }
    this.busy = true;
    this.accountApi.verifyResetCode(this.codeForm.value.resetCode!).subscribe({
      next: () => {
        this.busy = false;
        this.step = 'password';
      },
      error: () => { this.busy = false; }
    });
  }

  resetPassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const value = this.passwordForm.getRawValue();
    if (value.password !== value.rePassword) {
      this.toastr.warning(this.i18n.t('auth.confirmMismatch'), 'FreshCart');
      return;
    }
    this.busy = true;
    this.accountApi.resetPassword(this.email, value.password!).subscribe({
      next: () => {
        this.busy = false;
        this.step = 'done';
      },
      error: () => { this.busy = false; }
    });
  }
}
