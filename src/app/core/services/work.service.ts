import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WorkService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getWorksByClient(clientId: string) {
    return this.http.get<any[]>(`${this.baseUrl}/clients/${clientId}/works`);
  }

  createWork(clientId: string, payload: any) {
    return this.http.post(`${this.baseUrl}/clients/${clientId}/works`, payload);
  }

  markDelivered(workId: string) {
    return this.http.patch(`${this.baseUrl}/works/${workId}/deliver`, {});
  }

  getDeliveryNotes(clientId: string) {
    return this.http.get<any[]>(`${this.baseUrl}/clients/${clientId}/delivery-notes`);
  }
  updateStatus(workId: string, status: string) {
    return this.http.patch(`${this.baseUrl}/works/${workId}`, { status });
  }
  
  updateFlags(workId: string, payload: any) {
    return this.http.patch(`${this.baseUrl}/works/${workId}`, payload);
  }
  
}
