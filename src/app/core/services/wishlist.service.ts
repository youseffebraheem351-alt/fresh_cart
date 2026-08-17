import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../environment/environment';
import { Iproduct } from '../interface/iproduct';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly itemsSubject = new BehaviorSubject<Iproduct[]>([]);
  readonly items$ = this.itemsSubject.asObservable();

  constructor(private http: HttpClient) {}

  private productId(item: any): string {
    return item?.product?._id ?? item?._id ?? item?.id ?? '';
  }

  private productsFrom(response: any): Iproduct[] {
    const data = Array.isArray(response?.data) ? response.data : response?.data ? [response.data] : [];
    return data.map((item: any) => item?.product ?? item).filter((item: any) => this.productId(item));
  }

  load(): Observable<any> {
    return this.http.get(`${environment.baseUrl}/api/v1/wishlist`).pipe(
      tap((response: any) => this.itemsSubject.next(this.productsFrom(response)))
    );
  }

  add(productId: string): Observable<any> {
    return this.http.post(`${environment.baseUrl}/api/v1/wishlist`, { productId }).pipe(
      tap((response: any) => {
        const added = this.productsFrom(response);
        if (added.length) {
          const ids = new Set(this.itemsSubject.value.map(item => this.productId(item)));
          this.itemsSubject.next([...this.itemsSubject.value, ...added.filter(item => !ids.has(this.productId(item)))]);
        }
      })
    );
  }

  remove(productId: string): Observable<any> {
    return this.http.delete(`${environment.baseUrl}/api/v1/wishlist/${productId}`).pipe(
      tap(() => this.itemsSubject.next(this.itemsSubject.value.filter(item => this.productId(item) !== productId)))
    );
  }

  has(productId: string): boolean {
    return this.itemsSubject.value.some(item => this.productId(item) === productId);
  }
}
