import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApi } from '../../core/services/api.services';
import { saveToken } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-2" style="max-width: 400px;">
      <h3>Login</h3>
      <hr>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div style="margin-bottom: 10px;">
          <label for="loginUsername" style="display: block; margin-bottom: 4px;">Username</label>
          <input
            id="loginUsername"
            type="text"
            formControlName="username"
            autocomplete="username"
            style="width: 100%; padding: 8px; border: 1px solid #ddd;" />
        </div>

        <div style="margin-bottom: 10px;">
          <label for="loginPassword" style="display: block; margin-bottom: 4px;">Password</label>
          <input
            id="loginPassword"
            type="password"
            formControlName="password"
            autocomplete="current-password"
            style="width: 100%; padding: 8px; border: 1px solid #ddd;" />
        </div>

        <div *ngIf="error" style="color: red; margin-bottom: 10px;">
          {{ error }}
        </div>

        <button
          type="submit"
          [disabled]="form.invalid || loading"
          style="width: 100%; padding: 10px; background: #007bff; color: white; border: none; cursor: pointer; margin-bottom: 8px;">
          <span *ngIf="!loading">Sign In</span>
          <span *ngIf="loading">Signing in...</span>
        </button>
      </form>

      <div style="margin-top: 8px; font-size: 0.9rem;">
        Don't have an account?
        <a routerLink="/register">Sign up</a>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  loading = false;
  error: string | null = null;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private api: AuthApi,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      username: [''],
      password: ['']
    });
  }

  private isDeliveryAgent(token: string): boolean {
    try {
      console.log('Token:', token);
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('Token payload:', payload);
      
      // Get the roles array from the payload (check both 'role' and 'roles' for compatibility)
      const roles = payload.role || payload.roles || [];
      console.log('User roles/authorities:', roles);
      
      // Handle case where roles is an array of objects with 'authority' property
      const isAgent = roles.some((role: any) => {
        if (typeof role === 'string') {
          return role === 'ROLE_DELIVERY_AGENT';
        } else if (role && typeof role === 'object') {
          // Handle both 'authority' and 'role' properties
          const authority = role.authority || role.role;
          return authority === 'ROLE_DELIVERY_AGENT';
        }
        return false;
      });
      
      console.log('Is delivery agent:', isAgent);
      return isAgent;
    } catch (error) {
      console.error('Error checking delivery agent role:', error);
      return false;
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = null;
    console.log('Attempting login...');

    this.api.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        console.log('Login successful, saving token...');
        saveToken(res.token);
        this.loading = false;
        
        // Check if user is a delivery agent
        const isAgent = this.isDeliveryAgent(res.token);
        console.log('Is delivery agent after login:', isAgent);
        
        if (isAgent) {
          console.log('Redirecting to delivery dashboard...');
          this.router.navigate(['/delivery']).then(success => {
            console.log('Navigation to /delivery successful:', success);
            if (!success) {
              console.error('Failed to navigate to /delivery, redirecting to /restaurants');
              this.router.navigate(['/restaurants']);
            }
          });
        } else {
          console.log('Redirecting to restaurants...');
          this.router.navigate(['/restaurants']);
        }
      },
      error: (err) => {
        this.loading = false;
        const errorMsg = err?.error?.message || 'Login failed';
        console.error('Login error:', errorMsg, err);
        this.error = errorMsg;
      }
    });
  }
}
