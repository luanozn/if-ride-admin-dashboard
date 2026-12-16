// features/administradores/admin-form-dialog/admin-form-dialog.component.ts

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { cpfValidator } from 'cpf-cnpj-validator/angular';
import { AdministratorStore } from '../state/administrator.store';

@Component({
  selector: 'app-admin-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './admin-form-diaog.component.html', // mantive o nome do arquivo atual (typo "diaog")
})
export class AdminFormDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AdminFormDialogComponent>);
  private store = inject(AdministratorStore);

  protected isLoading = signal(false);

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email]],
    documentNumber: ['', [Validators.required, cpfValidator()]],
    birthDate: ['', [Validators.required]],
  });

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const success = await this.store.create({
      name: this.form.value.name,
      email: this.form.value.email,
      documentNumber: this.form.value.documentNumber,
      birthDate: this.form.value.birthDate, // input type="date" já devolve yyyy-MM-dd
    });
    this.isLoading.set(false);

    if (success) {
      this.dialogRef.close(true);
    }
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
