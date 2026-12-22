import { Injectable } from '@angular/core';
import { environment } from '../core/environment/environment';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class BrandService {
  private readonly api = `${environment.baseUrl}/api/v1`;

  constructor(private _HttpClient: HttpClient) { }

  getAllBrands(page?: number, limit?: number): Observable<any> {
    let params = new HttpParams();
    if (page) params = params.set('page', page);
    if (limit) params = params.set('limit', limit);
    return this._HttpClient.get(`${this.api}/brands`, { params });
  }

  getBrandsId(id: string): Observable<any> {
    return this._HttpClient.get(`${this.api}/brands/${id}`);
  }
}
