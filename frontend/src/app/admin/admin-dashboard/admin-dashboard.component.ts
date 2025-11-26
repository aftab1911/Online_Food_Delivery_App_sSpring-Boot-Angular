import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApi, DeliveryApi, OrderApi } from '../../core/services/api.services';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Admin Dashboard</h2>
    <div *ngIf="loading">Loading analytics...</div>
    <div *ngIf="error" class="error">{{ error }}</div>

    <section *ngIf="summary && !loading" class="summary-grid">
      <article class="card">
        <h3>Total Orders</h3>
        <p>{{ summary.totalOrders }}</p>
      </article>
      <article class="card">
        <h3>Total Revenue</h3>
        <p>₹ {{ summary.totalRevenue | number: '1.2-2' }}</p>
      </article>
      <article class="card">
        <h3>Restaurants with Orders</h3>
        <p>{{ summary.totalRestaurants }}</p>
      </article>
    </section>

    <section *ngIf="topRestaurants.length" class="top-restaurants">
      <h3>Top Restaurants (by revenue)</h3>
      <table>
        <tr>
          <th>Name</th>
          <th>Orders</th>
          <th>Total Revenue</th>
        </tr>
        <tr *ngFor="let r of topRestaurants">
          <td>{{ r.name }}</td>
          <td>{{ r.orderCount }}</td>
          <td>₹ {{ r.totalRevenue | number: '1.2-2' }}</td>
        </tr>
      </table>
    </section>

    <section class="orders-section">
      <h3>All Orders</h3>
      <div *ngIf="ordersLoading">Loading orders...</div>

      <table *ngIf="orders.length" class="orders-table">
        <tr>
          <th>ID</th>
          <th>Customer</th>
          <th>Restaurant</th>
          <th>Status</th>
          <th>Total</th>
          <th>Assigned Agent</th>
          <th>Assign To</th>
        </tr>
        <tr *ngFor="let o of orders">
          <td>{{ o.id }}</td>
          <td>{{ o.customer?.username }}</td>
          <td>{{ o.restaurant?.name }}</td>
          <td>
            <select [(ngModel)]="o._nextStatus">
              <option *ngFor="let status of statusOptions" [ngValue]="status">{{ status }}</option>
            </select>
            <button (click)="updateStatus(o)">Update</button>
          </td>
          <td>₹ {{ o.totalAmount | number: '1.2-2' }}</td>
          <td>{{ o.deliveryAgent?.name || o.deliveryAgent?.user?.username || 'Unassigned' }}</td>
          <td>
            <select [(ngModel)]="o._selectedAgentId">
              <option [ngValue]="null">-- Select Agent --</option>
              <option *ngFor="let a of agents" [ngValue]="a.id">
                {{ a.name || a.user?.username }}
              </option>
            </select>
            <button (click)="assignOrder(o)">Assign</button>
          </td>
        </tr>
      </table>

      <p *ngIf="!orders.length && !ordersLoading">No orders yet.</p>
    </section>
  `,
  styles: [
    `.error { color: red; }
     .summary-grid { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
     .card { border: 1px solid #ddd; padding: 0.75rem 1rem; border-radius: 4px; min-width: 180px; }
     table { border-collapse: collapse; width: 100%; max-width: 900px; }
     th, td { border: 1px solid #ddd; padding: 0.5rem; text-align: left; }
     .orders-section { margin-top: 2rem; }
     .orders-table select { min-width: 140px; margin-right: 0.5rem; }`
  ]
})
export class AdminDashboardComponent implements OnInit {
  loading = false;
  error: string | null = null;
  summary: any;
  topRestaurants: any[] = [];

  ordersLoading = false;
  orders: any[] = [];
  agents: any[] = [];
  readonly statusOptions: OrderStatus[] = ['PLACED', 'ACCEPTED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

  constructor(
    private adminApi: AdminApi,
    private orderApi: OrderApi,
    private deliveryApi: DeliveryApi
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.adminApi.getSummary().subscribe({
      next: s => {
        this.summary = s;
        this.loading = false;
      },
      error: err => {
        this.error = this.toErrorMessage(err, 'Failed to load summary');
        this.loading = false;
      }
    });

    this.adminApi.getTopRestaurants().subscribe({
      next: data => {
        this.topRestaurants = data;
      },
      error: err => {
        if (!this.error) {
          this.error = err?.error || 'Failed to load top restaurants';
        }
      }
    });

    this.loadOrdersAndAgents();
  }

  private loadOrdersAndAgents(): void {
    this.ordersLoading = true;
    this.orderApi.getAllAdminOrders().subscribe({
      next: data => {
        this.orders = data;
        this.ordersLoading = false;
      },
      error: err => {
        this.error = this.toErrorMessage(err, 'Failed to load orders');
        this.ordersLoading = false;
      }
    });

    this.deliveryApi.getAgents().subscribe({
      next: list => {
        this.agents = list;
      },
      error: err => {
        if (!this.error) {
          this.error = this.toErrorMessage(err, 'Failed to load delivery agents');
        }
      }
    });
  }

  assignOrder(order: any): void {
    const agentId = order._selectedAgentId;
    if (!agentId) {
      this.error = 'Please select a delivery agent';
      return;
    }

    this.deliveryApi.assignOrder(order.id, agentId).subscribe({
      next: updated => {
        order.deliveryAgent = updated.deliveryAgent;
      },
      error: err => {
        this.error = this.toErrorMessage(err, 'Failed to assign order');
      }
    });
  }

  updateStatus(order: any): void {
    const status = order._nextStatus || order.status;
    this.orderApi.updateStatus(order.id, status).subscribe({
      next: updated => {
        order.status = updated.status;
      },
      error: err => {
        this.error = this.toErrorMessage(err, 'Failed to update status');
      }
    });
  }

  private toErrorMessage(err: any, fallback: string): string {
    const candidate = err?.error;
    if (!candidate) return fallback;
    if (typeof candidate === 'string') return candidate;
    if (candidate.message) return candidate.message;
    try {
      return JSON.stringify(candidate);
    } catch {
      return fallback;
    }
  }
}

type OrderStatus = 'PLACED' | 'ACCEPTED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
