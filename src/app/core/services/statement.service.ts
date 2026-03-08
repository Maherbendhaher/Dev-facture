import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StatementService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getStatementsByClient(clientId: string) {
    return this.http.get<any[]>(`${this.baseUrl}/clients/${clientId}/statements`);
  }

  createStatementFromInvoices(clientId: string, payload: any) {
    return this.http.post(`${this.baseUrl}/clients/${clientId}/statements`, payload);
  }

  sendStatementEmail(statementId: string) {
    return this.http.post(`${this.baseUrl}/statements/${statementId}/send-email`, {});
  }
}
