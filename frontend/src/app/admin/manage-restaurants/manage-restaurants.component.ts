import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RestaurantApi } from '../../core/services/api.services';

@Component({
  selector: 'app-manage-restaurants',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h2>Manage Restaurants</h2>
    <div *ngIf="loading">Loading...</div>
    <div *ngIf="error" class="error">{{ error }}</div>

    <table *ngIf="restaurants.length" class="table">
      <tr>
        <th>Name</th>
        <th>Cuisine</th>
        <th>Address</th>
        <th>Rating</th>
        <th></th>
      </tr>
      <tr *ngFor="let r of restaurants">
        <td>{{ r.name }}</td>
        <td>{{ r.cuisine }}</td>
        <td>{{ r.address }}</td>
        <td>{{ r.rating }}</td>
        <td>
          <button (click)="edit(r)">Edit</button>
          <button (click)="remove(r.id)">Delete</button>
          <button [routerLink]="['/admin/restaurants', r.id, 'items']">Manage Menu</button>
        </td>
      </tr>
    </table>

    <p *ngIf="!restaurants.length && !loading">No restaurants yet.</p>

    <h3>{{ editing ? 'Edit Restaurant' : 'Add Restaurant' }}</h3>
    <form (ngSubmit)="save()" class="form">
      <label>Name <input [(ngModel)]="form.name" name="name" /></label>
      <label>Cuisine <input [(ngModel)]="form.cuisine" name="cuisine" /></label>
      <label>Address <input [(ngModel)]="form.address" name="address" /></label>
      <label>Image URL <input [(ngModel)]="form.imageUrl" name="imageUrl" /></label>
      <label>Rating <input type="number" step="0.1" [(ngModel)]="form.rating" name="rating" /></label>
      <button type="submit">{{ editing ? 'Update' : 'Create' }}</button>
      <button type="button" (click)="resetForm()" *ngIf="editing">Cancel</button>
    </form>
  `,
  styles: [
    `.error { color:red; }
     .table { border-collapse: collapse; width: 100%; max-width: 800px; margin-bottom: 1rem; }
     th, td { border: 1px solid #ddd; padding: 0.5rem; }
     .form { display:flex; flex-direction:column; max-width:360px; gap:0.5rem; }
     label { display:flex; flex-direction:column; font-size:0.9rem; }`
  ]
})
export class ManageRestaurantsComponent implements OnInit {
  restaurants: any[] = [];
  loading = false;
  error: string | null = null;
  editing = false;
  editingId: number | null = null;

  form: any = {
    name: '',
    cuisine: '',
    address: '',
    imageUrl: '',
    rating: null as number | null
  };

  constructor(private api: RestaurantApi) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getAll().subscribe({
      next: data => {
        this.restaurants = data;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load restaurants';
        this.loading = false;
      }
    });
  }

  edit(r: any): void {
    this.editing = true;
    this.editingId = r.id;
    this.form = {
      name: r.name,
      cuisine: r.cuisine,
      address: r.address,
      imageUrl: r.imageUrl,
      rating: r.rating
    };
  }

  remove(id: number): void {
    if (!confirm('Delete this restaurant?')) return;
    this.api.delete(id).subscribe(() => this.load());
  }

  save(): void {
    const body = { ...this.form };
    if (this.editing && this.editingId != null) {
      this.api.update(this.editingId, body).subscribe(() => {
        this.resetForm();
        this.load();
      });
    } else {
      this.api.create(body).subscribe(() => {
        this.resetForm();
        this.load();
      });
    }
  }

  resetForm(): void {
    this.editing = false;
    this.editingId = null;
    this.form = {
      name: '',
      cuisine: '',
      address: '',
      imageUrl: '',
      rating: null as number | null
    };
  }
}
