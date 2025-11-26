import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeliveryApi, OrderApi } from '../../core/services/api.services';

@Component({
  selector: 'app-delivery-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Delivery Dashboard</h2>
    <div *ngIf="loading">Loading...</div>
    <div *ngIf="error" class="error">{{ error }}</div>

    <ul *ngIf="orders.length">
      <li *ngFor="let o of orders">
        Order #{{ o.id }} — {{ o.status }} — {{ o.deliveryAddress }}
        <button (click)="updateStatus(o, 'OUT_FOR_DELIVERY')" *ngIf="o.status === 'ACCEPTED'">Mark Out for Delivery</button>
        <button (click)="updateStatus(o, 'DELIVERED')" *ngIf="o.status === 'OUT_FOR_DELIVERY'">Mark Delivered</button>
      </li>
    </ul>
    <p *ngIf="!orders.length && !loading">No assigned orders.</p>
  `,
  styles: [`.error { color:red; }`]
})
export class DeliveryDashboardComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  error: string | null = null;

  constructor(private api: DeliveryApi, private orderApi: OrderApi) {}

  ngOnInit(): void {
    this.loading = true;
    this.api.getMyAssignedOrders().subscribe({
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

  updateStatus(order: any, status: 'OUT_FOR_DELIVERY' | 'DELIVERED'): void {
    this.orderApi.updateStatus(order.id, status).subscribe({
      next: updated => {
        order.status = updated.status;
      },
      error: err => {
        this.error = err?.error || 'Failed to update status';
      }
    });
  }
}
