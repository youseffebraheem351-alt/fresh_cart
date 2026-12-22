import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SignUp } from '../interface/sign-up';
import { Login } from '../interface/login';
import { environment } from '../environment/environment';
import {
  StoredUser,
  clearSession,
  currentToken,
  currentUserId,
  decodeToken,
  isTokenValid,
  readStoredUser,
  saveSession
} from './token.store';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private _HttpClient: HttpClient) { }

  /** The token's claims merged with the details kept from sign-in. */
  decodeduser: any = null;

  /**
   * The stored token, only while it is still valid.
   * A session left over from an old visit is dropped here, before any request goes out,
   * so a returning visitor is a guest instead of hitting "Expired Token".
   */
  private readValidToken(): string | null {
    return currentToken();
  }

  get token(): string | null {
    return this.readValidToken();
  }

  get isLoggedIn(): boolean {
    return this.readValidToken() !== null;
  }

  get userId(): string | null {
    return currentUserId();
  }

  get isAdmin(): boolean {
    const email = this.decodeduser?.email?.toLowerCase();
    const role = this.decodeduser?.role?.toLowerCase();
    return role === 'admin' || email === 'youseffebraheem351@gmail.com';
  }

  registeruser(userdata: SignUp): Observable<any> {
    return this._HttpClient.post(`${environment.baseUrl}/api/v1/auth/signup`, userdata);
  }

  loginuser(Data: Login): Observable<any> {
    return this._HttpClient.post(`${environment.baseUrl}/api/v1/auth/signin`, Data);
  }

  /** Rebuilds the current user from storage. Safe to call on every page load. */
  saveduser(): void {
    const token = this.readValidToken();
    if (!token) {
      this.decodeduser = null;
      return;
    }
    const claims = decodeToken(token) ?? {};
    const savedUser: StoredUser = readStoredUser() ?? {};
    this.decodeduser = { ...claims, ...savedUser };
  }

  saveSession(token: string, user: StoredUser): void {
    saveSession(token, user);
    this.decodeduser = { ...(decodeToken(token) ?? {}), ...user };
  }

  /** Keeps the stored name/phone/email in step after a profile update. */
  updateStoredUser(user: StoredUser): void {
    const token = this.readValidToken();
    if (!token) return;
    const merged: StoredUser = { ...(readStoredUser() ?? {}), ...user };
    saveSession(token, merged);
    this.decodeduser = { ...(decodeToken(token) ?? {}), ...merged };
  }

  /** Drops the stored session quietly. The visitor continues as a guest. */
  clearSession(): void {
    clearSession();
    this.decodeduser = null;
  }

  logout(): void {
    this.clearSession();
  }

  /** Used by the interceptor to decide whether a token is worth attaching. */
  hasValidToken(): boolean {
    return isTokenValid(currentToken());
  }
}
