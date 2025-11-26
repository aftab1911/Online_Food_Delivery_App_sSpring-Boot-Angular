import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddressApi } from '../../core/services/api.services';

@Component({
  selector: 'app-address',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-2" style="max-width: 700px;">
      <h3>My Addresses</h3>
      <hr>

      <div *ngIf="loading">
        <p>Loading addresses...</p>
      </div>

      <div *ngIf="error" style="color: red; margin-bottom: 10px;">
        {{ error }}
      </div>

      <!-- Address list -->
      <div *ngIf="!loading">
        <div *ngIf="addresses.length; else noAddrs">
          <div *ngFor="let a of addresses" style="border: 1px solid #ddd; padding: 10px; margin-bottom: 8px;">
            <div style="margin-bottom: 4px;">
              <b>{{ a.label }}</b>
              <span *ngIf="a.defaultAddress" style="font-size: 0.8rem; color: green; margin-left: 6px;">(Default)</span>
            </div>
            <div style="font-size: 0.9rem; color: #444;">
              {{ a.line1 }} {{ a.line2 }}
              <br />
              {{ a.city }}, {{ a.state }} {{ a.postalCode }} {{ a.country }}
            </div>
            <div style="margin-top: 6px;">
              <button type="button" (click)="edit(a)" style="padding: 4px 10px; margin-right: 6px; border: 1px solid #007bff; background: #007bff; color: #fff; cursor: pointer; font-size: 0.85rem;">
                Edit
              </button>
              <button type="button" (click)="remove(a.id)" style="padding: 4px 10px; border: 1px solid #dc3545; background: #fff; color: #dc3545; cursor: pointer; font-size: 0.85rem;">
                Delete
              </button>
            </div>
          </div>
        </div>

        <ng-template #noAddrs>
          <p style="margin: 15px 0;">No addresses saved.</p>
        </ng-template>

        <!-- Add / Edit form -->
        <h4 style="margin-top: 15px;">{{ editing ? 'Edit Address' : 'Add Address' }}</h4>
        <form (ngSubmit)="save()" style="margin-top: 8px; max-width: 380px;">
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">Label</label>
            <input [(ngModel)]="form.label" name="label" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">Line 1</label>
            <input [(ngModel)]="form.line1" name="line1" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">Line 2</label>
            <input [(ngModel)]="form.line2" name="line2" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">City</label>
            <input [(ngModel)]="form.city" name="city" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">State</label>
            <input [(ngModel)]="form.state" name="state" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">Postal Code</label>
            <input [(ngModel)]="form.postalCode" name="postalCode" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 8px;">
            <label style="display: block; margin-bottom: 3px; font-size: 0.9rem;">Country</label>
            <input [(ngModel)]="form.country" name="country" style="width: 100%; padding: 6px; border: 1px solid #ddd;" />
          </div>
          <div style="margin-bottom: 10px; font-size: 0.9rem;">
            <label>
              <input type="checkbox" [(ngModel)]="form.defaultAddress" name="defaultAddress" />
              Set as default address
            </label>
          </div>
          <button type="submit" style="padding: 8px 14px; background: #28a745; color: white; border: none; cursor: pointer; font-size: 0.9rem;">
            {{ editing ? 'Update' : 'Create' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class AddressComponent implements OnInit {
  addresses: any[] = [];
  loading = false;
  error: string | null = null;
  editing = false;
  editingId: number | null = null;

  form: any = {
    label: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    defaultAddress: false
  };

  constructor(private api: AddressApi) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getMyAddresses().subscribe({
      next: data => {
        this.addresses = data;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load addresses';
        this.loading = false;
      }
    });
  }

  edit(a: any): void {
    this.editing = true;
    this.editingId = a.id;
    this.form = { ...a };
  }

  remove(id: number): void {
    this.api.deleteAddress(id).subscribe(() => this.load());
  }

  save(): void {
    if (this.editing && this.editingId != null) {
      this.api.updateAddress(this.editingId, this.form).subscribe(() => {
        this.editing = false;
        this.editingId = null;
        this.resetForm();
        this.load();
      });
    } else {
      this.api.createAddress(this.form).subscribe(() => {
        this.resetForm();
        this.load();
      });
    }
  }

  private resetForm(): void {
    this.form = {
      label: '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
      defaultAddress: false
    };
  }
}
