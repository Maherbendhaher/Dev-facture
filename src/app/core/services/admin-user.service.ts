import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private baseUrl = environment.apiUrl + '/users';

  constructor(private http: HttpClient) {}

  listUsers() {
    return this.http.get<any[]>(this.baseUrl);
  }

  createUser(payload: { name: string; email: string }) {
    return this.http.post<any>(this.baseUrl, payload);
  }

  updateUser(id: string, payload: { name?: string; email?: string; isActive?: boolean }) {
    return this.http.patch<any>(`${this.baseUrl}/${id}`, payload);
  }

  deleteUser(id: string) {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}
