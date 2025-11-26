import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { clearToken } from './core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'Foodies';
  mobileMenuOpen = false;

  constructor(private router: Router) {}

  ngOnInit() {
    // Close mobile menu when route changes
    this.router.events.subscribe(() => {
      this.mobileMenuOpen = false;
      const nav = document.getElementById('mainNav');
      if (nav) {
        nav.classList.remove('show');
      }
    });
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    const nav = document.getElementById('mainNav');
    if (nav) {
      nav.classList.toggle('show');
    }
  }

  get isLoggedIn(): boolean {
    return !!this.getToken();
  }

  get isAdmin(): boolean {
    return this.getRoles().includes('ROLE_ADMIN');
  }

  get isDeliveryAgent(): boolean {
    return this.getRoles().includes('ROLE_DELIVERY_AGENT');
  }

  logout(): void {
    clearToken();
    this.router.navigateByUrl('/login');
  }

  private getToken(): string | null {
    return localStorage.getItem('ofos_token');
  }

  private getRoles(): string[] {
    const token = this.getToken();
    if (!token) return [];
    try {
      const payloadPart = token.split('.')[1];
      const json = atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'));
      const payload = JSON.parse(json);
      const claim = payload.role || payload.authorities || [];

      if (Array.isArray(claim)) {
        return claim
          .map((c: any) => typeof c === 'string' ? c : c.authority)
          .filter((v: any) => !!v);
      }

      if (typeof claim === 'string') {
        return [claim];
      }

      if (claim && typeof claim === 'object' && claim.authority) {
        return [claim.authority];
      }
    } catch {
      // ignore parse errors and treat as no roles
    }
    return [];
  }
}
