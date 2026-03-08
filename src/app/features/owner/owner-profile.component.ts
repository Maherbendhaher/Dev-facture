import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-owner-profile',
  templateUrl: './owner-profile.component.html',
  styleUrls: ['./owner-profile.component.scss']
})
export class OwnerProfileComponent implements OnInit {

  loading = true;
  saving = false;

  profileForm = this.fb.group({
    name: ['', Validators.required],
    email: [{ value: '', disabled: true }],

    companyName: [''],
    companyAddress: [''],
    companyCity: [''],
    companyFiscalNumber: [''],
    phone: ['']
  });

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile() {
    this.userService.getProfile().subscribe({
      next: (data) => {
        this.profileForm.patchValue({
          name: data.name,
          email: data.email,
          companyName: data.companyName,
          companyAddress: data.companyAddress,
          companyCity: data.companyCity,
          companyFiscalNumber: data.companyFiscalNumber,
          phone: data.phone
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snack.open('Erreur lors du chargement du profil', 'Fermer', { duration: 3000 });
      }
    });
  }

  save() {
    if (this.profileForm.invalid) return;
    this.saving = true;

    const payload = this.profileForm.getRawValue();

    this.userService.updateProfile(payload).subscribe({
      next: () => {
        this.saving = false;
        this.snack.open('Profil mis à jour', 'OK', { duration: 2500 });
      },
      error: () => {
        this.saving = false;
        this.snack.open('Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
      }
    });
  }
}
