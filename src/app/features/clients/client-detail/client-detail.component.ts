import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClientService } from '../../../core/services/client.service';
import { WorkService } from '../../../core/services/work.service';
import { InvoiceService } from '../../../core/services/invoice.service';
import { StatementService } from '../../../core/services/statement.service';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-client-detail',
  templateUrl: './client-detail.component.html',
  styleUrls: ['./client-detail.component.scss']
})
export class ClientDetailComponent implements OnInit {
  clientId!: string;
  client: any;
  loadingClient = true;

  products: any[] = [];
  loadingProducts = false;

  works: any[] = [];
  invoices: any[] = [];
  statements: any[] = [];
  loadingWorks = false;
  loadingInvoices = false;
  loadingStatements = false;

  // forms
  workForm = this.fb.group({
    patientName: ['', Validators.required],
    productId: ['', Validators.required],
    quantity: [1, [Validators.required]],
    entryDate: ['', Validators.required],
    appointmentDate: ['']
  });

  invoiceForm = this.fb.group({
    selectedWorkIds: [[] as string[]],
    discount: [0],
    advance: [0]
  });

  statementForm = this.fb.group({
    name: [''],
    selectedInvoiceIds: [[] as string[]]
  });

  statuses = [
    { value: 'PENDING',     label: 'En attente' },
    { value: 'IN_PROGRESS', label: 'En cours' },
    { value: 'DELIVERED',   label: 'Livré' }
  ];

  constructor(
    private route: ActivatedRoute,
    private clientService: ClientService,
    private workService: WorkService,
    private invoiceService: InvoiceService,
    private statementService: StatementService,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.clientId = this.route.snapshot.paramMap.get('id') || '';
    this.loadClient();
    this.loadProducts();
    this.loadWorks();
    this.loadInvoices();
    this.loadStatements();
  }

  loadClient() {
    this.loadingClient = true;
    this.clientService.getClient(this.clientId).subscribe({
      next: (c) => {
        this.client = c;
        this.loadingClient = false;
      },
      error: () => (this.loadingClient = false)
    });
  }

