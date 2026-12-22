import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../environment/environment';

/**
 * The cart. The token is attached by the request interceptor, so nothing here
 * reads storage and the calls work the same on the server and in the browser.
 */
@Injectable({
  providedIn: 'root'
})
export class CartService {

  cartcount: BehaviorSubject<number> = new BehaviorSubject(0);

  constructor(private http: HttpClient) { }

  setCartCount(value: number): void {
    this.cartcount.next(Number.isFinite(value) ? value : 0);
  }

  syncCartCount(response: any): void {
    const nextCount = Number(response?.numOfCartItems ?? response?.data?.numOfCartItems ?? response?.count ?? this.cartcount.value ?? 0);
    this.setCartCount(nextCount);
  }

  addCarts(productId: string): Observable<any> {
    return this.http.post(`${environment.baseUrl}/api/v1/cart`, { productId }).pipe(
      tap((response: any) => this.syncCartCount(response))
    );
  }

  updateCarts(productId: string, count: number): Observable<any> {
    return this.http.put(`${environment.baseUrl}/api/v1/cart/${productId}`, { count }).pipe(
      tap((response: any) => this.syncCartCount(response))
    );
  }

  deleteItem(productId: string): Observable<any> {
    return this.http.delete(`${environment.baseUrl}/api/v1/cart/${productId}`).pipe(
      tap((response: any) => this.syncCartCount(response))
    );
  }

  clearCarts(): Observable<any> {
    return this.http.delete(`${environment.baseUrl}/api/v1/cart`).pipe(
      tap(() => this.setCartCount(0))
    );
  }

  getUserCarts(): Observable<any> {
    return this.http.get(`${environment.baseUrl}/api/v1/cart`).pipe(
      tap((response: any) => this.syncCartCount(response))
    );
  }

  /** Applies a coupon to the cart; the API returns the discounted totals. */
  applyCoupon(couponName: string): Observable<any> {
    return this.http.put(`${environment.baseUrl}/api/v1/cart/applyCoupon`, { couponName });
  }
}
