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

  /**
   * The stored token, only while it is still valid.
   * A session left over from an old visit is dropped here, before any request goes out,
   * so a returning visitor is a guest instead of hitting "Expired Token".
   */
  private readValidToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    let token: string | null = null;
    try {
      token = localStorage.getItem('token');
    } catch {
      return null;
    }
    if (!token) return null;

    try {
      const exp = jwtDecode<any>(token)?.exp;
      if (typeof exp === 'number' && exp * 1000 <= Date.now()) {
        this.clearSession();
        return null;
      }
    } catch {
      // Not a readable token: treat it as stale.
      this.clearSession();
      return null;
    }
    return token;
  }

  get isLoggedIn(): boolean {
    return this.readValidToken() !== null;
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
    const token = this.readValidToken();
    if (!token) {
      this.decodeduser = null;
      return;
    }
    let savedUser: any = null;
    try {
      const raw = localStorage.getItem('auth-user');
      savedUser = raw ? JSON.parse(raw) : null;
    } catch {
      savedUser = null;
    }
    this.decodeduser = { ...jwtDecode<any>(token), ...(savedUser || {}) };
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

  /** Drops the stored session quietly. The visitor continues as a guest. */
  clearSession(): void {
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('auth-user');
        sessionStorage.removeItem('token');
      } catch {
        /* storage unavailable */
      }
    }
    this.decodeduser = null;
  }

  logout(): void {
    this.clearSession();
  }
}
