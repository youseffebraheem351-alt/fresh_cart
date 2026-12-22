import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string | { _id: string; title?: string };
  user: { _id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

/** Product reviews: read them, and write, edit or delete your own. */
@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly api = `${environment.baseUrl}/api/v1`;

  constructor(private http: HttpClient) {}

  forProduct(productId: string, page = 1, limit = 5): Observable<any> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get(`${this.api}/products/${productId}/reviews`, { params });
  }

  all(page = 1, limit = 20): Observable<any> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get(`${this.api}/reviews`, { params });
  }

  get(id: string): Observable<any> {
    return this.http.get(`${this.api}/reviews/${id}`);
  }

  create(productId: string, review: string, rating: number): Observable<any> {
    return this.http.post(`${this.api}/products/${productId}/reviews`, { review, rating });
  }

  update(id: string, review: string, rating: number): Observable<any> {
    return this.http.put(`${this.api}/reviews/${id}`, { review, rating });
  }

  remove(id: string): Observable<any> {
    return this.http.delete(`${this.api}/reviews/${id}`);
  }
}
