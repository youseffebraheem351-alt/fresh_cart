import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

/** GET /users answers with the whole customer base, paged. */
export interface UsersPage {
  totalUsers: number;
  metadata: { currentPage: number; numberOfPages: number; limit: number; nextPage?: number; prevPage?: number };
  users: any[];
}

/** GET /orders answers with every order in the shop, paged. */
export interface OrdersPage {
  results: number;
  metadata: { currentPage: number; numberOfPages: number; limit: number; nextPage?: number; prevPage?: number };
  data: any[];
}

/**
 * The two shop-wide listings the Route API exposes: every registered user and
 * every order. Both are paged and sorted by the API, so the dashboard asks for
 * one page at a time instead of pulling the whole collection.
 */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly apiUrl = `${environment.baseUrl}/api/v1`;

  constructor(private http: HttpClient) {}

  getUsers(params: { page?: number; limit?: number; name?: string; sort?: string } = {}): Observable<UsersPage> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sort) httpParams = httpParams.set('sort', params.sort);
    const name = (params.name ?? '').trim();
    if (name) httpParams = httpParams.set('name', name);
    return this.http.get<UsersPage>(`${this.apiUrl}/users`, { params: httpParams });
  }

  getOrders(params: { page?: number; limit?: number; sort?: string } = {}): Observable<OrdersPage> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sort) httpParams = httpParams.set('sort', params.sort);
    return this.http.get<OrdersPage>(`${this.apiUrl}/orders`, { params: httpParams });
  }
}