  loadProducts() {
    this.loadingProducts = true;
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.loadingProducts = false;
      },
      error: () => (this.loadingProducts = false)
    });
  }

  loadWorks() {
    this.loadingWorks = true;
    this.workService.getWorksByClient(this.clientId).subscribe({
      next: (data) => {
        this.works = data;
        this.loadingWorks = false;
      },
      error: () => (this.loadingWorks = false)
    });
  }

  loadInvoices() {
    this.loadingInvoices = true;
    this.invoiceService.getInvoicesByClient(this.clientId).subscribe({
      next: (data) => {
        this.invoices = data;
        this.loadingInvoices = false;
      },
      error: () => (this.loadingInvoices = false)
    });
  }

  loadStatements() {
    this.loadingStatements = true;
    this.statementService.getStatementsByClient(this.clientId).subscribe({
      next: (data) => {
        this.statements = data;
        this.loadingStatements = false;
      },
      error: () => (this.loadingStatements = false)
    });
  }

  changeStatus(workId: string, status: string) {
    this.workService.updateStatus(workId, status).subscribe({
      next: () => {
        this.snack.open('Statut mis à jour', 'OK', { duration: 2000 });
        this.loadWorks();
      },
      error: () =>
        this.snack.open('Erreur lors de la mise à jour du statut', 'Fermer', { duration: 3000 })
    });
  }

  createWork() {
    if (this.workForm.invalid) return;
    const payload = this.workForm.value;
    this.workService.createWork(this.clientId, payload).subscribe({
      next: () => {
        this.snack.open('Travail créé', 'OK', { duration: 2000 });
        this.workForm.reset({ quantity: 1 }); // remettre qté à 1
        this.loadWorks();
      },
      error: () => {
        this.snack.open('Erreur lors de la création du travail', 'Fermer', { duration: 3000 });
      }
    });
  }

  markDelivered(workId: string) {
    this.workService.updateStatus(workId, 'DELIVERED').subscribe({
      next: () => {
        this.snack.open('Travail marqué comme livré', 'OK', { duration: 2000 });
        this.loadWorks();
      },
      error: () =>
        this.snack.open('Erreur lors de la mise à jour', 'Fermer', { duration: 3000 })
    });
  }

  // 🔓 Libérer un travail déjà facturé
  unlockInvoicing(workId: string) {
    this.workService.updateFlags(workId, { invoiced: false }).subscribe({
      next: () => {
        this.snack.open('Travail libéré pour une nouvelle facture', 'OK', { duration: 2000 });
        this.loadWorks();
      },
      error: () =>
        this.snack.open('Erreur lors de la libération du travail', 'Fermer', { duration: 3000 })
    });
  }

  downloadPdf(id: string, number: string) {
    this.invoiceService.downloadInvoicePdf(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `facture-${number}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () =>
        this.snack.open('Erreur lors du téléchargement du PDF', 'Fermer', { duration: 3000 })
    });
  }

  toggleWorkSelection(workId: string, checked: boolean) {
    const arr = this.invoiceForm.value.selectedWorkIds || [];
    const set = new Set(arr);
    if (checked) set.add(workId);
    else set.delete(workId);
    this.invoiceForm.patchValue({ selectedWorkIds: Array.from(set) });
  }

  createInvoice() {
    const { selectedWorkIds, discount, advance } = this.invoiceForm.value;
    if (!selectedWorkIds || selectedWorkIds.length === 0) {
      this.snack.open('Sélectionnez au moins un travail livré', 'Fermer', { duration: 3000 });
      return;
    }
    const payload = {
      workIds: selectedWorkIds,
      discount: discount || 0,
      advance: advance || 0
    };
    this.invoiceService.createInvoice(this.clientId, payload).subscribe({
      next: () => {
        this.snack.open('Facture créée', 'OK', { duration: 2000 });
        this.invoiceForm.patchValue({ selectedWorkIds: [] });
        this.loadInvoices();
        this.loadWorks(); // pour mettre invoiced=true
      },
      error: () =>
        this.snack.open('Erreur lors de la création de la facture', 'Fermer', { duration: 3000 })
    });
  }

  sendInvoiceEmail(id: string) {
    this.invoiceService.sendInvoiceEmail(id).subscribe({
      next: () =>
        this.snack.open('Facture envoyée par email', 'OK', { duration: 2000 }),
      error: () =>
        this.snack.open('Erreur lors de l\'envoi de la facture', 'Fermer', { duration: 3000 })
    });
  }

  toggleInvoiceSelection(invoiceId: string, checked: boolean) {
    const arr = this.statementForm.value.selectedInvoiceIds || [];
    const set = new Set(arr);
    if (checked) set.add(invoiceId);
    else set.delete(invoiceId);
    this.statementForm.patchValue({ selectedInvoiceIds: Array.from(set) });
  }

  createStatement() {
    const { name, selectedInvoiceIds } = this.statementForm.value;
    if (!selectedInvoiceIds || selectedInvoiceIds.length === 0) {
      this.snack.open('Sélectionnez au moins une facture', 'Fermer', { duration: 3000 });
      return;
    }
    const payload = {
      name,
      invoiceIds: selectedInvoiceIds
    };
    this.statementService.createStatementFromInvoices(this.clientId, payload).subscribe({
      next: () => {
        this.snack.open('État créé', 'OK', { duration: 2000 });
        this.statementForm.patchValue({ selectedInvoiceIds: [] });
        this.loadStatements();
      },
      error: () =>
        this.snack.open('Erreur lors de la création de l\'état', 'Fermer', { duration: 3000 })
    });
  }

  sendStatementEmail(id: string) {
    this.statementService.sendStatementEmail(id).subscribe({
      next: () =>
        this.snack.open('État envoyé par email', 'OK', { duration: 2000 }),
      error: () =>
        this.snack.open('Erreur lors de l\'envoi de l\'état', 'Fermer', { duration: 3000 })
    });
  }
}
