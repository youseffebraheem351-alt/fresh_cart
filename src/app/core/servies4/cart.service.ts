import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../environment/environment';


@Injectable({
  providedIn: 'root'
})
export class CartService {

  cartcount:BehaviorSubject<number>=new BehaviorSubject(0)
  headers: any = {
    // No localStorage on the server: prerendering must not touch it here.
    token: typeof window !== 'undefined' ? localStorage.getItem("token") : null
  }

  
  constructor(private http:HttpClient) { }

  setCartCount(value: number): void {
    this.cartcount.next(Number.isFinite(value) ? value : 0);
  }

  syncCartCount(response: any): void {
    const nextCount = Number(response?.numOfCartItems ?? response?.data?.numOfCartItems ?? response?.count ?? this.cartcount.value ?? 0);
    this.setCartCount(nextCount);
  }


  addCarts(productId:string):Observable<any>{
    return this.http.post(environment.baseUrl + '/api/v1/cart',{productId},{
      headers:{
      ...this.headers
      }
    }).pipe(
      tap((response:any) => this.syncCartCount(response))
    )
  }

  updateCarts(productId:string , count:number):Observable<any>{
    return this.http.put(environment.baseUrl + '/api/v1/cart/'+ productId ,{count},{
      headers:{
        ...this.headers
      }
    }).pipe(
      tap((response:any) => this.syncCartCount(response))
    )
  }


  deleteItem(productId:string):Observable<any>{
 return this.http.delete(environment.baseUrl +'/api/v1/cart/'+ productId,{
  headers:{
    ...this.headers
  }
 } ).pipe(
   tap((response:any) => this.syncCartCount(response))
 )
  }


  clearCarts():Observable<any>{
    return this.http.delete(environment.baseUrl +'/api/v1/cart/',{
     headers:{
       ...this.headers
     }
    } ).pipe(
      tap((response:any) => this.syncCartCount(response))
    )
     }

     getUserCarts():Observable<any>{
      return this.http.get(environment.baseUrl +'/api/v1/cart/',{
       headers:{
         ...this.headers
       }
      }).pipe(
        tap((response:any) => this.syncCartCount(response))
      )
       }
  
}
