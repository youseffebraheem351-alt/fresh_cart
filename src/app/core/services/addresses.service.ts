import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export type AddressBody = Omit<Address, '_id'>;

/** The saved delivery addresses of the signed-in user. */
@Injectable({ providedIn: 'root' })
export class AddressesService {
  private readonly api = `${environment.baseUrl}/api/v1/addresses`;

  constructor(private http: HttpClient) {}

  list(): Observable<any> {
    return this.http.get(this.api);
  }

  get(id: string): Observable<any> {
    return this.http.get(`${this.api}/${id}`);
  }

  add(body: AddressBody): Observable<any> {
    return this.http.post(this.api, body);
  }

  remove(id: string): Observable<any> {
    return this.http.delete(`${this.api}/${id}`);
  }
}
