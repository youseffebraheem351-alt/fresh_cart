import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../servies6/product.service';
import { CategoriesService } from '../../servies6/categories.service';
import { BrandService } from '../../servies6/brand.service';
import { AdminService } from '../../core/services/admin.service';
import { forkJoin } from 'rxjs';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  products: any[] = [];
  categories: any[] = [];
  brands: any[] = [];
  users: any[] = [];
  orders: any[] = [];
  totalUsers = 0;
  totalOrders = 0;
  loading = true;
  error = false;
  sidebarOpen = false;
  activeSection = 'overview';

  constructor(
    private productsApi: ProductService,
    private categoriesApi: CategoriesService,
    private brandsApi: BrandService,
    private adminApi: AdminService
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = false;
    forkJoin({
      products: this.productsApi.getallproduct(),
      categories: this.categoriesApi.getallcategrios(),
      brands: this.brandsApi.getAllBrands(),
      users: this.adminApi.getUsers(),
      orders: this.adminApi.getOrders()
    }).subscribe({
      next: response => {
        this.products = response.products.data ?? [];
        this.categories = response.categories.data ?? [];
        this.brands = response.brands.data ?? [];
        this.users = response.users.users ?? [];
        this.orders = response.orders.data ?? [];
        this.totalUsers = response.users.totalUsers ?? this.users.length;
        this.totalOrders = response.orders.results ?? this.orders.length;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      }
    });
  }

  selectSection(section: string): void {
    this.activeSection = section;
    this.sidebarOpen = false;
  }
}
