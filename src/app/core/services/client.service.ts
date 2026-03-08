
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private baseUrl = environment.apiUrl + '/clients';

  constructor(private http: HttpClient) {}

  getClients() {
    return this.http.get<any[]>(this.baseUrl);
  }

  getClient(id: string) {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  createClient(client: any) {
    return this.http.post(this.baseUrl, client);
  }
}
