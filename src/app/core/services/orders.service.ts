import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

/**
 * Orders. The user's own orders come from /orders/user/:id — the collection-wide
 * /orders endpoint is the admin listing and returns every customer's orders.
 */
@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly api = `${environment.baseUrl}/api/v1`;

  constructor(private http: HttpClient) {}

  getUserOrders(userId: string): Observable<any> {
    return this.http.get(`${this.api}/orders/user/${userId}`);
  }

  createCashOrder(cartId: string, shippingAddress: ShippingAddress): Observable<any> {
    return this.http.post(`${this.api}/orders/${cartId}`, { shippingAddress });
  }

  /**
   * Starts the card payment. The API builds the return links from the address
   * the app is served on, so the live site comes back to the live site.
   */
  checkoutSession(cartId: string, shippingAddress: ShippingAddress): Observable<any> {
    const origin = typeof window !== 'undefined' ? window.location.origin : environment.url;
    return this.http.post(
      `${this.api}/orders/checkout-session/${cartId}?url=${encodeURIComponent(origin)}`,
      { shippingAddress }
    );
  }

  /** Admin listing across every customer. */
  getAllOrders(page = 1, limit = 40): Observable<any> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get(`${this.api}/orders`, { params });
  }

  getAllUsers(page = 1, limit = 40): Observable<any> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get(`${this.api}/users`, { params });
  }
}
