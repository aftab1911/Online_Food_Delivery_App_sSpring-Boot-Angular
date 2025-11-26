import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AddressApi, OrderApi } from '../../core/services/api.services';

@Component({
  selector: 'app-order-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-2">
      <h3>Checkout</h3>
      <hr>

      <!-- Loading State -->
      <div *ngIf="loading">
        <p>Loading addresses...</p>
      </div>

      <!-- Checkout Form -->
      <div *ngIf="!loading">
        <!-- Saved Addresses -->
        <div *ngIf="addresses.length" style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 600;">Select saved address</label>
          <select
            [(ngModel)]="selectedAddressId"
            name="selectedAddress"
            (change)="onAddressChange()"
            style="width: 100%; padding: 8px; border: 1px solid #ddd;">
            <option [ngValue]="null">-- Choose a saved address --</option>
            <option *ngFor="let a of addresses" [ngValue]="a.id">
              {{ a.label }} - {{ a.line1 }}, {{ a.city }}
            </option>
          </select>
        </div>

        <!-- Manual Address Entry -->
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 600;">
            {{ addresses.length ? 'Or enter delivery address manually' : 'Enter delivery address' }}
          </label>
          <textarea
            [(ngModel)]="deliveryAddress"
            name="deliveryAddress"
            rows="4"
            placeholder="Enter complete delivery address with landmark..."
            style="width: 100%; padding: 8px; border: 1px solid #ddd; resize: vertical;"></textarea>
          <div style="color: #666; font-size: 0.85rem; margin-top: 4px;">
            Please provide a complete address for accurate delivery.
          </div>
        </div>

        <!-- Success/Error Message -->
        <div *ngIf="message" [style.color]="error ? 'red' : 'green'" style="margin-bottom: 10px;">
          {{ message }}
        </div>

        <!-- Place Order Button -->
        <button
          (click)="placeOrder()"
          [disabled]="placing"
          style="width: 100%; padding: 10px; background: #28a745; color: white; border: none; cursor: pointer;">
          <span *ngIf="!placing">Place Order</span>
          <span *ngIf="placing">Placing order...</span>
        </button>
      </div>
    </div>
  `,
  styles: []
})
export class OrderCheckoutComponent implements OnInit {
  deliveryAddress = '';
  message: string | null = null;
  error = false;
  placing = false;

  addresses: any[] = [];
  selectedAddressId: number | null = null;
  loading = false;

  constructor(private orderApi: OrderApi, private router: Router, private addressApi: AddressApi) {}

  ngOnInit(): void {
    this.loadAddresses();
  }

  private loadAddresses(): void {
    this.loading = true;
    this.addressApi.getMyAddresses().subscribe({
      next: data => {
        this.addresses = data || [];
        this.loading = false;

        const defaultAddr = this.addresses.find(a => a.defaultAddress);
        if (defaultAddr) {
          this.selectedAddressId = defaultAddr.id;
          this.deliveryAddress = this.formatAddress(defaultAddr);
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onAddressChange(): void {
    if (this.selectedAddressId != null) {
      const selected = this.addresses.find(a => a.id === this.selectedAddressId);
      if (selected) {
        this.deliveryAddress = this.formatAddress(selected);
      }
    }
  }

  private formatAddress(a: any): string {
    const parts = [a.line1, a.line2, a.city, a.state, a.postalCode, a.country].filter((p: string) => !!p);
    return parts.join(', ');
  }

  placeOrder(): void {
    this.message = null;
    this.error = false;

    let addr = (this.deliveryAddress || '').trim();

    if (!addr && this.selectedAddressId != null) {
      const selected = this.addresses.find(a => a.id === this.selectedAddressId);
      if (selected) {
        addr = this.formatAddress(selected);
      }
    }

    if (!addr) {
      this.message = 'Please select a saved address or enter a delivery address.';
      this.error = true;
      return;
    }

    this.placing = true;
    this.orderApi.placeOrderFromCart(addr).subscribe({
      next: order => {
        this.placing = false;
        this.error = false;
        this.message = `Order #${order.id} placed successfully! Redirecting...`;
        setTimeout(() => {
          this.router.navigate(['/track', order.id]);
        }, 1500);
      },
      error: err => {
        this.placing = false;
        this.error = true;
        this.message = err?.error || 'Failed to place order';
      }
    });
  }
}
