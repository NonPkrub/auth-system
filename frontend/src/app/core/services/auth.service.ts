import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { Observable, tap } from "rxjs";
import { environment } from "../../../environments/environment";
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from "../../shared/models/user.model";

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  register(payload: RegisterRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/auth/register`,
      payload,
    );
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/login`, payload)
      .pipe(
        tap((res) => {
          localStorage.setItem("token", res.token);
          localStorage.setItem("username", res.username);
        }),
      );
  }

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user/me`);
  }

  logout(): void {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    this.router.navigate(["/auth"]);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  getToken(): string | null {
    return localStorage.getItem("token");
  }
  getUsername(): string | null {
    return localStorage.getItem("username");
  }
}
