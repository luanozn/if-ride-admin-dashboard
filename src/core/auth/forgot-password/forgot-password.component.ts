import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../service/auth.service';

@Component({
  standalone: true,
  selector: 'app-forgot-password',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    CommonModule,
    RouterLink,
    MatProgressSpinner,
  ],
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snack = inject(MatSnackBar);

  protected isLoading = signal(false);
  protected emailSent = signal(false);

  protected forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  async onSubmit() {
    if (this.forgotForm.invalid) return;

    this.isLoading.set(true);
    try {
      const email = this.forgotForm.value.email!;
      await this.authService.forgotPassword(email);
      this.emailSent.set(true);
    } catch (error) {
      let message = 'Ocorreu um erro inesperado. Tente novamente mais tarde.';
      if (error instanceof HttpErrorResponse) {
        if (error.status === 429) {
          message = 'Muitas solicitações. Aguarde alguns minutos e tente novamente.';
        } else if (error.status === 400) {
          message = 'Verifique o formato do e-mail.';
        } else if (error.status === 0) {
          message = 'Não foi possível conectar ao servidor.';
        }
      }
      this.snack.open(message, 'Fechar', {
        duration: 5000,
        panelClass: ['error-snackbar'],
      });
    } finally {
      this.isLoading.set(false);
    }
  }
}
