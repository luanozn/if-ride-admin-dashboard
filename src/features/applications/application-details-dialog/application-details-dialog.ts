import { Component, inject, Inject, OnDestroy, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent,
  MatDialogRef, MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { NgIf } from '@angular/common';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatProgressBar } from '@angular/material/progress-bar'; // <-- NOVO IMPORT
import { ApplicationStore } from '../application-list/state/application.store';
import { ApplicationDTO } from '../application-list/state/models/application-dto.model';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApplicationService } from '../application-list/state/service/application.service';
import { CnhSecurityCodeDTO } from '../application-list/state/models/cnh-security-code-dto.model';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
  selector: 'app-application-details-dialog',
  standalone: true,
  imports: [
    MatFormField,
    MatLabel,
    ReactiveFormsModule,
    MatInput,
    MatHint,
    MatError,
    NgIf,
    MatProgressSpinner,
    MatProgressBar, // <-- ADICIONADO AOS IMPORTS DO COMPONENTE
    MatDialogActions,
    MatButton,
    MatDialogClose,
    MatDialogContent,
    MatIcon,
    MatDialogTitle,
    MatIconButton,
    MatTooltip,
  ],
  templateUrl: './application-details-dialog.html',
})
export class ApplicationDetailsDialog implements OnDestroy {
  showDenyInput = false;
  denialReason = new FormControl('', [Validators.required, Validators.maxLength(255)]);

  applicationStore = inject(ApplicationStore);
  dialogRef = inject(MatDialogRef<ApplicationDetailsDialog>);

  selectedApplication = this.applicationStore.selectedApplication;
  isLoadingDetails = this.applicationStore.loadingSelectedApplication;
  hadError = this.applicationStore.hadError;

  securityCode = signal<string | null>(null);
  isLoadingSecurityCode = signal<boolean>(false);

  timeLeft = signal<number>(30);
  progress = signal<number>(100);
  private hideCodeInterval: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ApplicationDTO,
    private applicationService: ApplicationService,
    private snack: MatSnackBar,
  ) {}

  showDeny() {
    this.showDenyInput = true;
  }

  async denyApplication() {
    if (this.denialReason.invalid) return;

    const isSuccess = await this.applicationStore.reject(
      this.data.requester.id,
      this.denialReason.value!,
    );
    if (isSuccess) this.dialogRef.close();
  }

  async approveApplication() {
    const isSuccess = await this.applicationStore.approve(this.data.requester.id);
    if (isSuccess) this.dialogRef.close();
  }

  retryLoad() {
    this.applicationStore.findById(this.data.id);
  }

  toggleSecurityCode() {
    if (this.securityCode()) {
      this.hideSecurityCode();
      return;
    }

    this.isLoadingSecurityCode.set(true);
    this.applicationService.getCnhSecurityCodeForApplication(this.data.id).subscribe({
      next: (res: CnhSecurityCodeDTO) => {
        this.securityCode.set(res.securityNumber);
        this.isLoadingSecurityCode.set(false);

        // Inicia a contagem regressiva
        this.startCountdown();
      },
      error: (_) => {
        this.isLoadingSecurityCode.set(false);
        this.snack.open('Erro ao buscar código de segurança', 'Fechar', {
          duration: 4000,
          panelClass: ['error-snackbar'],
        });
      },
    });
  }

  private startCountdown() {
    this.timeLeft.set(30);
    this.progress.set(100);

    const totalTime = 30000; // 30 segundos
    const intervalTime = 100; // Atualiza a cada 100ms
    let elapsedTime = 0;

    this.hideCodeInterval = setInterval(() => {
      elapsedTime += intervalTime;

      const remaining = Math.max(0, totalTime - elapsedTime);
      this.timeLeft.set(Math.ceil(remaining / 1000));
      this.progress.set((remaining / totalTime) * 100);

      if (remaining <= 0) {
        this.hideSecurityCode();
      }
    }, intervalTime);
  }

  hideSecurityCode() {
    this.securityCode.set(null);
    this.timeLeft.set(30);
    this.progress.set(100);

    if (this.hideCodeInterval) {
      clearInterval(this.hideCodeInterval);
    }
  }

  copyToClipboard(text: string | undefined | null, fieldName: string) {
    if (!text || text === 'Não informado') return;

    navigator.clipboard.writeText(text).then(() => {
      this.snack.open(`${fieldName} copiado com sucesso!`, 'Fechar', {
        duration: 3000,
        panelClass: ['success-snackbar']
      });
    }).catch((err) => {
      console.error('Erro ao copiar: ', err);
      this.snack.open('Não foi possível copiar o texto.', 'Fechar', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
    });
  }

  ngOnDestroy() {
    if (this.hideCodeInterval) {
      clearInterval(this.hideCodeInterval);
    }
  }
}
