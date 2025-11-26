import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderApi } from '../../core/services/api.services';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container py-2">
      <h3>Order History</h3>
      <hr>

      <div *ngIf="loading">
        <p>Loading orders...</p>
      </div>

      <div *ngIf="error" style="color: red;">
        {{ error }}
      </div>

      <div *ngIf="!loading && !error">
        <div *ngIf="orders.length === 0" style="text-align: center; margin: 20px 0;">
          <p>No orders yet</p>
          <a routerLink="/restaurants" style="display: inline-block; padding: 5px 10px; background: #007bff; color: white; text-decoration: none; border-radius: 3px;">
            Browse Restaurants
          </a>
        </div>

        <div *ngIf="orders.length > 0">
          <div *ngFor="let o of orders" style="border: 1px solid #ddd; padding: 15px; margin-bottom: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: bold;">Order #{{ o.id }}</div>
                <div style="color: #666; font-size: 0.9em;">
                  {{ o.orderDate ? (o.orderDate | date:'medium') : 'N/A' }}
                </div>
              </div>
              <span [style.background]="getStatusColor(o.status)" 
                    style="padding: 2px 8px; border-radius: 3px; font-size: 0.8em; color: white;">
                {{ o.status }}
              </span>
            </div>
            <div style="margin-top: 10px;">
              <div style="color: #666; font-size: 0.9em; margin-bottom: 5px;">
                {{ o.deliveryAddress || 'No address' }}
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: bold;">₹{{ o.totalAmount | number:'1.2-2' }}</span>
                <a [routerLink]="['/track', o.id]" style="padding: 3px 10px; border: 1px solid #007bff; color: #007bff; text-decoration: none; border-radius: 3px; font-size: 0.9em;">
                  Track
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class OrderHistoryComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  error: string | null = null;

  constructor(private api: OrderApi) {}

  ngOnInit(): void {
    this.loading = true;
    this.api.getMyOrders().subscribe({
      next: data => {
        this.orders = data;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load orders';
        this.loading = false;
      }
    });
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'PENDING': return '#ffc107';
      case 'PREPARING': return '#17a2b8';
      case 'OUT_FOR_DELIVERY': return '#007bff';
      case 'DELIVERED': return '#28a745';
      case 'CANCELLED': return '#dc3545';
      default: return '#6c757d';
    }
  }
}
