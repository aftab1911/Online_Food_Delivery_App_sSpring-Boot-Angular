import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { OrderApi } from '../../core/services/api.services';

@Component({
  selector: 'app-order-track',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container py-2">
      <h3>Track Order</h3>
      <hr>

      <!-- Loading State -->
      <div *ngIf="loading">
        <p>Loading order details...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" style="color: red; margin-bottom: 10px;">
        {{ error }}
      </div>

      <!-- Order Details -->
      <div *ngIf="order && !loading && !error">
        <div style="margin-bottom: 15px;">
          <b>Order ID:</b> #{{ order.id }}
        </div>

        <div style="margin-bottom: 10px;">
          <b>Status:</b> {{ order.status }}
        </div>

        <div style="margin-bottom: 10px;">
          <b>Restaurant:</b> {{ order.restaurant?.name || 'Restaurant' }}
        </div>

        <div style="margin-bottom: 10px;">
          <b>Order placed:</b>
          {{ order.orderDate ? (order.orderDate | date:'medium') : order.createdAt ? (order.createdAt | date:'medium') : 'N/A' }}
        </div>

        <div style="margin-bottom: 10px;">
          <b>Delivery address:</b>
          {{ order.deliveryAddress || 'Address not available' }}
        </div>

        <div style="margin-bottom: 15px;">
          <b>Total amount:</b>
          ₹{{ order.totalAmount | number:'1.2-2' }}
        </div>

        <!-- Ordered Items -->
        <div *ngIf="order.items?.length" style="margin-bottom: 15px;">
          <b>Items:</b>
          <table style="width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.95rem;">
            <tr *ngFor="let it of order.items">
              <td style="padding: 4px 0;">
                <div><b>{{ it.menuItem?.name || 'Item' }}</b></div>
                <div style="color: #666; font-size: 0.85rem;">Qty: {{ it.quantity }} × ₹{{ it.price | number:'1.2-2' }}</div>
              </td>
              <td style="text-align: right; padding: 4px 0; white-space: nowrap;">
                ₹{{ (it.price * it.quantity) | number:'1.2-2' }}
              </td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 15px;">
          <b>Progress:</b>
          <span *ngIf="getCurrentStepIndex() >= 0">
            {{ steps[getCurrentStepIndex()] }}
          </span>
          <span *ngIf="getCurrentStepIndex() < 0">Unknown</span>
        </div>

        <div *ngIf="order.deliveryAgent" style="margin-bottom: 15px;">
          <b>Delivery agent:</b> {{ order.deliveryAgent.name }}
          <div style="font-size: 0.9rem; color: #555;">
            Phone: {{ order.deliveryAgent.phoneNumber || 'Not available' }}
          </div>
        </div>

        <div style="font-size: 0.85rem; color: #666; margin-top: 10px;">
          Note: Status updates may take a few minutes to refresh.
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class OrderTrackComponent implements OnInit {
  order: any;
  loading = false;
  error: string | null = null;

  readonly steps = ['Order Placed', 'Restaurant Accepted', 'Out For Delivery', 'Delivered'];

  constructor(private route: ActivatedRoute, private api: OrderApi) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.loading = true;
    this.api.getOrderById(id).subscribe({
      next: o => {
        this.order = o;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load order';
        this.loading = false;
      }
    });
  }

  getCurrentStepIndex(): number {
    if (!this.order) return -1;
    const map: { [key: string]: number } = {
      PLACED: 0,
      PENDING: 0,
      ACCEPTED: 1,
      PREPARING: 1,
      OUT_FOR_DELIVERY: 2,
      DELIVERED: 3
    };
    return map[this.order.status] ?? -1;
  }

  isStepActive(index: number): boolean {
    return index <= this.getCurrentStepIndex();
  }
}
