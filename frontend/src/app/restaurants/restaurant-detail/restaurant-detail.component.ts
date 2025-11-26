import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MenuApi, RestaurantApi, CartApi } from '../../core/services/api.services';

@Component({
  selector: 'app-restaurant-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Restaurant Header -->
    <div *ngIf="restaurant" style="background: #f8f9fa; padding: 20px 0; border-bottom: 1px solid #ddd;">
      <div style="max-width: 1200px; margin: 0 auto; padding: 0 15px;">
        <h1 style="margin: 0 0 10px 0; font-size: 1.8rem;">{{ restaurant.name }}</h1>
        <div style="color: #666; margin-bottom: 5px;">{{ restaurant.cuisine || 'Various' }}</div>
        <div style="color: #666; font-size: 0.9rem; margin-bottom: 5px;">{{ restaurant.address || 'Location not available' }}</div>
        <div *ngIf="restaurant.rating" style="color: #666; font-size: 0.9rem;">
          Rating: {{ restaurant.rating }}
        </div>
      </div>
    </div>

    <div style="max-width: 1200px; margin: 20px auto; padding: 0 15px;">
      <h2 style="margin: 0 0 15px 0; font-size: 1.5rem;">Menu</h2>

      <!-- Loading State -->
      <div *ngIf="loading" style="text-align: center; padding: 40px 0;">
        <div>Loading menu...</div>
      </div>

      <!-- Error State -->
      <div *ngIf="error" style="background: #ffebee; color: #c62828; padding: 12px; margin-bottom: 15px;">
        {{ error }}
      </div>

      <!-- No Menu Items -->
      <div *ngIf="!loading && !error && menu.length === 0" style="text-align: center; padding: 40px 0;">
        <div>No menu items available</div>
      </div>

      <!-- Menu Items -->
      <div *ngIf="!loading && !error" style="display: grid; gap: 15px;">
        <div *ngFor="let item of menu" style="border: 1px solid #ddd; padding: 15px;">
          <div style="display: flex; gap: 15px; align-items: flex-start;">
            <!-- Item Image -->
            <div style="width: 80px; height: 80px; border: 1px solid #ddd; background: #f0f0f0; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img
                *ngIf="item.imageUrl; else noImage"
                [src]="item.imageUrl"
                alt="{{ item.name }}"
                style="max-width: 100%; max-height: 100%; object-fit: cover;" />
              <ng-template #noImage>
                <span style="color: #888; font-size: 0.8rem;">No Image</span>
              </ng-template>
            </div>
            
            <!-- Item Info -->
            <div style="flex: 1;">
              <h3 style="margin: 0 0 8px 0; font-size: 1.1rem;">{{ item.name }}</h3>
              <div style="color: #666; margin-bottom: 8px;">{{ item.description || 'No description' }}</div>
              <div style="color: #666; font-size: 1rem; font-weight: 500; margin-bottom: 12px;">
                ₹{{ item.price || '0.00' }}
              </div>
              
              <!-- Add to Cart Button -->
              <button 
                *ngIf="!isAdmin"
                (click)="addToCart(item)"
                style="background: #e67e22; color: white; border: none; padding: 5px 12px; cursor: pointer;">
                Add to Cart
              </button>
              <span *ngIf="isAdmin" style="color: #666; font-size: 0.9rem;">
                Admin View
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RestaurantDetailComponent implements OnInit {
  restaurant: any;
  menu: any[] = [];
  loading = false;
  error: string | null = null;
  isAdmin = false;

  constructor(
    private route: ActivatedRoute,
    private restaurantApi: RestaurantApi,
    private menuApi: MenuApi,
    private cartApi: CartApi
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.hasRole('ROLE_ADMIN');
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.restaurantApi.getById(id).subscribe(r => (this.restaurant = r));

    this.loading = true;
    this.menuApi.getByRestaurant(id).subscribe({
      next: data => {
        this.menu = data;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load menu';
        this.loading = false;
      }
    });
  }

  addToCart(item: any): void {
    this.cartApi.add(item.id, 1).subscribe();
  }

  private hasRole(role: string): boolean {
    const token = localStorage.getItem('ofos_token');
    if (!token) {
      return false;
    }
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      const data = JSON.parse(json);
      const claim = data.role || data.authorities || [];
      if (Array.isArray(claim)) {
        return claim.some((c: any) => (typeof c === 'string' ? c : c?.authority) === role);
      }
      if (typeof claim === 'string') {
        return claim === role;
      }
      if (claim && typeof claim === 'object' && claim.authority) {
        return claim.authority === role;
      }
    } catch {
      return false;
    }
    return false;
  }
}
