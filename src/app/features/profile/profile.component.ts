import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  loading = true;

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]]
  });

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.userService.getMe().subscribe({
      next: (me) => {
        this.form.patchValue({
          name: me.name,
          email: me.email
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  save() {
    if (this.form.invalid) return;
    this.userService.updateMe(this.form.value).subscribe({
      next: () => {
        this.snack.open('Profil mis à jour', 'OK', { duration: 2000 });
      },
      error: () => {
        this.snack.open('Erreur lors de la mise à jour du profil', 'Fermer', { duration: 3000 });
      }
    });
  }
}
