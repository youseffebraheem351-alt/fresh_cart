import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../core/environment/environment';

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {

  private readonly api = `${environment.baseUrl}/api/v1`;

  constructor(private _HttpClient: HttpClient) { }

  getallcategrios(page?: number, limit?: number): Observable<any> {
    let params = new HttpParams();
    if (page) params = params.set('page', page);
    if (limit) params = params.set('limit', limit);
    return this._HttpClient.get(`${this.api}/categories`, { params });
  }

  getCategoriesId(id: string): Observable<any> {
    return this._HttpClient.get(`${this.api}/categories/${id}`);
  }

  /** The subcategories that belong to one category. */
  getSubcategoriesOnCategory(categoryId: string): Observable<any> {
    return this._HttpClient.get(`${this.api}/categories/${categoryId}/subcategories`);
  }

  /** The subcategories that belong to one category (the nested route answers empty). */
  getSubcategoriesOfCategory(categoryId: string): Observable<any> {
    const params = new HttpParams().set('category', categoryId).set('limit', 60);
    return this._HttpClient.get(`${this.api}/subcategories`, { params });
  }

  getAllSubcategories(page?: number, limit?: number): Observable<any> {
    let params = new HttpParams();
    if (page) params = params.set('page', page);
    if (limit) params = params.set('limit', limit);
    return this._HttpClient.get(`${this.api}/subcategories`, { params });
  }

  getSubcategory(id: string): Observable<any> {
    return this._HttpClient.get(`${this.api}/subcategories/${id}`);
  }
}
