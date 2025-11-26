import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuApi, RestaurantApi } from '../../core/services/api.services';

@Component({
  selector: 'app-manage-menu-items',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h2>Manage Menu Items</h2>
    <p *ngIf="restaurant">Restaurant: <strong>{{ restaurant.name }}</strong></p>

    <div *ngIf="loading">Loading...</div>
    <div *ngIf="error" class="error">{{ error }}</div>

    <table *ngIf="items.length" class="table">
      <tr>
        <th>Name</th>
        <th>Price</th>
        <th>Veg</th>
        <th>Description</th>
        <th></th>
      </tr>
      <tr *ngFor="let i of items">
        <td>{{ i.name }}</td>
        <td>₹ {{ i.price }}</td>
        <td>{{ i.veg ? 'Yes' : 'No' }}</td>
        <td>{{ i.description }}</td>
        <td>
          <button (click)="edit(i)">Edit</button>
          <button (click)="remove(i.id)">Delete</button>
        </td>
      </tr>
    </table>
    <p *ngIf="!items.length && !loading">No menu items yet.</p>

    <h3>{{ editing ? 'Edit Item' : 'Add Item' }}</h3>
    <form (ngSubmit)="save()" class="form">
      <label>Name <input [(ngModel)]="form.name" name="name" /></label>
      <label>Price <input type="number" step="0.5" [(ngModel)]="form.price" name="price" /></label>
      <label>
        <input type="checkbox" [(ngModel)]="form.veg" name="veg" />
        Veg
      </label>
      <label>Description <input [(ngModel)]="form.description" name="description" /></label>
      <label>Image URL <input [(ngModel)]="form.imageUrl" name="imageUrl" /></label>
      <button type="submit">{{ editing ? 'Update' : 'Create' }}</button>
      <button type="button" (click)="resetForm()" *ngIf="editing">Cancel</button>
    </form>

    <p><a routerLink="/admin/restaurants">Back to Restaurants</a></p>
  `,
  styles: [
    `.error { color:red; }
     .table { border-collapse: collapse; width: 100%; max-width: 800px; margin-bottom: 1rem; }
     th, td { border: 1px solid #ddd; padding: 0.5rem; }
     .form { display:flex; flex-direction:column; max-width:360px; gap:0.5rem; }
     label { display:flex; flex-direction:column; font-size:0.9rem; }`
  ]
})
export class ManageMenuItemsComponent implements OnInit {
  restaurant: any;
  items: any[] = [];
  loading = false;
  error: string | null = null;

  editing = false;
  editingId: number | null = null;

  form: any = {
    name: '',
    price: null as number | null,
    veg: false,
    description: '',
    imageUrl: ''
  };

  private restaurantId!: number;

  constructor(
    private route: ActivatedRoute,
    private restaurantApi: RestaurantApi,
    private menuApi: MenuApi
  ) {}

  ngOnInit(): void {
    this.restaurantId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.restaurantId) {
      this.error = 'Invalid restaurant id';
      return;
    }

    this.loading = true;
    this.restaurantApi.getById(this.restaurantId).subscribe(r => (this.restaurant = r));

    this.menuApi.getByRestaurant(this.restaurantId).subscribe({
      next: data => {
        this.items = data;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load menu items';
        this.loading = false;
      }
    });
  }

  edit(i: any): void {
    this.editing = true;
    this.editingId = i.id;
    this.form = {
      name: i.name,
      price: i.price,
      veg: i.veg,
      description: i.description,
      imageUrl: i.imageUrl
    };
  }

  remove(id: number): void {
    if (!confirm('Delete this item?')) return;
    this.menuApi.deleteItem(id).subscribe(() => {
      this.items = this.items.filter(i => i.id !== id);
    });
  }

  save(): void {
    const body = { ...this.form };
    if (this.editing && this.editingId != null) {
      this.menuApi.updateItem(this.editingId, body).subscribe(() => {
        this.reloadItems();
        this.resetForm();
      });
    } else {
      this.menuApi.createForRestaurant(this.restaurantId, body).subscribe(() => {
        this.reloadItems();
        this.resetForm();
      });
    }
  }

  private reloadItems(): void {
    this.menuApi.getByRestaurant(this.restaurantId).subscribe(data => (this.items = data));
  }

  resetForm(): void {
    this.editing = false;
    this.editingId = null;
    this.form = {
      name: '',
      price: null as number | null,
      veg: false,
      description: '',
      imageUrl: ''
    };
  }
}
