import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { Observable } from 'rxjs';
import { SignUp } from '../interface/sign-up';
import { Login } from '../interface/login';
import { environment } from '../environment/environment';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly platformId = inject(PLATFORM_ID);

  constructor(private _HttpClient:HttpClient) { }
  decodeduser:any

  get isLoggedIn(): boolean {
    return isPlatformBrowser(this.platformId) && !!localStorage.getItem('token');
  }

  get isAdmin(): boolean {
    const email = this.decodeduser?.email?.toLowerCase();
    const role = this.decodeduser?.role?.toLowerCase();
    return role === 'admin' || email === 'youseffebraheem351@gmail.com';
  }

  registeruser(userdata:SignUp):Observable<any>{
    return this._HttpClient.post(`${environment.baseUrl}/api/v1/auth/signup` , userdata)
  }

  loginuser(Data:Login):Observable<any>{
    return this._HttpClient.post(`${environment.baseUrl}/api/v1/auth/signin` ,Data)
  }

  saveduser():void{
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('auth-user');
      this.decodeduser = token ? {
        ...jwtDecode<any>(token),
        ...(savedUser ? JSON.parse(savedUser) : {})
      } : null;
    }
  }

  saveSession(token: string, user: any): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
      localStorage.setItem('auth-user', JSON.stringify({
        name: user?.name,
        email: user?.email,
        role: user?.role
      }));
    }
    this.decodeduser = { ...jwtDecode<any>(token), ...user };
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('auth-user');
    }
    this.decodeduser = null;
  }
}
