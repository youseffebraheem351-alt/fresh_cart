import { CommonModule, DatePipe } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Review, ReviewsService } from '../../core/services/reviews.service';
import { AuthService } from '../../core/services/auth.service';
import { TranslationService } from '../../core/i18n/translation.service';

/**
 * The reviews of one product: what other shoppers said, and the form for the
 * signed-in shopper to write, edit or delete their own review.
 */
@Component({
  selector: 'app-product-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <div class="surface-card p-5 sm:p-6 mt-8">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span class="section-eyebrow">{{ i18n.t('reviews.eyebrow') }}</span>
          <h2 class="section-title text-2xl mt-1">{{ i18n.t('reviews.title') }}</h2>
        </div>
        <span class="text-sm" style="color: var(--color-text-muted);">
          {{ i18n.t('reviews.count', { count: total }) }}
        </span>
      </div>

      @if (loading) {
        <p class="text-sm" style="color: var(--color-text-muted);">
          <i class="fa-solid fa-spinner fa-spin me-2"></i>{{ i18n.t('reviews.loading') }}
        </p>
      }

      @if (!loading && !reviews.length) {
        <div class="empty-state">
          <i class="fa-regular fa-comment-dots"></i>
          <p class="text-sm" style="color: var(--color-text-muted);">{{ i18n.t('reviews.empty') }}</p>
        </div>
      }

      @if (!loading && reviews.length) {
        <div class="space-y-3">
          @for (review of reviews; track review._id) {
            <div class="border-t pt-3" style="border-color: var(--color-border);">
              <div class="flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-2">
                  <strong dir="auto" class="text-sm" style="color: var(--color-text);">{{ review.user?.name || i18n.t('reviews.anonymous') }}</strong>
                  @if (review.user?._id === auth.userId) {
                    <span class="text-[10px] rounded-full px-2 py-0.5 font-semibold" style="background: var(--color-primary-soft); color: var(--color-primary);">{{ i18n.t('reviews.yours') }}</span>
                  }
                </div>
                <span class="text-xs" style="color: var(--color-text-muted);">{{ review.createdAt | date: 'mediumDate' : '' : i18n.dateLocale() }}</span>
              </div>

              <div class="product-card__rating text-xs mt-1">
                @for (star of stars; track star) {
                  <i [class]="star <= review.rating ? 'fa-solid fa-star' : 'fa-regular fa-star'"></i>
                }
              </div>

              @if (editingId === review._id) {
                <div class="mt-3 space-y-2">
                  <div class="flex items-center gap-1">
                    @for (star of stars; track star) {
                      <button type="button" class="btn-icon" (click)="editRating = star" [attr.aria-label]="i18n.t('reviews.ratingValue', { value: star })">
                        <i [class]="star <= editRating ? 'fa-solid fa-star' : 'fa-regular fa-star'"></i>
                      </button>
                    }
                  </div>
                  <textarea class="form-control w-full p-3 text-sm" rows="3" [(ngModel)]="editText"></textarea>
                  <div class="flex gap-2">
                    <button type="button" class="btn-main !py-2 !px-4 !text-xs" (click)="saveEdit(review._id)">{{ i18n.t('reviews.save') }}</button>
                    <button type="button" class="btn-secondary !py-2 !px-4 !text-xs" (click)="cancelEdit()">{{ i18n.t('reviews.cancel') }}</button>
                  </div>
                </div>
              } @else {
                <p dir="auto" class="text-sm mt-1.5" style="color: var(--color-text-muted);">{{ review.review }}</p>
                @if (review.user?._id === auth.userId) {
                  <div class="flex gap-3 mt-2">
                    <button type="button" class="text-xs font-medium hover:underline" style="color: var(--color-primary);" (click)="startEdit(review)">
                      {{ i18n.t('reviews.edit') }}
                    </button>
                    <button type="button" class="text-xs font-medium hover:underline" style="color: var(--color-error);" (click)="remove(review._id)">
                      {{ i18n.t('reviews.delete') }}
                    </button>
                  </div>
                }
              }
            </div>
          }
        </div>
      }

      @if (pages > 1) {
        <div class="flex items-center justify-center gap-3 mt-4">
          <button type="button" class="btn-secondary !py-1.5 !px-3 !text-xs" [disabled]="page === 1" (click)="goTo(page - 1)">{{ i18n.t('common.previous') }}</button>
          <span class="text-xs" style="color: var(--color-text-muted);">{{ page }} / {{ pages }}</span>
          <button type="button" class="btn-secondary !py-1.5 !px-3 !text-xs" [disabled]="page === pages" (click)="goTo(page + 1)">{{ i18n.t('common.next') }}</button>
        </div>
      }

      <div class="border-t mt-5 pt-4" style="border-color: var(--color-border);">
        @if (!auth.isLoggedIn) {
          <p class="text-sm" style="color: var(--color-text-muted);">{{ i18n.t('reviews.signInToWrite') }}</p>
        } @else if (ownReview) {
          <p class="text-sm" style="color: var(--color-text-muted);">{{ i18n.t('reviews.alreadyReviewed') }}</p>
        } @else {
          <h3 class="font-semibold mb-2" style="color: var(--color-text);">{{ i18n.t('reviews.write') }}</h3>
          <div class="flex items-center gap-1 mb-2">
            @for (star of stars; track star) {
              <button type="button" class="btn-icon" (click)="newRating = star" [attr.aria-label]="i18n.t('reviews.ratingValue', { value: star })">
                <i [class]="star <= newRating ? 'fa-solid fa-star' : 'fa-regular fa-star'"></i>
              </button>
            }
            <span class="text-xs ms-2" style="color: var(--color-text-muted);">{{ newRating }} / 5</span>
          </div>
          <textarea class="form-control w-full p-3 text-sm" rows="3" [(ngModel)]="newText" [placeholder]="i18n.t('reviews.placeholder')"></textarea>
          <button type="button" class="btn-main !py-2 !px-5 !text-sm mt-2" [disabled]="saving" (click)="submit()">
            @if (saving) { <i class="fa-solid fa-spinner fa-spin me-1"></i> }
            {{ i18n.t('reviews.submit') }}
          </button>
        }
      </div>
    </div>
  `
})
export class ProductReviewsComponent implements OnChanges {
  readonly i18n = inject(TranslationService);
  readonly auth = inject(AuthService);
  private reviewsApi = inject(ReviewsService);
  private toastr = inject(ToastrService);

  @Input({ required: true }) productId!: string;

  readonly stars = [1, 2, 3, 4, 5];
  reviews: Review[] = [];
  total = 0;
  page = 1;
  pages = 1;
  limit = 5;
  loading = true;

  newRating = 5;
  newText = '';
  saving = false;

  editingId: string | null = null;
  editRating = 5;
  editText = '';

  get ownReview(): Review | undefined {
    return this.reviews.find(review => review.user?._id === this.auth.userId);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productId'] && this.productId) {
      this.page = 1;
      this.load();
    }
  }

  load(): void {
    this.loading = true;
    this.reviewsApi.forProduct(this.productId, this.page, this.limit).subscribe({
      next: (res) => {
        this.reviews = res?.data ?? [];
        this.total = res?.results ?? this.reviews.length;
        this.pages = Math.max(1, res?.metadata?.numberOfPages ?? 1);
        this.loading = false;
      },
      error: () => {
        this.reviews = [];
        this.loading = false;
      }
    });
  }

  goTo(page: number): void {
    if (page < 1 || page > this.pages) return;
    this.page = page;
    this.load();
  }

  submit(): void {
    const text = this.newText.trim();
    if (text.length < 2) {
      this.toastr.warning(this.i18n.t('reviews.textRequired'), 'FreshCart');
      return;
    }
    this.saving = true;
    this.reviewsApi.create(this.productId, text, this.newRating).subscribe({
      next: () => {
        this.saving = false;
        this.newText = '';
        this.newRating = 5;
        this.page = 1;
        this.load();
        this.toastr.success(this.i18n.t('reviews.created'), 'FreshCart');
      },
      error: () => { this.saving = false; }
    });
  }

  startEdit(review: Review): void {
    this.editingId = review._id;
    this.editRating = review.rating;
    this.editText = review.review;
  }

  cancelEdit(): void {
    this.editingId = null;
  }

  saveEdit(id: string): void {
    const text = this.editText.trim();
    if (text.length < 2) {
      this.toastr.warning(this.i18n.t('reviews.textRequired'), 'FreshCart');
      return;
    }
    this.reviewsApi.update(id, text, this.editRating).subscribe({
      next: () => {
        this.editingId = null;
        this.load();
        this.toastr.success(this.i18n.t('reviews.updated'), 'FreshCart');
      }
    });
  }

  remove(id: string): void {
    this.reviewsApi.remove(id).subscribe({
      next: () => {
        this.load();
        this.toastr.success(this.i18n.t('reviews.deleted'), 'FreshCart');
      }
    });
  }
}
