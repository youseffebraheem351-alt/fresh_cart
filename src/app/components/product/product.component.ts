import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SearchPipe } from '../../core/pipes/search.pipe';
import { Iproduct } from '../../core/interface/iproduct';
import { ProductService } from '../../servies6/product.service';
import { Subscription } from 'rxjs';
import { CartService } from '../../core/servies4/cart.service';
import { ActivatedRoute, Router } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-product',
  standalone: true,
  imports: [RouterLink, SearchPipe, FormsModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);

  constructor(
    private _ProductService: ProductService,
    private _CartService: CartService,
    private route: ActivatedRoute,
    private _Router: Router,
    public wishlist: WishlistService,
    private toastr: ToastrService,
    public auth: AuthService
  ) {}

  productData: Iproduct[] = [];
  productsub!: Subscription;
  searchinput = '';

  /** Sorting and filtering are done by the API, so they cover the whole catalogue. */
  sortBy = 'featured';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  page = 1;
  limit = 12;
  totalResults = 0;
  totalPages = 1;
  loading = true;

  categoryId: string | null = null;
  categoryName: string | null = null;
  brandId: string | null = null;
  brandName: string | null = null;
  subcategoryId: string | null = null;
  subcategoryName: string | null = null;

  private sortParam(mode: string): string {
    switch (mode) {
      case 'price-low': return 'price';
      case 'price-high': return '-price';
      case 'rating': return '-ratingsAverage';
      default: return '-sold';
    }
  }

  getProduct(): void {
    this.loading = true;
    this.productsub = this._ProductService.getallproduct({
      page: this.page,
      limit: this.limit,
      sort: this.sortParam(this.sortBy),
      category: this.categoryId ?? undefined,
      brand: this.brandId ?? undefined,
      subcategory: this.subcategoryId ?? undefined,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice
    }).subscribe({
      next: (res) => {
        this.productData = res?.data ?? [];
        this.totalResults = res?.results ?? this.productData.length;
        this.totalPages = Math.max(1, res?.metadata?.numberOfPages ?? 1);
        this.loading = false;
      },
      error: () => {
        this.productData = [];
        this.loading = false;
      }
    });
  }

  private readFilters(query: Record<string, any>): void {
    this.categoryId = query['category'] ?? null;
    this.categoryName = query['categoryName'] ?? null;
    this.brandId = query['brand'] ?? null;
    this.brandName = query['brandName'] ?? null;
    this.subcategoryId = query['subcategory'] ?? null;
    this.subcategoryName = query['subcategoryName'] ?? null;
    this.page = Number(query['page'] ?? 1) || 1;
    this.sortBy = query['sort'] ?? 'featured';
    this.minPrice = query['min'] != null ? Number(query['min']) : null;
    this.maxPrice = query['max'] != null ? Number(query['max']) : null;
  }

  /** Every filter lives in the URL, so a filtered list can be shared or reloaded. */
  private applyFilters(): void {
    this._Router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        category: this.categoryId || null,
        categoryName: this.categoryName || null,
        brand: this.brandId || null,
        brandName: this.brandName || null,
        subcategory: this.subcategoryId || null,
        subcategoryName: this.subcategoryName || null,
        sort: this.sortBy !== 'featured' ? this.sortBy : null,
        min: this.minPrice ?? null,
        max: this.maxPrice ?? null,
        page: this.page > 1 ? this.page : null
      },
      queryParamsHandling: 'merge'
    });
  }

  applySort(): void {
    this.page = 1;
    this.applyFilters();
  }

  applyPrice(): void {
    this.page = 1;
    this.applyFilters();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.applyFilters();
  }

  clearFilters(): void {
    this.categoryId = null;
    this.categoryName = null;
    this.brandId = null;
    this.brandName = null;
    this.subcategoryId = null;
    this.subcategoryName = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'featured';
    this.page = 1;
    this.searchinput = '';
    this._Router.navigate(['/product']);
  }

  get hasFilters(): boolean {
    return !!(this.categoryId || this.brandId || this.subcategoryId || this.minPrice != null || this.maxPrice != null);
  }

  get filterLabel(): string {
    if (this.subcategoryId && this.subcategoryName) {
      return this.i18n.subcategoryName(this.subcategoryId, this.subcategoryName);
    }
    if (this.categoryId && this.categoryName) {
      return this.i18n.categoryName(this.categoryId, this.categoryName);
    }
    return this.brandName || '';
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.page - 2);
    const end = Math.min(this.totalPages, start + 4);
    for (let page = start; page <= end; page++) pages.push(page);
    return pages;
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.readFilters(params);
      this.getProduct();
    });
    if (this.auth.isLoggedIn) {
      this.wishlist.load().subscribe();
    }
  }

  ngOnDestroy(): void {
    this.productsub?.unsubscribe();
  }

  toggleWishlist(productId: string): void {
    if (!this.auth.isLoggedIn) {
      this._Router.navigateByUrl('/Register');
      return;
    }
    const request = this.wishlist.has(productId) ? this.wishlist.remove(productId) : this.wishlist.add(productId);
    request.subscribe({
      next: () => this.wishlist.load().subscribe(),
      error: () => this.wishlist.load().subscribe()
    });
  }

  getCart(productId: string): void {
    if (!this.auth.isLoggedIn) {
      this._Router.navigateByUrl('/Register');
      return;
    }

    this._CartService.addCarts(productId).subscribe({
      next: (res) => {
        this._CartService.setCartCount(res.numOfCartItems);
        this.toastr.info(this.i18n.api(res.message), 'FreshCart', { timeOut: 2000, closeButton: true });
      }
    });
  }
}
