import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../types/api-response.types';
import { TokenStorageService } from './token-storage.service';
import { CurrentUser } from '../models/current-user.model';
import { SKIP_GLOBAL_ERROR_TOAST } from '../http/http-context-tokens';

export interface LoginItem {
  accessToken: string;
  user: CurrentUser;
}

interface LoginResponseData {
  item: {
    accessToken: string;
    user: CurrentUser;
  };
}

interface MeResponseData {
  item: CurrentUser;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenStorage = inject(TokenStorageService);

  private readonly currentUserSubject = new BehaviorSubject<CurrentUser | null>(
    this.tokenStorage.getUser(),
  );

  readonly currentUser$ = this.currentUserSubject.asObservable();

  login(payload: { email: string; password: string }): Observable<LoginItem> {
    return this.http
      .post<ApiResponse<LoginResponseData>>(
        `${environment.apiBaseUrl}/auth/login`,
        payload,
      )
      .pipe(
        map((response) => {
          const item: LoginItem = {
            accessToken: response.data.item.accessToken,
            user: response.data.item.user,
          };

          this.tokenStorage.setToken(item.accessToken);
          this.tokenStorage.setUser(item.user);
          this.currentUserSubject.next(item.user);

          return item;
        }),
      );
  }

  me(): Observable<CurrentUser | null> {
    const token = this.tokenStorage.getToken();

    if (!token) {
      this.currentUserSubject.next(null);
      return of(null);
    }

    return this.http
      .get<ApiResponse<MeResponseData>>(`${environment.apiBaseUrl}/auth/me`, {
        context: new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST, true),
      })
      .pipe(
        map((response) => response.data.item),
        tap((user) => {
          if (this.tokenStorage.getToken() === token) {
            this.tokenStorage.setUser(user);
            this.currentUserSubject.next(user);
          }
        }),
        catchError((error: unknown) => {
          // ✅ On ne déconnecte QUE si le token est vraiment invalide/expiré (401)
          // Une erreur réseau ou serveur temporaire ne doit PAS déconnecter l'utilisateur
          if (error instanceof HttpErrorResponse && error.status === 401 &&
              this.tokenStorage.getToken() === token) {
            this.logout();
          }
          return of(null);
        }),
      );
  }

  register(payload: {
    email: string;
    password: string;
    name: string;
    phone?: string;
  }): Observable<{ verificationEmailSent: boolean }> {
    const body: Record<string, unknown> = {
      email: payload.email,
      password: payload.password,
      name: payload.name,
    };

    if (payload.phone) {
      body['phone'] = payload.phone;
    }

    return this.http
      .post<ApiResponse<{ item: { verificationEmailSent: boolean } }>>(
        `${environment.apiBaseUrl}/auth/register`,
        body,
      )
      .pipe(map((response) => response.data.item));
  }

  resendVerification(email: string): Observable<string> {
    return this.http
      .post<ApiResponse<unknown>>(
        `${environment.apiBaseUrl}/auth/resend-verification`,
        { email },
      )
      .pipe(map((response) => response.message));
  }

  forgotPassword(email: string): Observable<string> {
    return this.http
      .post<ApiResponse<unknown>>(`${environment.apiBaseUrl}/auth/forgot-password`, { email })
      .pipe(map((response) => response.message));
  }

  resetPassword(token: string, password: string): Observable<string> {
    return this.http
      .post<ApiResponse<unknown>>(`${environment.apiBaseUrl}/auth/reset-password`, { token, password })
      .pipe(map((response) => response.message));
  }

  verifyEmail(token: string): Observable<string> {
    return this.http
      .post<ApiResponse<unknown>>(
        `${environment.apiBaseUrl}/auth/verify-email`,
        { token },
      )
      .pipe(
        map((response) => response.message || 'Email vérifié avec succès.'),
      );
  }

  logout(): void {
    this.tokenStorage.clear();
    this.currentUserSubject.next(null);
  }

  getCurrentUserSnapshot(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.tokenStorage.getToken();
  }

  hasAdminRole(): boolean {
    const user = this.getCurrentUserSnapshot();
    if (!user) return false;
    return user.platformRole === 'ADMIN' || user.platformRole === 'SUPER_ADMIN';
  }

  hasSuperAdminRole(): boolean {
    const user = this.getCurrentUserSnapshot();
    if (!user) return false;
    return user.platformRole === 'SUPER_ADMIN';
  }
}
