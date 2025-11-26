import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RestaurantApi } from '../../core/services/api.services';

@Component({
  selector: 'app-restaurant-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="background: #f8f9fa; padding: 20px 0; border-bottom: 1px solid #ddd;">
      <div style="max-width: 1200px; margin: 0 auto; padding: 0 15px;">
        <h2 style="margin: 0 0 10px 0; font-size: 1.5rem;">Restaurants</h2>
        
        <!-- Search Bar -->
        <div style="display: flex; margin-bottom: 10px;">
          <input
            type="search"
            style="flex: 1; padding: 8px; border: 1px solid #ddd;"
            placeholder="Search restaurants..."
            (input)="onSearch($any($event.target).value)"
          />
        </div>
        
        <div style="color: #666; font-size: 0.9rem;">
          {{ filteredRestaurants.length }} restaurants found
        </div>
      </div>
    </div>

    <div style="max-width: 1200px; margin: 20px auto; padding: 0 15px;">
      <!-- Loading State -->
      <div *ngIf="loading" style="text-align: center; padding: 40px 0;">
        <div>Loading restaurants...</div>
      </div>

      <!-- Error State -->
      <div *ngIf="error" style="background: #ffebee; color: #c62828; padding: 12px; margin-bottom: 15px;">
        {{ error }}
      </div>

      <!-- No Results -->
      <div *ngIf="!loading && !error && filteredRestaurants.length === 0" style="text-align: center; padding: 40px 0;">
        <div>No restaurants found</div>
      </div>

      <!-- Restaurant List -->
      <div *ngIf="!loading && !error" style="display: grid; gap: 15px;">
        <div *ngFor="let r of filteredRestaurants" style="border: 1px solid #ddd; padding: 15px;">
          <div style="display: flex; gap: 15px;">
            <!-- Restaurant Image -->
            <div style="width: 100px; height: 100px; position: relative; overflow: hidden;">
              <img 
                *ngIf="r.imageUrl" 
                [src]="r.imageUrl" 
                [alt]="r.name"
                style="width: 100%; height: 100%; object-fit: cover;">
              <div 
                *ngIf="!r.imageUrl" 
                style="width: 100%; height: 100%; background: #f0f0f0; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; color: #888; font-size: 0.85rem; padding: 5px; text-align: center;">
                No Image
              </div>
            </div>
            
            <!-- Restaurant Info -->
            <div style="flex: 1;">
              <h3 style="margin: 0 0 8px 0; font-size: 1.1rem;">{{ r.name }}</h3>
              <div style="color: #666; margin-bottom: 8px;">{{ r.cuisine || 'Various' }}</div>
              <div style="color: #666; font-size: 0.9rem; margin-bottom: 12px;">{{ r.address || 'Location not available' }}</div>
              
              <a 
                [routerLink]="['/restaurants', r.id]"
                style="display: inline-block; background: #e67e22; color: white; padding: 5px 12px; text-decoration: none;">
                View Menu
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RestaurantListComponent implements OnInit {
  restaurants: any[] = [];
  filteredRestaurants: any[] = [];
  loading = false;
  error: string | null = null;

  constructor(private api: RestaurantApi) {}

  ngOnInit(): void {
    this.loading = true;
    this.api.getAll().subscribe({
      next: data => {
        this.restaurants = data;
        this.filteredRestaurants = data;
        this.loading = false;
      },
      error: err => {
        const msg = typeof err?.error === 'string' ? err.error : 'Failed to load restaurants';
        this.error = msg;
        this.loading = false;
      }
    });
  }

  onSearch(term: string): void {
    const lower = term.toLowerCase();
    this.filteredRestaurants = this.restaurants.filter(r =>
      (r.name || '').toLowerCase().includes(lower) ||
      (r.cuisine || '').toLowerCase().includes(lower) ||
      (r.address || '').toLowerCase().includes(lower)
    );
  }
}
