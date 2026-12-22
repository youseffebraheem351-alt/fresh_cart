import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

export interface UpdateProfileBody {
  name?: string;
  email?: string;
  phone?: string;
}

export interface ChangePasswordBody {
  currentPassword: string;
  password: string;
  rePassword: string;
}

/** Account endpoints: token check, profile update, password, password recovery. */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly api = `${environment.baseUrl}/api/v1`;

  constructor(private http: HttpClient) {}

  /** Confirms with the API that the stored token is still accepted. */
  verifyToken(): Observable<any> {
    return this.http.get(`${this.api}/auth/verifyToken`);
  }

  updateMe(body: UpdateProfileBody): Observable<any> {
    return this.http.put(`${this.api}/users/updateMe/`, body);
  }

  changeMyPassword(body: ChangePasswordBody): Observable<any> {
    return this.http.put(`${this.api}/users/changeMyPassword`, body);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.api}/auth/forgotPasswords`, { email });
  }

  verifyResetCode(resetCode: string): Observable<any> {
    return this.http.post(`${this.api}/auth/verifyResetCode`, { resetCode });
  }

  resetPassword(email: string, newPassword: string): Observable<any> {
    return this.http.put(`${this.api}/auth/resetPassword`, { email, newPassword });
  }
}
