import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeliveryApi } from '../../core/services/api.services';

@Component({
  selector: 'app-delivery-agents',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Manage Delivery Agents</h2>
    <div *ngIf="loading">Loading...</div>
    <div *ngIf="error" class="error">{{ error }}</div>

    <table *ngIf="agents.length" class="table">
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>Phone</th>
        <th>Vehicle</th>
        <th>User</th>
      </tr>
      <tr *ngFor="let a of agents">
        <td>{{ a.id }}</td>
        <td>{{ a.name }}</td>
        <td>{{ a.phone }}</td>
        <td>{{ a.vehicleNumber }}</td>
        <td>{{ a.user?.username }}</td>
      </tr>
    </table>
    <p *ngIf="!agents.length && !loading">No delivery agents yet.</p>

    <h3>Create Delivery Agent</h3>
    <form (ngSubmit)="create()" class="form">
      <fieldset>
        <legend>Link existing delivery user</legend>
        <label>
          User ID
          <input type="number" [(ngModel)]="form.userId" name="userId" />
        </label>
        <p class="hint">Leave blank if you want to create a brand new delivery agent login.</p>
      </fieldset>

      <fieldset>
        <legend>Create new delivery user</legend>
        <label>Username <input [(ngModel)]="form.username" name="username" /></label>
        <label>Email <input type="email" [(ngModel)]="form.email" name="email" /></label>
        <label>Password <input type="password" [(ngModel)]="form.password" name="password" /></label>
      </fieldset>

      <label>Name <input [(ngModel)]="form.name" name="name" /></label>
      <label>Phone <input [(ngModel)]="form.phone" name="phone" /></label>
      <label>Vehicle Number <input [(ngModel)]="form.vehicleNumber" name="vehicleNumber" /></label>
      <button type="submit">Create Agent</button>
    </form>
  `,
  styles: [
    `.error { color:red; }
     .table { border-collapse: collapse; width: 100%; max-width: 720px; margin-bottom: 1rem; }
     th, td { border: 1px solid #ddd; padding: 0.5rem; }
     .form { display:flex; flex-direction:column; max-width:420px; gap:0.5rem; }
     fieldset { border:1px solid #ddd; padding:0.75rem; border-radius:4px; }
     legend { font-size:0.85rem; font-weight:600; padding:0 0.25rem; }
     .hint { font-size:0.8rem; color:#666; margin-top:0.25rem; }
     label { display:flex; flex-direction:column; font-size:0.9rem; }`
  ]
})
export class DeliveryAgentsComponent implements OnInit {
  agents: any[] = [];
  loading = false;
  error: string | null = null;

  form: any = {
    userId: null as number | null,
    username: '',
    email: '',
    password: '',
    name: '',
    phone: '',
    vehicleNumber: ''
  };

  constructor(private api: DeliveryApi) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getAgents().subscribe({
      next: data => {
        this.agents = data;
        this.loading = false;
      },
      error: err => {
        this.error = err?.error || 'Failed to load agents';
        this.loading = false;
      }
    });
  }

  create(): void {
    if (!this.form.userId && !(this.form.username && this.form.email && this.form.password)) {
      this.error = 'Provide an existing user id or fill username/email/password';
      return;
    }

    const payload = {
      userId: this.form.userId ? Number(this.form.userId) : null,
      username: this.form.username || undefined,
      email: this.form.email || undefined,
      password: this.form.password || undefined,
      name: this.form.name,
      phone: this.form.phone,
      vehicleNumber: this.form.vehicleNumber
    };

    this.error = null;
    this.api.createAgent(payload).subscribe({
      next: () => {
        this.resetForm();
        this.load();
      },
      error: err => {
        this.error = err?.error || 'Failed to create agent';
      }
    });
  }

  private resetForm(): void {
    this.form = {
      userId: null as number | null,
      username: '',
      email: '',
      password: '',
      name: '',
      phone: '',
      vehicleNumber: ''
    };
  }
}
