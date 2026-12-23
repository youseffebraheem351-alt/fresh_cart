import { CommonModule, DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription, debounceTime, forkJoin } from 'rxjs';
import { ProductService } from '../../servies6/product.service';
import { CategoriesService } from '../../servies6/categories.service';
import { BrandService } from '../../servies6/brand.service';
import { AdminService } from '../../core/services/admin.service';
import { TranslationKey } from '../../core/i18n/translations';
import { TranslationService } from '../../core/i18n/translation.service';

type Section = 'overview' | 'products' | 'categories' | 'brands' | 'users' | 'orders';

/** Users and orders are paged twenty at a time by the API. */
const PAGE_SIZE = 20;
/** The catalogue is short, so it is held in one place and paged in the browser. */
const CATALOGUE_PAGE_LIMIT = 50;
const PRODUCT_PAGE_SIZE = 12;

const SECTION_TITLES: Record<Section, TranslationKey> = {
  overview: 'admin.dashboard',
  products: 'admin.products',
  categories: 'admin.categories',
  brands: 'admin.brands',
  users: 'admin.users',
  orders: 'admin.orders'
};

const SECTION_ICONS: Record<Section, string> = {
  overview: 'fa-chart-line',
  products: 'fa-box',
  categories: 'fa-layer-group',
  brands: 'fa-tag',
  users: 'fa-users',
  orders: 'fa-receipt'
};

/**
 * The admin workspace. Everything on it is read live from the Route API:
 * totals come from the API's own counters, the long listings are paged and
 * searched through the API, and the catalogue is counted locally because it is
 * small. Each section loads and fails on its own, so one slow endpoint never
 * blanks the whole dashboard.
 */
