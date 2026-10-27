import { Component, inject, Inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent,
  MatDialogRef, MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { NgIf } from '@angular/common';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ApplicationStore } from '../application-list/state/application.store';
import { ApplicationDTO } from '../application-list/state/models/application-dto.model';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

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
    MatDialogActions,
    MatButton,
    MatDialogClose,
    MatDialogContent,
    MatIcon,
    MatDialogTitle,
  ],
  templateUrl: './application-details-dialog.html',
})
export class ApplicationDetailsDialog {
  showDenyInput = false;
  denialReason = new FormControl('', [Validators.required, Validators.maxLength(255)]);

  applicationStore = inject(ApplicationStore);
  dialogRef = inject(MatDialogRef<ApplicationDetailsDialog>);

  selectedApplication = this.applicationStore.selectedApplication;
  isLoadingDetails = this.applicationStore.loadingSelectedApplication;
  hadError = this.applicationStore.hadError;

  constructor(@Inject(MAT_DIALOG_DATA) public data: ApplicationDTO) {}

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
}
