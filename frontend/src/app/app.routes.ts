import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';

// Authentication Guard
export const authGuard: CanActivateFn = () => {
  const token = localStorage.getItem('ofos_token');
  return !!token;
};

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'restaurants',
    canActivate: [authGuard],
    loadComponent: () => import('./restaurants/restaurant-list/restaurant-list.component').then(m => m.RestaurantListComponent)
  },
  {
    path: 'restaurants/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./restaurants/restaurant-detail/restaurant-detail.component').then(m => m.RestaurantDetailComponent)
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import('./cart/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./orders/order-checkout/order-checkout.component').then(m => m.OrderCheckoutComponent)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./orders/order-history/order-history.component').then(m => m.OrderHistoryComponent)
  },
  {
    path: 'track/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./orders/order-track/order-track.component').then(m => m.OrderTrackComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'admin/restaurants',
    canActivate: [authGuard],
    loadComponent: () => import('./admin/manage-restaurants/manage-restaurants.component').then(m => m.ManageRestaurantsComponent)
  },
  {
    path: 'admin/restaurants/:id/items',
    canActivate: [authGuard],
    loadComponent: () => import('./admin/manage-menu-items/manage-menu-items.component').then(m => m.ManageMenuItemsComponent)
  },
  {
    path: 'admin/delivery-agents',
    canActivate: [authGuard],
    loadComponent: () => import('./admin/delivery-agents/delivery-agents.component').then(m => m.DeliveryAgentsComponent)
  },
  {
    path: 'delivery',
    canActivate: [authGuard],
    loadComponent: () => import('./delivery/delivery-dashboard/delivery-dashboard.component').then(m => m.DeliveryDashboardComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./profile/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'addresses',
    canActivate: [authGuard],
    loadComponent: () => import('./address/address/address.component').then(m => m.AddressComponent)
  }
];
