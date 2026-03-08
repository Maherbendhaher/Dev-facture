import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {
  products: any[] = [];
  displayedColumns = ['name', 'price', 'actions'];
  loading = true;
  editingId: string | null = null;

  createForm = this.fb.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]]
  });

  editForm = this.fb.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]]
  });

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  createProduct() {
    if (this.createForm.invalid) return;
    this.productService.createProduct(this.createForm.value).subscribe({
      next: () => {
        this.snack.open('Produit créé', 'OK', { duration: 2000 });
        this.createForm.reset({ name: '', price: 0 });
        this.loadProducts();
      },
      error: () => this.snack.open('Erreur lors de la création du produit', 'Fermer', { duration: 3000 })
    });
  }

  startEdit(p: any) {
    this.editingId = p._id;
    this.editForm.setValue({ name: p.name, price: p.price });
  }

  cancelEdit() {
    this.editingId = null;
  }

  saveEdit(p: any) {
    if (this.editForm.invalid || !this.editingId) return;
    this.productService.updateProduct(this.editingId, this.editForm.value).subscribe({
      next: () => {
        this.snack.open('Produit mis à jour', 'OK', { duration: 2000 });
        this.editingId = null;
        this.loadProducts();
      },
      error: () => this.snack.open('Erreur lors de la mise à jour', 'Fermer', { duration: 3000 })
    });
  }

  deleteProduct(id: string) {
    if (!confirm('Supprimer ce produit ?')) return;
    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.snack.open('Produit supprimé', 'OK', { duration: 2000 });
        this.loadProducts();
      },
      error: () => this.snack.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 })
    });
  }
}
