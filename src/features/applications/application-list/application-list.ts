import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ApplicationDetailsDialog } from '../application-details-dialog/application-details-dialog';
import { PageEvent } from '@angular/material/paginator';
import { ApplicationStore } from './state/application.store';
import { ApplicationStatus } from './state/models/application-status.enum';
import { GenericList } from '../../../shared/components/generic-list/generic-list';
import { ApplicationDTO } from './state/models/application-dto.model';

@Component({
  selector: 'app-applications',
  imports: [GenericList],
  templateUrl: './application-list.html',
  standalone: true,
})
export class ApplicationList {
  applicationStore = inject(ApplicationStore);
  private dialog = inject(MatDialog);

  pageIndex = 0;
  pageSize = 20;
  currentCNH?: string;

  openDetails(user: ApplicationDTO) {
    this.applicationStore.findById(user.id);

    this.dialog.open(ApplicationDetailsDialog, {
      width: '800px',
      maxWidth: '95vw',
      panelClass: 'large-dialog',
      data: user,
      disableClose: true
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    this.applicationStore.getApplicationsByPage({
      status: ApplicationStatus.PENDING,
      page: this.pageIndex,
      size: this.pageSize,
      cnh: this.currentCNH,
    });
  }

  applySearch(cnh: string) {
    this.pageIndex = 0;
    this.pageSize = 20;
    this.currentCNH = cnh;

    this.applicationStore.getApplicationsByPage({
      status: ApplicationStatus.PENDING,
      page: this.pageIndex,
      size: this.pageSize,
      cnh: cnh,
    });
  }
}
