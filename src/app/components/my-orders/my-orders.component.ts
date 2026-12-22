import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders.service';
import { AuthService } from '../../core/services/auth.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './my-orders.component.html',
  styleUrl: './my-orders.component.css'
})
export class MyOrdersComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  orders: any[] = [];
  loading = true;

  constructor(
    private ordersApi: OrdersService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.auth.saveduser();
    const userId = this.auth.userId;
    if (!userId) {
      this.loading = false;
      return;
    }

    // The user's own orders, straight from the per-user endpoint.
    this.ordersApi.getUserOrders(userId).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        this.orders = list;
        this.loading = false;
      },
      error: () => {
        this.orders = [];
        this.loading = false;
      }
    });
  }

  items(order: any): any[] {
    return order?.cartItems ?? order?.products ?? [];
  }
}
