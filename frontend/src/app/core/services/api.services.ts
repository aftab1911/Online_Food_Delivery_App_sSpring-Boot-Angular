import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const BASE_URL = 'http://localhost:8080';

// Simple DTOs matching backend shapes where needed.

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  authorities: any[];
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  role?: 'ROLE_ADMIN' | 'ROLE_CUSTOMER' | 'ROLE_DELIVERY_AGENT';
}

@Injectable({ providedIn: 'root' })
export class AuthApi {
  constructor(private http: HttpClient) {}

  login(body: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${BASE_URL}/auth/login`, body);
  }

  register(body: RegisterRequest): Observable<any> {
    return this.http.post(`${BASE_URL}/auth/register`, body);
  }
}

@Injectable({ providedIn: 'root' })
export class RestaurantApi {
  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/restaurants`);
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${BASE_URL}/api/restaurants/${id}`);
  }

  create(body: any): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/restaurants`, body);
  }

  update(id: number, body: any): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/restaurants/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/api/restaurants/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class MenuApi {
  constructor(private http: HttpClient) {}

  getByRestaurant(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/restaurants/${id}/items`);
  }

  createForRestaurant(restaurantId: number, body: any): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/restaurants/${restaurantId}/items`, body);
  }

  updateItem(itemId: number, body: any): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/items/${itemId}`, body);
  }

  deleteItem(itemId: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/api/items/${itemId}`);
  }
}

@Injectable({ providedIn: 'root' })
export class CartApi {
  constructor(private http: HttpClient) {}

  getMyCart(): Observable<any> {
    return this.http.get<any>(`${BASE_URL}/api/cart`);
  }

  add(menuItemId: number, quantity: number): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/cart/add`, { menuItemId, quantity });
  }

  update(cartItemId: number, quantity: number): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/cart/update`, { cartItemId, quantity });
  }

  remove(cartItemId: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/api/cart/${cartItemId}`);
  }
}

@Injectable({ providedIn: 'root' })
export class OrderApi {
  constructor(private http: HttpClient) {}

  placeOrder(body: { restaurantId: number; deliveryAddress: string; items: { menuItemId: number; quantity: number }[] }): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/orders`, body);
  }

  placeOrderFromCart(deliveryAddress: string): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/orders/from-cart`, { deliveryAddress });
  }

  getMyOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/orders/my`);
  }

  getOrderById(id: number): Observable<any> {
    return this.http.get<any>(`${BASE_URL}/api/orders/${id}`);
  }

  getAllAdminOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/orders/admin`);
  }

  updateStatus(id: number, status: 'PLACED' | 'ACCEPTED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/orders/${id}/status`, null, { params: { status } });
  }
}

@Injectable({ providedIn: 'root' })
export class DeliveryApi {
  constructor(private http: HttpClient) {}

  getMyAssignedOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/orders/delivery/my`);
  }

  getAgents(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/delivery/agents`);
  }

  assignOrder(orderId: number, agentId: number): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/delivery/orders/${orderId}/assign`, null, { params: { agentId } });
  }

  createAgent(body: {
    userId?: number | null;
    name: string;
    phone: string;
    vehicleNumber: string;
    username?: string;
    email?: string;
    password?: string;
  }): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/delivery/agents`, body);
  }
}

@Injectable({ providedIn: 'root' })
export class ProfileApi {
  constructor(private http: HttpClient) {}

  getProfile(): Observable<any> {
    return this.http.get<any>(`${BASE_URL}/api/profile/me`);
  }

  updateProfile(fullName: string, phone?: string): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/profile/me`, { fullName, phone });
  }
}

@Injectable({ providedIn: 'root' })
export class AddressApi {
  constructor(private http: HttpClient) {}

  getMyAddresses(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/addresses/my`);
  }

  createAddress(body: any): Observable<any> {
    return this.http.post<any>(`${BASE_URL}/api/addresses`, body);
  }

  updateAddress(id: number, body: any): Observable<any> {
    return this.http.put<any>(`${BASE_URL}/api/addresses/${id}`, body);
  }

  deleteAddress(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/api/addresses/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class AdminApi {
  constructor(private http: HttpClient) {}

  getSummary(): Observable<any> {
    return this.http.get<any>(`${BASE_URL}/api/admin/analytics/summary`);
  }

  getTopRestaurants(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE_URL}/api/admin/analytics/top-restaurants`);
  }
}
