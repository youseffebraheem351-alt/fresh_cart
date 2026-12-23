import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CategoriesService } from '../../servies6/categories.service';
import { ProductService } from '../../servies6/product.service';
import { Icategories } from '../../core/interface/icategories';
import { TranslationService } from '../../core/i18n/translation.service';

/** One department plus how many products it actually holds. */
interface CategoryRow extends Icategories {
  count: number | null;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  categData: CategoryRow[] = [];
  loading = true;

  constructor(private _CategoriesService: CategoriesService, private _ProductService: ProductService) {}

  ngOnInit(): void {
    if (typeof localStorage != 'undefined') {
      localStorage.setItem('currentpage', '/categories');
    }
    this.getCategories();
  }

  getCategories(): void {
    this.loading = true;
    this._CategoriesService.getallcategrios(1, 40).subscribe({
      next: (data) => {
        this.categData = (data?.data ?? []).map((item: Icategories) => ({ ...item, count: null }));
        this.loading = false;
        this.loadCounts();
      },
      error: () => {
        this.categData = [];
        this.loading = false;
      }
    });
  }

  /**
   * The catalogue is small, so two product pages hold all of it; counting from them
   * tells a shopper which departments have something behind the card.
   */
  private loadCounts(): void {
    this._ProductService.getallproduct({ page: 1, limit: 50 }).subscribe({
      next: (first) => {
        const pages = Math.min(4, first?.metadata?.numberOfPages ?? 1);
        const rest = [];
        for (let page = 2; page <= pages; page++) {
          rest.push(this._ProductService.getallproduct({ page, limit: 50 }));
        }
        if (!rest.length) {
          this.applyCounts(first?.data ?? []);
          return;
        }
        forkJoin(rest).subscribe({
          next: (results) => {
            const all = [...(first?.data ?? []), ...results.flatMap((res: any) => res?.data ?? [])];
            this.applyCounts(all);
          },
          error: () => this.applyCounts(first?.data ?? [])
        });
      },
      error: () => {
        /* The cards still work without a count. */
      }
    });
  }

  /** A department whose image cannot load shows the card frame instead of a broken icon. */
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.visibility = 'hidden';
  }

  private applyCounts(products: any[]): void {
    const counts = new Map<string, number>();
    products.forEach((product) => {
      const id = product?.category?._id ?? product?.category;
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    });
    // A department with nothing behind it would only lead to an empty grid, so it is left out.
    this.categData = this.categData
      .map((item) => ({ ...item, count: counts.get(item._id) ?? 0 }))
      .filter((item) => item.count > 0);
  }
}
