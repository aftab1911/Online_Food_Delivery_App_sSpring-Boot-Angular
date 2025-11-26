import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileApi } from '../../core/services/api.services';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-2" style="max-width: 600px;">
      <h3>My Profile</h3>
      <hr>

      <div *ngIf="loading">
        <p>Loading profile...</p>
      </div>

      <div *ngIf="error" style="color: red; margin-bottom: 15px;">
        {{ error }}
      </div>

      <div *ngIf="!loading">
        <!-- Read-only view -->
        <div *ngIf="!editing" style="margin-bottom: 15px;">
          <div style="margin-bottom: 8px;">
            <b>Username:</b>
            <div>{{ profile?.username }}</div>
          </div>

          <div style="margin-bottom: 8px;">
            <b>Email:</b>
            <div>{{ profile?.email }}</div>
          </div>

          <div style="margin-bottom: 8px;">
            <b>Full Name:</b>
            <div>{{ fullName || '-' }}</div>
          </div>

          <div style="margin-bottom: 12px;">
            <b>Phone Number:</b>
            <div>{{ phone || '-' }}</div>
          </div>

          <button
            type="button"
            (click)="editing = true"
            style="padding: 8px 14px; background: #007bff; color: white; border: none; cursor: pointer;">
            Edit Profile
          </button>
        </div>

        <!-- Edit form -->
        <form *ngIf="editing" (ngSubmit)="save()">
          <!-- Username -->
          <div style="margin-bottom: 12px;">
            <label style="display: block; margin-bottom: 4px; font-weight: 600;">Username</label>
            <input
              type="text"
              [value]="profile?.username"
              disabled
              style="width: 100%; padding: 8px; border: 1px solid #ddd;">
            <div style="color: #666; font-size: 0.85rem; margin-top: 3px;">
              Username cannot be changed.
            </div>
          </div>

          <!-- Email -->
          <div style="margin-bottom: 12px;">
            <label style="display: block; margin-bottom: 4px; font-weight: 600;">Email</label>
            <input
              type="email"
              [value]="profile?.email"
              disabled
              style="width: 100%; padding: 8px; border: 1px solid #ddd;">
            <div style="color: #666; font-size: 0.85rem; margin-top: 3px;">
              Email cannot be changed.
            </div>
          </div>

          <!-- Full Name -->
          <div style="margin-bottom: 12px;">
            <label for="fullName" style="display: block; margin-bottom: 4px; font-weight: 600;">Full Name</label>
            <input
              type="text"
              id="fullName"
              [(ngModel)]="fullName"
              name="fullName"
              placeholder="Your full name"
              style="width: 100%; padding: 8px; border: 1px solid #ddd;">
          </div>

          <!-- Phone -->
          <div style="margin-bottom: 12px;">
            <label for="phone" style="display: block; margin-bottom: 4px; font-weight: 600;">Phone Number</label>
            <input
              type="tel"
              id="phone"
              [(ngModel)]="phone"
              name="phone"
              placeholder="Your phone number"
              style="width: 100%; padding: 8px; border: 1px solid #ddd;">
          </div>

          <!-- Success Message -->
          <div *ngIf="message" style="color: green; margin-bottom: 10px;">
            {{ message }}
          </div>

          <!-- Save Button -->
          <button
            type="submit"
            [disabled]="saving"
            style="width: 100%; padding: 10px; background: #007bff; color: white; border: none; cursor: pointer;">
            <span *ngIf="!saving">Save Changes</span>
            <span *ngIf="saving">Saving...</span>
          </button>
          <button
            type="button"
            (click)="editing = false"
            [disabled]="saving"
            style="width: 100%; margin-top: 8px; padding: 8px; border: 1px solid #ddd; background: #f8f9fa; cursor: pointer;">
            Cancel
          </button>
        </form>

        <div style="margin-top: 15px; font-size: 0.85rem; color: #666;">
          Your account is secure. Contact support if you need to change your email or username.
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ProfileComponent implements OnInit {
  profile: any;
  fullName = '';
  phone = '';
  loading = false;
  saving = false;
  error: string | null = null;
  message: string | null = null;
  editing = false;

  constructor(private api: ProfileApi) {}

  ngOnInit(): void {
    this.loading = true;
    this.api.getProfile().subscribe({
      next: p => {
        this.profile = p;
        this.fullName = p.fullName || '';
        this.phone = p.phone || '';
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load profile';
        this.loading = false;
      }
    });
  }

  save(): void {
    this.message = null;
    this.saving = true;
    this.api.updateProfile(this.fullName, this.phone).subscribe({
      next: p => {
        this.profile = p;
        this.saving = false;
        this.message = 'Profile updated successfully!';
        this.editing = false;
        setTimeout(() => {
          this.message = null;
        }, 3000);
      },
      error: err => {
        this.saving = false;
        this.error = err?.error || 'Failed to update profile';
      }
    });
  }
}
