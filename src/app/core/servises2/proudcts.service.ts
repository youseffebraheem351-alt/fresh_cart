import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

/** Filters the products endpoint understands. */
export interface ProductQuery {
  page?: number;
  limit?: number;
  sort?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class ProudctsService {

  constructor(private _HttpClient: HttpClient) { }

  /** One page of products, filtered and sorted by the API itself. */
  getallproducts(query: ProductQuery = {}): Observable<any> {
    let params = new HttpParams();
    if (query.page) params = params.set('page', query.page);
    if (query.limit) params = params.set('limit', query.limit);
    if (query.sort) params = params.set('sort', query.sort);
    if (query.category) params = params.set('category', query.category);
    if (query.subcategory) params = params.set('subcategory', query.subcategory);
    if (query.brand) params = params.set('brand', query.brand);
    if (query.minPrice != null) params = params.set('price[gte]', query.minPrice);
    if (query.maxPrice != null) params = params.set('price[lte]', query.maxPrice);

    return this._HttpClient.get(`${environment.baseUrl}/api/v1/products`, { params });
  }

  productdetails(id: string | null): Observable<any> {
    return this._HttpClient.get(`${environment.baseUrl}/api/v1/products/${id}`);
  }
}
