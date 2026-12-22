import { Component, OnInit, inject } from '@angular/core';
import { CategoriesService } from '../../servies6/categories.service';
import { Icategories } from '../../core/interface/icategories';
import { Router } from '@angular/router';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  categData: Icategories[] = [];
  loading = true;

  /** Subcategories per category, loaded the first time a category is opened. */
  subcategories: Record<string, any[]> = {};
  openCategoryId: string | null = null;
  loadingSubcategories: string | null = null;

  constructor(private _CategoriesService: CategoriesService, private router: Router) {}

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
        this.categData = data?.data ?? [];
        this.loading = false;
      },
      error: () => {
        this.categData = [];
        this.loading = false;
      }
    });
  }

  /** Opens a category and lists the subcategories the API returns for it. */
  toggleCategory(category: Icategories): void {
    if (this.openCategoryId === category._id) {
      this.openCategoryId = null;
      return;
    }
    this.openCategoryId = category._id;
    if (this.subcategories[category._id]) return;

    this.loadingSubcategories = category._id;
    this._CategoriesService.getSubcategoriesOnCategory(category._id).subscribe({
      next: (res) => {
        this.subcategories[category._id] = res?.data ?? [];
        this.loadingSubcategories = null;
      },
      error: () => {
        this.subcategories[category._id] = [];
        this.loadingSubcategories = null;
      }
    });
  }

  allCategId(id: string, name?: string, slug?: string): void {
    this.router.navigate(['/product'], { queryParams: { category: id, categoryName: name, categorySlug: slug } });
  }

  subcategoryId(id: string, name: string, category: Icategories): void {
    this.router.navigate(['/product'], {
      queryParams: {
        category: category._id,
        categoryName: category.name,
        subcategory: id,
        subcategoryName: name
      }
    });
  }
}
