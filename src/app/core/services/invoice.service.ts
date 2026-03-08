import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getInvoicesByClient(clientId: string) {
    return this.http.get<any[]>(`${this.baseUrl}/clients/${clientId}/invoices`);
  }

  createInvoice(clientId: string, payload: any) {
    return this.http.post(`${this.baseUrl}/clients/${clientId}/invoices`, payload);
  }

  sendInvoiceEmail(invoiceId: string) {
    return this.http.post(`${this.baseUrl}/invoices/${invoiceId}/send-email`, {});
  }
  downloadInvoicePdf(id: string) {
    return this.http.get(`${this.baseUrl}/invoices/${id}/pdf`, {
      responseType: 'blob'
    });
  }
}
