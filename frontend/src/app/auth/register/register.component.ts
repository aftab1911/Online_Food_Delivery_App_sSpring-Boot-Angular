import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApi } from '../../core/services/api.services';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-2" style="max-width: 400px;">
      <h3>Sign Up</h3>
      <hr>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div style="margin-bottom: 10px;">
          <label for="registerUsername" style="display: block; margin-bottom: 4px;">Username</label>
          <input
            id="registerUsername"
            type="text"
            formControlName="username"
            autocomplete="username"
            style="width: 100%; padding: 8px; border: 1px solid #ddd;" />
        </div>

        <div style="margin-bottom: 10px;">
          <label for="registerEmail" style="display: block; margin-bottom: 4px;">Email</label>
          <input
            id="registerEmail"
            type="email"
            formControlName="email"
            autocomplete="email"
            style="width: 100%; padding: 8px; border: 1px solid #ddd;" />
        </div>

        <div style="margin-bottom: 10px;">
          <label for="registerPassword" style="display: block; margin-bottom: 4px;">Password</label>
          <input
            id="registerPassword"
            type="password"
            formControlName="password"
            autocomplete="new-password"
            style="width: 100%; padding: 8px; border: 1px solid #ddd;" />
        </div>

        <div *ngIf="message" [style.color]="error ? 'red' : 'green'" style="margin-bottom: 10px;">
          {{ message }}
        </div>

        <button
          type="submit"
          [disabled]="form.invalid || loading"
          style="width: 100%; padding: 10px; background: #28a745; color: white; border: none; cursor: pointer; margin-bottom: 8px;">
          <span *ngIf="!loading">Create Account</span>
          <span *ngIf="loading">Creating account...</span>
        </button>
      </form>

      <div style="margin-top: 8px; font-size: 0.9rem;">
        Already have an account?
        <a routerLink="/login">Sign in</a>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  loading = false;
  message: string | null = null;
  error = false;
  form: FormGroup;

  constructor(private fb: FormBuilder, private api: AuthApi, private router: Router) {
    this.form = this.fb.nonNullable.group({
      username: [''],
      email: [''],
      password: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.message = null;
    this.error = false;
    const body = { ...this.form.getRawValue() };
    this.api.register(body).subscribe({
      next: () => {
        this.loading = false;
        this.error = false;
        this.message = 'Registered successfully! Redirecting to login...';
        setTimeout(() => {
          this.router.navigateByUrl('/login');
        }, 1500);
      },
      error: err => {
        this.loading = false;
        const raw = err?.error;
        if (!raw) {
          this.error = false;
          this.message = 'registration successful';
        } else if (typeof raw === 'string') {
          this.error = true;
          this.message = raw;
        } else if (raw.message) {
          this.error = true;
          this.message = raw.message;
        } else {
          this.error = false;
          this.message = 'registration successful';
        }
      }
    });
  }
}
