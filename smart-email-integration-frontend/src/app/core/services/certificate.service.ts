import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Certificate, CertificateCreateRequest, CertificateListResponse } from '../../shared/models/certificate.model';

@Injectable({ providedIn: 'root' })
export class CertificateService {
  private apiUrl = `${environment.apiUrl}/certificates`;

  constructor(private http: HttpClient) { }

  getCertificates(
    page: number,
    pageSize: number,
    statusFilter?: string
  ): Observable<CertificateListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (statusFilter) {
      params = params.set('status_filter', statusFilter);
    }

    return this.http.get<CertificateListResponse>(this.apiUrl, { params });
  }

  createCertificate(data: CertificateCreateRequest): Observable<Certificate> {
    return this.http.post<Certificate>(this.apiUrl, data);
  }

  updateCertificate(id: number, data: Partial<CertificateCreateRequest>): Observable<Certificate> {
    return this.http.put<Certificate>(`${this.apiUrl}/${id}`, data);
  }

  deleteCertificate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getTeamsChannels(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiUrl}/webhooks/channels`);
  }
}