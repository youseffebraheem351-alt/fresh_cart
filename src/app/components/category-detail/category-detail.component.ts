import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CategoriesService } from '../../servies6/categories.service';
import { ProductService } from '../../servies6/product.service';
import { Icategories } from '../../core/interface/icategories';
import { Iproduct } from '../../core/interface/iproduct';
import { CartService } from '../../core/servies4/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { AuthService } from '../../core/services/auth.service';
import { TranslationService } from '../../core/i18n/translation.service';

const PAGE_SIZE = 12;
/** The products endpoint returns at most 50 items a page, which is enough for one department. */
const SCAN_LIMIT = 50;

interface SubcategoryRow {
  _id: string;
  name: string;
  count: number;
}

/** One department: its own products, filtered and paged by the API. */
@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './category-detail.component.html',
  styleUrl: './category-detail.component.css'
})
export class CategoryDetailComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);

  category: Icategories | null = null;
  subcategories: SubcategoryRow[] = [];
  products: Iproduct[] = [];
  total = 0;
  page = 1;
  totalPages = 1;
  sortBy = 'featured';
  subcategoryId: string | null = null;
  loading = true;
  missing = false;

  private categoryId = '';
  private subs = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private _CategoriesService: CategoriesService,
    private _ProductService: ProductService,
    private _CartService: CartService,
    private _Router: Router,
    public wishlist: WishlistService,
    private toastr: ToastrService,
    public auth: AuthService
  ) {}

  private sortParam(mode: string): string {
    switch (mode) {
      case 'price-low': return 'price';
      case 'price-high': return '-price';
      case 'rating': return '-ratingsAverage';
      default: return '-sold';
    }
  }

  ngOnInit(): void {
    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const id = params.get('id');
        if (!id || id === this.categoryId) return;
        this.categoryId = id;

        const query = this.route.snapshot.queryParamMap;
        this.sortBy = query.get('sort') ?? 'featured';
        this.subcategoryId = query.get('subcategory');
        this.page = Math.max(1, Math.trunc(Number(query.get('page') ?? 1)) || 1);

        this.loadCategory();
        this.loadSubcategories();
        this.loadProducts();
      })
    );
  }

  private loadCategory(): void {
    this.subs.add(
      this._CategoriesService.getCategoriesId(this.categoryId).subscribe({
        next: (res) => {
          this.category = res?.data ?? null;
          this.missing = !this.category;
        },
        error: () => {
          this.category = null;
          this.missing = true;
        }
      })
    );
  }

  /**
   * The subcategories of one department, each with how many products it actually holds.
   * /categories/:id/subcategories answers empty, so the collection is filtered instead,
   * and the counts come from the department's own product list.
   */
  private loadSubcategories(): void {
    this.subs.add(
      this._CategoriesService.getSubcategoriesOfCategory(this.categoryId).subscribe({
        next: (res) => {
          const rows: any[] = res?.data ?? [];
          this._ProductService.getallproduct({ category: this.categoryId, limit: SCAN_LIMIT }).subscribe({
            next: (products) => {
              const counts = new Map<string, number>();
              (products?.data ?? []).forEach((product: any) => {
                const list = Array.isArray(product?.subcategory) ? product.subcategory : [];
                list.forEach((sub: any) => {
                  const key = sub?._id ?? sub;
                  if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
                });
              });
              this.subcategories = rows
                .map((row) => ({
                  _id: row._id,
                  name: row.name,
                  count: counts.get(row._id) ?? 0
                }))
                .filter((row) => row.count > 0);
            },
            error: () => {
              this.subcategories = rows.map((row) => ({ _id: row._id, name: row.name, count: 0 }));
            }
          });
        },
        error: () => (this.subcategories = [])
      })
    );
  }

  private loadProducts(): void {
    this.loading = true;
    this.subs.add(
      this._ProductService.getallproduct({
        category: this.categoryId,
        subcategory: this.subcategoryId ?? undefined,
        page: this.page,
        limit: PAGE_SIZE,
        sort: this.sortParam(this.sortBy)
      }).subscribe({
        next: (res) => {
          this.products = res?.data ?? [];
          this.total = res?.results ?? this.products.length;
          this.totalPages = Math.max(1, res?.metadata?.numberOfPages ?? 1);
          this.loading = false;
        },
        error: () => {
          this.products = [];
          this.total = 0;
          this.totalPages = 1;
          this.loading = false;
        }
      })
    );
  }

  /** Every filter lives in the URL, so a department view can be shared or reloaded. */
  private syncUrl(): void {
    this._Router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        sort: this.sortBy !== 'featured' ? this.sortBy : null,
        subcategory: this.subcategoryId || null,
        page: this.page > 1 ? this.page : null
      },
      replaceUrl: true
    });
  }

  applySort(): void {
    this.page = 1;
    this.syncUrl();
    this.loadProducts();
  }

  pickSubcategory(id: string | null): void {
    if (this.subcategoryId === id) return;
    this.subcategoryId = id;
    this.page = 1;
    this.syncUrl();
    this.loadProducts();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.syncUrl();
    this.loadProducts();
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.page - 2);
    const end = Math.min(this.totalPages, start + 4);
    for (let page = start; page <= end; page++) pages.push(page);
    return pages;
  }

  get subcategoryName(): string | null {
    const row = this.subcategories.find((item) => item._id === this.subcategoryId);
    if (!row) return null;
    return this.i18n.subcategoryName(row._id, row.name);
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

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
