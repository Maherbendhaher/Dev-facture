
import { Component, OnInit } from '@angular/core';
import { ClientService } from '../../../core/services/client.service';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-clients-list',
  templateUrl: './clients-list.component.html',
  styleUrls: ['./clients-list.component.scss']
})
export class ClientsListComponent implements OnInit {
  clients: any[] = [];
  displayedColumns = ['nom', 'ville', 'email', 'actions'];
  loading = true;

  form = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    email: [''],
    ville: [''],
    pays: [''],
    tel: [''],
    adresse: [''],
    matriculeFiscale: ['']
  });

  constructor(
    private clientService: ClientService,
    private router: Router,
    private fb: FormBuilder,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients() {
    this.loading = true;
    this.clientService.getClients().subscribe({
      next: (data) => {
        this.clients = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  openClient(client: any) {
    this.router.navigate(['/clients', client._id]);
  }

  createClient() {
    if (this.form.invalid) return;
    this.clientService.createClient(this.form.value).subscribe({
      next: () => {
        this.snack.open('Client créé', 'OK', { duration: 2000 });
        this.form.reset();
        this.loadClients();
      },
      error: () => {
        this.snack.open('Erreur lors de la création du client', 'Fermer', { duration: 3000 });
      }
    });
  }
}
