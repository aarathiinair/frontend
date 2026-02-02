import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule]
})
export class LoginComponent implements OnInit {
  errorMessage: string | null = null;
  isExchanging: boolean = false;

  constructor(
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const code = params['code'];
      const state = params['state'];

      // If Microsoft sent us a code, exchange it immediately
      if (code && !this.isExchanging) {
        this.isExchanging = true;
        this.authService.exchangeCodeForToken(code, state).subscribe({
          next: (res) => {
            this.authService.saveSession(res.token, res.username);
            this.router.navigate(['/configure'], { replaceUrl: true });
          },
          error: (err) => {
            this.isExchanging = false;
            this.errorMessage = "Token exchange failed. Your session might have expired.";
            console.error(err);
          }
        });
      }

      // Keep your existing logic for manual token/error params if needed
      if (params['token']) {
        this.authService.saveSession(params['token'], params['username']);
        this.router.navigate(['/configure']);
      }
    });
  }

  onSSOLogin(): void {
    this.authService.loginViaSSO();
  }
}