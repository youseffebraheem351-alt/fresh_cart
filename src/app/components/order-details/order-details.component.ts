import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders.service';
import { AuthService } from '../../core/services/auth.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  order: any = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private ordersApi: OrdersService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.auth.saveduser();
    const userId = this.auth.userId;
    if (!userId || !id) {
      this.loading = false;
      return;
    }

    this.ordersApi.getUserOrders(userId).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        this.order = list.find((item: any) => item._id === id || item.id === id) ?? null;
        this.loading = false;
      },
      error: () => {
        this.order = null;
        this.loading = false;
      }
    });
  }

  items(): any[] {
    return this.order?.cartItems ?? this.order?.products ?? [];
  }
}
