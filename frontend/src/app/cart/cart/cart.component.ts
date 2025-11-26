import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartApi, OrderApi } from '../../core/services/api.services';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container py-2">
      <h3>Your Cart</h3>
      <hr>

      <div *ngIf="loading">
        <p>Loading cart...</p>
      </div>

      <div *ngIf="error" style="color: red;">
        {{ error }}
      </div>

      <div *ngIf="!loading && !error">
        <div *ngIf="!cart?.items?.length" style="text-align: center; margin: 20px 0;">
          <p>Your cart is empty</p>
          <a routerLink="/restaurants" class="btn btn-sm btn-primary">
            Browse Restaurants
          </a>
        </div>

        <div *ngIf="cart?.items?.length">
          <div style="margin-bottom: 20px;">
            <h4>Items ({{ cart.items.length }})</h4>
            <table style="width: 100%; border-collapse: collapse;">
              <tr *ngFor="let item of cart.items">
                <td style="padding: 8px 0;">
                  <div><b>{{ item.menuItem.name }}</b></div>
                  <div style="color: #666;">{{ item.quantity }} x ₹{{ item.price | number:'1.2-2' }}</div>
                </td>
                <td style="text-align: right; padding: 8px 0;">
                  ₹{{ item.price * item.quantity | number:'1.2-2' }}
                </td>
                <td style="text-align: right; padding: 8px 0;">
                  <button (click)="remove(item.id)" style="background: none; border: none; color: red; cursor: pointer;">
                    ×
                  </button>
                </td>
              </tr>
            </table>
          </div>

          <div style="border: 1px solid #ddd; padding: 15px; margin-bottom: 20px;">
            <h4>Order Summary</h4>
            <div style="margin: 10px 0;">
              <div style="display: flex; justify-content: space-between;">
                <span>Item Total:</span>
                <span>₹{{ total | number:'1.2-2' }}</span>
              </div>
              <div style="display: flex; justify-content: space-between; color: green;">
                <span>Delivery:</span>
                <span>FREE</span>
              </div>
              <hr>
              <div style="display: flex; justify-content: space-between; font-weight: bold;">
                <span>Total:</span>
                <span>₹{{ total | number:'1.2-2' }}</span>
              </div>
            </div>

            <button (click)="checkout()" style="width: 100%; padding: 10px; background: #28a745; color: white; border: none; margin-bottom: 10px; cursor: pointer;">
              Proceed to Checkout
            </button>

            <a routerLink="/restaurants" style="display: block; text-align: center; padding: 8px; border: 1px solid #ddd; text-decoration: none; color: #333;">
              Continue Shopping
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CartComponent implements OnInit {
  cart: any;
  loading = false;
  error: string | null = null;
  total = 0;

  constructor(private cartApi: CartApi, private orderApi: OrderApi, private router: Router) {}

  ngOnInit(): void {
    this.load();
  }

  private computeTotal(): void {
    this.total = (this.cart?.items || []).reduce((sum: number, i: any) => sum + i.price * i.quantity, 0);
  }

  load(): void {
    this.loading = true;
    this.cartApi.getMyCart().subscribe({
      next: cart => {
        this.cart = cart;
        this.loading = false;
        this.computeTotal();
      },
      error: err => {
        this.error = err?.error || 'Failed to load cart';
        this.loading = false;
      }
    });
  }

  remove(id: number): void {
    this.cartApi.remove(id).subscribe(() => this.load());
  }

  checkout(): void {
    this.router.navigateByUrl('/checkout');
  }
}
