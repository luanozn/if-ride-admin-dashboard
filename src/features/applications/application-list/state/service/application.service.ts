import { BaseService } from '../../../../../shared/service/base.service';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Application } from '../models/application.model';
import { ApplicationStatus } from '../models/application-status.enum';
import { HttpParams } from '@angular/common/http';
import { Page } from '../../../../../shared/models/utils/page.model';
import { ApplicationDTO } from '../models/application-dto.model';
import { CnhSecurityCodeDTO } from '../models/cnh-security-code-dto.model';

@Injectable({ providedIn: 'root' })
export class ApplicationService extends BaseService<ApplicationDTO> {
  protected readonly path = 'v1/driver-requests';

  getById(id: string): Observable<ApplicationDTO> {
    return this.get(`${id}`)
  }

  getCnhSecurityCodeForApplication(id: string): Observable<CnhSecurityCodeDTO> {
    return this.getGeneric<CnhSecurityCodeDTO>(`${id}/security-code`);
  }

  getDriverApplications(status?: ApplicationStatus, page?: number, size?: number, cnh?: string): Observable<Page<ApplicationDTO>> {
    let queryParams = new HttpParams({
      fromObject: {
        page: page ?? 0,
        size: size ?? 20,
      }
    });
    if (status) {
      queryParams = queryParams.append('statuses', status);
    }
    if(cnh) {
      queryParams = queryParams.append('cnh', cnh);
    }

    return this.getPaged(undefined, queryParams);
  }

  approveDriverApplication(userId: string): Observable<ApplicationDTO> {
    return this.patch<Application>(`${userId}/approve`, {});
  }

  rejectDriverApplication(userId: string, rejectionReason: string): Observable<ApplicationDTO> {
    return this.patch<Application>(`${userId}/reject`, { rejectionReason});
  }
}