@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);
  private readonly productsApi = inject(ProductService);
  private readonly categoriesApi = inject(CategoriesService);
  private readonly brandsApi = inject(BrandService);
  private readonly adminApi = inject(AdminService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  readonly sections: Section[] = ['overview', 'products', 'categories', 'brands', 'users', 'orders'];
  readonly pageSize = PRODUCT_PAGE_SIZE;

  section: Section = 'overview';
  sidebarOpen = false;

  // The catalogue, held whole so the admin can count products per category and brand.
  products: any[] = [];
  categories: any[] = [];
  brands: any[] = [];
  productTotal = 0;
  categoryTotal = 0;
  brandTotal = 0;
  categoryCounts: Record<string, number> = {};
  brandCounts: Record<string, number> = {};
  catalogueLoading = false;
  catalogueError = false;

  // Users, paged and searched on the API.
  users: any[] = [];
  usersTotal = 0;
  usersPage = 1;
  usersPages = 1;
  usersLoading = false;
  usersError = false;
  userQuery = '';
  private readonly userSearch$ = new Subject<string>();

  // Orders, paged and sorted on the API.
  orders: any[] = [];
  ordersTotal = 0;
  ordersPage = 1;
  ordersPages = 1;
  ordersLoading = false;
  ordersError = false;
  ordersSort = '-createdAt';
  openOrder: string | null = null;

  // The overview's own short lists.
  recentUsers: any[] = [];
  recentOrders: any[] = [];
  overviewLoading = false;
  overviewError = false;

  // The products view: searched, filtered and paged here, since the API has no keyword search.
  productQuery = '';
  productCategory = '';
  productSort = 'name';
  productPage = 1;

  private readonly subs = new Subscription();
  private readonly formatters = new Map<string, Intl.NumberFormat>();

  ngOnInit(): void {
    const requested = this.route.snapshot.queryParamMap.get('section');
    if (requested && (this.sections as string[]).includes(requested)) {
      this.section = requested as Section;
    }

    this.subs.add(
      this.userSearch$.pipe(debounceTime(400)).subscribe((term) => {
        this.userQuery = term;
        this.usersPage = 1;
        this.loadUsers();
      })
    );

    // The prerendered shell is enough for the build; the data is fetched in the browser.
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadOverview();
    this.loadCatalogue();
    this.loadUsers();
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  titleKey(section: Section): TranslationKey {
    return SECTION_TITLES[section];
  }

  icon(section: Section): string {
    return SECTION_ICONS[section];
  }

  selectSection(section: Section): void {
    this.section = section;
    this.sidebarOpen = false;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { section },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  /** Reloads whatever the open section shows. */
  refresh(): void {
    if (this.section === 'users') {
      this.loadUsers();
      return;
    }
    if (this.section === 'orders') {
      this.loadOrders();
      return;
    }
    this.loadCatalogue();
    if (this.section === 'overview') {
      this.loadOverview();
    }
  }

  // ---- overview -----------------------------------------------------------

  loadOverview(): void {
    this.overviewLoading = true;
    this.overviewError = false;
    forkJoin({
      users: this.adminApi.getUsers({ page: 1, limit: 6, sort: '-createdAt' }),
      orders: this.adminApi.getOrders({ page: 1, limit: 6, sort: '-createdAt' })
    }).subscribe({
      next: (res) => {
        this.recentUsers = (res.users?.users ?? []).map((user: any) => this.maskUser(user));
        this.usersTotal = res.users?.totalUsers ?? this.usersTotal;
        this.recentOrders = (res.orders?.data ?? []).map((order: any) => this.maskOrder(order));
        this.ordersTotal = res.orders?.results ?? this.ordersTotal;
        this.overviewLoading = false;
      },
      error: () => {
        this.overviewLoading = false;
        this.overviewError = true;
      }
    });
  }

  // ---- catalogue ----------------------------------------------------------

  loadCatalogue(): void {
    this.catalogueLoading = true;
    this.catalogueError = false;
    forkJoin({
      productsOne: this.productsApi.getallproduct({ page: 1, limit: CATALOGUE_PAGE_LIMIT }),
      productsTwo: this.productsApi.getallproduct({ page: 2, limit: CATALOGUE_PAGE_LIMIT }),
      categories: this.categoriesApi.getallcategrios(1, CATALOGUE_PAGE_LIMIT),
      brandsOne: this.brandsApi.getAllBrands(1, CATALOGUE_PAGE_LIMIT),
      brandsTwo: this.brandsApi.getAllBrands(2, CATALOGUE_PAGE_LIMIT)
    }).subscribe({
      next: (res) => {
        this.products = [...(res.productsOne?.data ?? []), ...(res.productsTwo?.data ?? [])];
        this.productTotal = res.productsOne?.results ?? this.products.length;
        this.categories = res.categories?.data ?? [];
        this.categoryTotal = res.categories?.results ?? this.categories.length;
        this.brands = [...(res.brandsOne?.data ?? []), ...(res.brandsTwo?.data ?? [])];
        this.brandTotal = res.brandsOne?.results ?? this.brands.length;
        this.categoryCounts = this.countBy(this.products, 'category');
        this.brandCounts = this.countBy(this.products, 'brand');
        this.catalogueLoading = false;
      },
      error: () => {
        this.catalogueLoading = false;
        this.catalogueError = true;
      }
    });
  }

  private countBy(products: any[], key: 'category' | 'brand'): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const product of products) {
      const id = product?.[key]?._id;
      if (!id) continue;
      counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  }

  countForCategory(id: string): number {
    return this.categoryCounts[id] ?? 0;
  }

  countForBrand(id: string): number {
    return this.brandCounts[id] ?? 0;
  }

  get sortedCategories(): any[] {
    return [...this.categories].sort((a, b) => this.countForCategory(b._id) - this.countForCategory(a._id));
  }

  get sortedBrands(): any[] {
    return [...this.brands].sort(
      (a, b) => this.countForBrand(b._id) - this.countForBrand(a._id) || String(a.name).localeCompare(String(b.name))
    );
  }

  // ---- users --------------------------------------------------------------

  loadUsers(): void {
    this.usersLoading = true;
    this.usersError = false;
    this.adminApi.getUsers({ page: this.usersPage, limit: PAGE_SIZE, name: this.userQuery, sort: '-createdAt' }).subscribe({
      next: (res) => {
        this.users = (res?.users ?? []).map((user: any) => this.maskUser(user));
        this.usersTotal = res?.totalUsers ?? this.users.length;
        this.usersPages = Math.max(1, res?.metadata?.numberOfPages ?? 1);
        this.usersPage = Math.min(this.usersPage, this.usersPages);
        this.usersLoading = false;
      },
      error: () => {
        this.users = [];
        this.usersLoading = false;
        this.usersError = true;
      }
    });
  }

  onUserSearch(event: Event): void {
    this.userSearch$.next((event.target as HTMLInputElement).value ?? '');
  }

  clearUserSearch(): void {
    this.userQuery = '';
    this.usersPage = 1;
    this.loadUsers();
  }

  prevUsers(): void {
    if (this.usersPage <= 1) return;
    this.usersPage -= 1;
    this.loadUsers();
  }

  nextUsers(): void {
    if (this.usersPage >= this.usersPages) return;
    this.usersPage += 1;
    this.loadUsers();
  }

  jumpUsersPage(value: string): void {
    const page = this.clampPage(value, this.usersPages);
    if (page === this.usersPage) return;
    this.usersPage = page;
    this.loadUsers();
  }

  // ---- orders -------------------------------------------------------------

  loadOrders(): void {
    this.ordersLoading = true;
    this.ordersError = false;
    this.adminApi.getOrders({ page: this.ordersPage, limit: PAGE_SIZE, sort: this.ordersSort }).subscribe({
      next: (res) => {
        this.orders = (res?.data ?? []).map((order: any) => this.maskOrder(order));
        this.ordersTotal = res?.results ?? this.orders.length;
        this.ordersPages = Math.max(1, res?.metadata?.numberOfPages ?? 1);
        this.ordersPage = Math.min(this.ordersPage, this.ordersPages);
        this.ordersLoading = false;
      },
      error: () => {
        this.orders = [];
        this.ordersLoading = false;
        this.ordersError = true;
      }
    });
  }

  setOrdersSort(sort: string): void {
    this.ordersSort = sort === 'createdAt' ? 'createdAt' : '-createdAt';
    this.ordersPage = 1;
    this.openOrder = null;
    this.loadOrders();
  }

  prevOrders(): void {
    if (this.ordersPage <= 1) return;
    this.ordersPage -= 1;
    this.openOrder = null;
    this.loadOrders();
  }

  nextOrders(): void {
    if (this.ordersPage >= this.ordersPages) return;
    this.ordersPage += 1;
    this.openOrder = null;
    this.loadOrders();
  }

  jumpOrdersPage(value: string): void {
    const page = this.clampPage(value, this.ordersPages);
    if (page === this.ordersPage) return;
    this.ordersPage = page;
    this.openOrder = null;
    this.loadOrders();
  }

  toggleOrder(id: string): void {
    this.openOrder = this.openOrder === id ? null : id;
  }

  // ---- products view ------------------------------------------------------

  get filteredProducts(): any[] {
    const term = this.productQuery.trim().toLowerCase();
    let list = this.products;
    if (this.productCategory) {
      list = list.filter((product) => product?.category?._id === this.productCategory);
    }
    if (term) {
      list = list.filter(
        (product) =>
          String(product?.title ?? '').toLowerCase().includes(term) ||
          this.i18n.productName(product?._id ?? '', '').toLowerCase().includes(term)
      );
    }
    const sorted = [...list];
    const locale = this.i18n.isArabic() ? 'ar' : 'en';
    if (this.productSort === 'price-asc') {
      sorted.sort((a, b) => (a?.price ?? 0) - (b?.price ?? 0));
    } else if (this.productSort === 'price-desc') {
      sorted.sort((a, b) => (b?.price ?? 0) - (a?.price ?? 0));
    } else {
      sorted.sort((a, b) => this.productLabel(a).localeCompare(this.productLabel(b), locale));
    }
    return sorted;
  }

  get productPages(): number {
    return Math.max(1, Math.ceil(this.filteredProducts.length / PRODUCT_PAGE_SIZE));
  }

  get pagedProducts(): any[] {
    const start = (this.productPage - 1) * PRODUCT_PAGE_SIZE;
    return this.filteredProducts.slice(start, start + PRODUCT_PAGE_SIZE);
  }

  onProductFilter(): void {
    this.productPage = 1;
  }

  prevProducts(): void {
    if (this.productPage <= 1) return;
    this.productPage -= 1;
  }

  nextProducts(): void {
    if (this.productPage >= this.productPages) return;
    this.productPage += 1;
  }

  jumpProductsPage(value: string): void {
    this.productPage = this.clampPage(value, this.productPages);
  }

  // ---- labels and formatting ---------------------------------------------

  /** The API speaks English; the Arabic view reads the catalogue names from the dictionary. */
  productLabel(product: any): string {
    return this.i18n.productName(product?._id ?? '', product?.title ?? '');
  }

  categoryLabel(category: any): string {
    return this.i18n.categoryName(category?._id ?? '', category?.name ?? '');
  }

  /** Brand names stay in Latin, the way the brand writes them. */
  brandLabel(brand: any): string {
    return brand?.name ?? '';
  }

  paymentLabel(type: string | null | undefined): string {
    if (type === 'card') return this.i18n.t('admin.payCard');
    if (type === 'cash') return this.i18n.t('admin.payCash');
    return type || '—';
  }

  orderRef(order: any): string {
    return String(order?._id ?? '').slice(-8).toUpperCase();
  }

  /**
   * The shop runs on a public training API whose rows carry real-looking customer
   * details. Each record is reduced here, in the callback that receives the
   * response, so a full name, email, phone number or street address never reaches
   * component state or the DOM - only the masked copy does.
   */
  private maskUser(user: any): any {
    if (!user) return user;
    const parts = String(user.name ?? '').trim().split(/\s+/).filter(Boolean);
    const second = parts[1] ? parts[1].charAt(0).toUpperCase() : '';
    const email = String(user.email ?? '').trim();
    const at = email.indexOf('@');
    return {
      _id: user._id,
      createdAt: user.createdAt,
      name: parts.length ? (second ? `${parts[0]} ${second}.` : parts[0]) : '',
      email: at > 0 ? `${email.charAt(0)}***${email.slice(at)}` : ''
    };
  }

  private maskOrder(order: any): any {
    if (!order) return order;
    const address = order.shippingAddress ?? {};
    return {
      _id: order._id,
      createdAt: order.createdAt,
      isPaid: order.isPaid,
      isDelivered: order.isDelivered,
      totalOrderPrice: order.totalOrderPrice,
      paymentMethodType: order.paymentMethodType,
      cartItems: (order.cartItems ?? []).map((item: any) => ({
        _id: item?._id,
        count: item?.count,
        price: item?.price,
        product: item?.product
      })),
      user: order.user ? this.maskUser(order.user) : null,
      shippingAddress: {
        city: String(address.city ?? '').trim(),
        phone: this.maskPhone(address.phone)
      }
    };
  }

  /** Only the last two digits of a phone number survive. */
  private maskPhone(phone: string | null | undefined): string {
    const digits = String(phone ?? '').replace(/\D/g, '');
    return digits.length >= 2 ? `••${digits.slice(-2)}` : '';
  }

  initial(name: string | null | undefined): string {
    return (name ?? '').trim().charAt(0).toUpperCase() || '?';
  }

  num(value: number | null | undefined): string {
    const amount = Number(value ?? 0);
    if (!Number.isFinite(amount)) return '0';
    const locale = this.i18n.isArabic() ? 'ar-EG-u-nu-latn' : 'en-US';
    let formatter = this.formatters.get(locale);
    if (!formatter) {
      formatter = this.createFormatter(locale);
      this.formatters.set(locale, formatter);
    }
    return formatter.format(amount);
  }

  /** Latin digits in both languages, the way the rest of the shop shows numbers. */
  private createFormatter(locale: string): Intl.NumberFormat {
    try {
      return new Intl.NumberFormat(locale);
    } catch {
      return new Intl.NumberFormat('en-US');
    }
  }

  money(value: number | null | undefined): string {
    return `${this.num(value)} ${this.i18n.t('common.currency')}`;
  }

  private clampPage(value: string | number, pages: number): number {
    const page = Math.floor(Number(value));
    if (!Number.isFinite(page)) return 1;
    return Math.min(Math.max(page, 1), Math.max(pages, 1));
  }
}
