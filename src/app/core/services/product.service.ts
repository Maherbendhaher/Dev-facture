import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = environment.apiUrl + '/products';

  constructor(private http: HttpClient) {}

  getProducts() {
    return this.http.get<any[]>(this.baseUrl);
  }

  createProduct(product: any) {
    return this.http.post(this.baseUrl, product);
  }

  updateProduct(id: string, product: any) {
    return this.http.patch(`${this.baseUrl}/${id}`, product);
  }

  deleteProduct(id: string) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
