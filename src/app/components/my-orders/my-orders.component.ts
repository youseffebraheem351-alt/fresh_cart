import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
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
    private adminApi: AdminService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.adminApi.getOrders().subscribe({
      next: (res) => {
        const payload = res?.data ?? res?.orders ?? res ?? [];
        const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);

        this.orders = list.filter((order: any) => {
          const userId = order?.user?._id ?? order?.user ?? order?.userId;
          const currentUserId = this.auth.decodeduser?._id ?? this.auth.decodeduser?.id;
          return !currentUserId || !userId || userId === currentUserId;
        });

        this.loading = false;
      },
      error: () => {
        this.orders = [];
        this.loading = false;
      }
    });
  }
}
