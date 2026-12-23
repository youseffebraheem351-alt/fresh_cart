import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { AR, EN, TranslationKey } from './translations';
import { CATEGORY_AR, PRODUCT_AR, SUBCATEGORY_AR } from './catalogue.ar';

export type Lang = 'en' | 'ar';

const STORAGE_KEY = 'freshcart-lang';

/**
 * The interface language. The choice is remembered in localStorage, and the
 * document direction follows it (Arabic is right-to-left).
 *
 * The prerendered HTML is always English, so a stored choice is applied after
 * hydration: switching the signal earlier would mismatch the server markup.
 */
@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<Lang>('en');
  readonly isArabic = computed(() => this.lang() === 'ar');
  readonly dir = computed(() => (this.isArabic() ? 'rtl' : 'ltr'));
  /** Locale used to format dates, so they read naturally in each language. */
  readonly dateLocale = computed(() => (this.isArabic() ? 'ar-EG' : 'en-US'));

  private readonly storedLang = this.readStoredLang();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => {
        if (this.storedLang === 'ar') {
          this.lang.set('ar');
        }
      });
    }

    effect(() => {
      const lang = this.lang();
      const root = this.document?.documentElement;
      if (root) {
        root.setAttribute('lang', lang);
        root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      }
    });
  }

  /** Looks a key up in the current language and fills any {placeholders}. */
  t(key: TranslationKey, params?: Record<string, string | number>): string {
    const dictionary = this.isArabic() ? AR : EN;
    let value: string = dictionary[key] ?? EN[key] ?? key;
    if (params) {
      for (const name of Object.keys(params)) {
        value = value.replace(`{${name}}`, String(params[name]));
      }
    }
    return value;
  }

  /** The catalogue arrives in English only, so the Arabic view reads its labels from the dictionary. */
  productName(id: string, fallback: string): string {
    if (!this.isArabic()) return fallback;
    return PRODUCT_AR[id] ?? fallback;
  }

  /** Long spec blocks stay as the API wrote them until their Arabic wording is added. */
  productDescription(id: string, fallback: string): string {
    return fallback;
  }

  subcategoryName(id: string, fallback: string): string {
    if (!this.isArabic()) return fallback;
    return SUBCATEGORY_AR[id] ?? fallback;
  }

  categoryName(id: string, fallback: string): string {
    if (!this.isArabic()) return fallback;
    return CATEGORY_AR[id] ?? fallback;
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        /* storage unavailable */
      }
    }
  }

  toggle(): void {
    this.setLang(this.isArabic() ? 'en' : 'ar');
  }

  /**
   * Messages the API returns are English. The handful we know are shown in
   * Arabic; anything else is passed through unchanged rather than hidden.
   */
  api(message: string | null | undefined): string {
    const text = (message ?? '').trim();
    if (!text || !this.isArabic()) {
      return text;
    }
    return API_MESSAGES[text] ?? text;
  }

  private readStoredLang(): Lang | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'ar' || saved === 'en' ? saved : null;
    } catch {
      return null;
    }
  }
}

const API_MESSAGES: Record<string, string> = {
  'Product added successfully to your cart': 'تمت إضافة المنتج إلى السلة',
  'Product Added Successfully to cart': 'تمت إضافة المنتج إلى السلة',
  'Incorrect email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
  'Account Already Exists': 'هذا الحساب موجود بالفعل',
  'user not found': 'المستخدم غير موجود',
  'Expired Token, please login again': 'انتهت صلاحية الجلسة، سجّل الدخول مرة أخرى',
  'fail': 'حدث خطأ، حاول مرة أخرى',
  'success': 'تم بنجاح',
};
