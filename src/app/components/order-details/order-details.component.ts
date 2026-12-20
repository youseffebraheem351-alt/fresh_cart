import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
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
    private adminApi: AdminService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    this.adminApi.getOrders().subscribe({
      next: (res) => {
        const payload = res?.data ?? res?.orders ?? res ?? [];
        const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);

        const currentUserId = this.auth.decodeduser?._id ?? this.auth.decodeduser?.id;
        const found = list.find((item: any) => {
          const userId = item?.user?._id ?? item?.user ?? item?.userId;
          return (item._id === id || item.id === id) && (!currentUserId || !userId || userId === currentUserId);
        });

        this.order = found ?? null;
        this.loading = false;
      },
      error: () => {
        this.order = null;
        this.loading = false;
      }
    });
  }
}
