import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';


@Injectable({
  providedIn: 'root'
})
export class ProudctsService {

  constructor(private _HttpClient:HttpClient) { }

  getallproducts(filters?: { category?: string; brand?: string }):Observable <any>{
    const params: Record<string, string> = {};
    if (filters?.category) params['category'] = filters.category;
    if (filters?.brand) params['brand'] = filters.brand;
    return this._HttpClient.get(`${environment.baseUrl}/api/v1/products`, { params })

  }
  
  productdetails(id:string |null):Observable<any>{
    return this._HttpClient.get(`${environment.baseUrl}/api/v1/products/${id}`)
  }


}
