export type CertificateStatus = 'Active' | 'Expiring Soon' | 'Expired';

export interface Certificate {
  id: number;
  certificate_name: string;
  expiration_date: string; // Received as ISO string
  description: string;
  usage: string;
  status: CertificateStatus;
  calculated_status: string;
  responsible_group: string;
  teams_channel: string;
  created_at: string;
  updated_at: string;
}

export interface CertificateCreateRequest {
  certificate_name: string;
  expiration_date: string;
  description: string;
  usage: string;
  responsible_group: string;
  teams_channel: string;
}

export interface CertificateListResponse {
  items: Certificate[];
  total_rows: number;
  page: number;
  page_size: number;
}