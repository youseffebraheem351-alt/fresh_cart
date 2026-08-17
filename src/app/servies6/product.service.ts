import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../core/environment/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private _HttpClient:HttpClient) { }

  getallproduct(filters?: { category?: string; brand?: string; sort?: string }):Observable<any>{
    const params: Record<string, string> = {};
    if (filters?.category) params['category'] = filters.category;
    if (filters?.brand) params['brand'] = filters.brand;
    if (filters?.sort) params['sort'] = filters.sort;
    return this._HttpClient.get(`${environment.baseUrl}/api/v1/products`, { params })
  }
}
