import { Component, Input, inject } from '@angular/core';
import { TranslationService } from './translation.service';

/**
 * Language switch shown in both navbars: a two-option pill on desktop and a
 * single compact toggle where space is tight.
 */
@Component({
  selector: 'app-lang-switch',
  standalone: true,
  template: `
    @if (compact) {
      <button
        type="button"
        class="lang-toggle"
        (click)="i18n.toggle()"
        [attr.aria-label]="i18n.t('lang.switchTo')"
        [title]="i18n.t('lang.switchTo')">
        {{ i18n.isArabic() ? 'EN' : 'عربي' }}
      </button>
    } @else {
      <div class="lang-switch" role="group" [attr.aria-label]="i18n.t('lang.label')">
        <button
          type="button"
          [class.is-active]="!i18n.isArabic()"
          [attr.aria-pressed]="!i18n.isArabic()"
          (click)="i18n.setLang('en')">
          EN
        </button>
        <button
          type="button"
          [class.is-active]="i18n.isArabic()"
          [attr.aria-pressed]="i18n.isArabic()"
          (click)="i18n.setLang('ar')">
          عربي
        </button>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      .lang-switch {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 2px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-pill);
        background: var(--color-surface-alt);
      }

      .lang-switch button,
      .lang-toggle {
        border: 0;
        background: transparent;
        color: var(--color-text-muted);
        font-family: inherit;
        font-size: 0.72rem;
        font-weight: 600;
        line-height: 1;
        padding: 0.4rem 0.62rem;
        border-radius: var(--radius-pill);
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease;
        white-space: nowrap;
      }

      .lang-toggle {
        border: 1px solid var(--color-border);
        background: var(--color-surface-alt);
        padding: 0.45rem 0.6rem;
      }

      .lang-switch button:hover,
      .lang-toggle:hover {
        color: var(--color-primary);
      }

      .lang-switch button.is-active {
        background: var(--color-primary);
        color: var(--on-primary);
      }
    `,
  ],
})
export class LangSwitchComponent {
  readonly i18n = inject(TranslationService);

  @Input() compact = false;
}
