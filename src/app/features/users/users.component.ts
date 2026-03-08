import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AdminUserService } from '../../core/services/admin-user.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  displayedColumns = ['name', 'email', 'role', 'isActive', 'actions'];
  loading = true;
  editingId: string | null = null;

  createForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]]
  });

  editForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    isActive: [true]
  });

  constructor(
    private fb: FormBuilder,
    private adminUserService: AdminUserService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.adminUserService.listUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snack.open('Erreur lors du chargement des utilisateurs', 'Fermer', { duration: 3000 });
      }
    });
  }

  createUser() {
    if (this.createForm.invalid) return;
    this.adminUserService.createUser(this.createForm.value as any).subscribe({
      next: (user) => {
        this.snack.open('Utilisateur créé. Les accès ont été envoyés par email.', 'OK', { duration: 3000 });
        this.createForm.reset();
        this.loadUsers();
      },
      error: () => {
        this.snack.open('Erreur lors de la création de l\'utilisateur', 'Fermer', { duration: 3000 });
      }
    });
  }

  startEdit(user: any) {
    this.editingId = user._id;
    this.editForm.setValue({
      name: user.name,
      email: user.email,
      isActive: user.isActive
    });
  }

  cancelEdit() {
    this.editingId = null;
  }

  saveEdit(user: any) {
    if (!this.editingId || this.editForm.invalid) return;
    this.adminUserService.updateUser(this.editingId, this.editForm.value as any).subscribe({
      next: () => {
        this.snack.open('Utilisateur mis à jour', 'OK', { duration: 2000 });
        this.editingId = null;
        this.loadUsers();
      },
      error: () => {
        this.snack.open('Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
      }
    });
  }

  deleteUser(user: any) {
    if (!confirm(`Supprimer l'utilisateur ${user.name} ?`)) return;
    this.adminUserService.deleteUser(user._id).subscribe({
      next: () => {
        this.snack.open('Utilisateur supprimé', 'OK', { duration: 2000 });
        this.loadUsers();
      },
      error: () => {
        this.snack.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 });
      }
    });
  }
}
