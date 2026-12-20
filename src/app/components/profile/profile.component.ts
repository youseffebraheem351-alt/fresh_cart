import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  user: any = null;
  lastOrder: any = null;
  loading = true;

  constructor(
    public auth: AuthService,
    private adminApi: AdminService
  ) {}

  ngOnInit(): void {
    this.user = this.auth.decodeduser ?? {
      name: 'Guest User',
      email: 'guest@example.com',
      role: 'user'
    };

    this.adminApi.getOrders().subscribe({
      next: (res) => {
        const payload = res?.data ?? res?.orders ?? res ?? [];
        const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);

        const currentUserId = this.auth.decodeduser?._id ?? this.auth.decodeduser?.id;
        const matchingOrders = list.filter((order: any) => {
          const userId = order?.user?._id ?? order?.user ?? order?.userId;
          return !currentUserId || !userId || userId === currentUserId;
        });

        this.lastOrder = matchingOrders[0] ?? null;
        this.loading = false;
      },
      error: () => {
        this.lastOrder = null;
        this.loading = false;
      }
    });
  }
}
