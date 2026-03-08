import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private baseUrl = environment.apiUrl + '/users';

  constructor(private http: HttpClient) {}

  getProfile() {
    return this.http.get<any>(`${this.baseUrl}/me`);
  }
  
  updateProfile(payload: any) {
    return this.http.patch<any>(`${this.baseUrl}/me`, payload);
  }

  /** (Compatibilité ancienne version) */
  getMe() {
    return this.getProfile();
  }

  updateMe(payload: any) {
    return this.updateProfile(payload);
  }
}
