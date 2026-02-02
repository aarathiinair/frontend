import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private router: Router) { }

  loginViaSSO(): void {
    this.http.get<any>(`${this.apiUrl}/auth/login`).subscribe({
      next: (res) => {
        // The 'flow' contains the 'state' and 'code_verifier' needed for PKCE
        sessionStorage.setItem('msal_flow', JSON.stringify(res.flow));
        window.location.href = res.auth_url;
      },
      error: (err) => console.error('Could not initiate SSO login', err)
    });
  }

  exchangeCodeForToken(code: string, state: string) {
    const flowStr = sessionStorage.getItem('msal_flow');
    const flow = flowStr ? JSON.parse(flowStr) : null;

    // We send the code and the state back to the server
    return this.http.post<any>(`${this.apiUrl}/auth/exchange`, {
      code: code,
      state: state, // <--- Add this to the payload
      flow: flow
    });
  }

  saveSession(token: string, username: string): void {
    localStorage.setItem('access_token', token);
    sessionStorage.setItem('current_user_name', username);
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUserName(): string | null {
    return sessionStorage.getItem("current_user_name");
  }

  logout(): void {
    localStorage.removeItem('access_token');
    sessionStorage.removeItem('current_user_name');
    sessionStorage.removeItem('msal_flow');
    this.router.navigate(['/login']);
  }
}