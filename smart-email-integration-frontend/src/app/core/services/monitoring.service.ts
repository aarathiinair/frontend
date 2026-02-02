import { Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable, retry, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface HealthReport {
  timestamp: string;
  status: string;
  checks: {
    postgres: string;
    rabbitmq: string;
    scheduler: string;
    consumer_classification: string;
    consumer_notification: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class MonitoringService {
  private readonly WS_URL = `${environment.wsBaseUrl}/ws/monitoring`;
  private socket$!: WebSocketSubject<HealthReport>;

  constructor() {}

  public connect(): Observable<HealthReport> {
    if (!this.socket$ || this.socket$.closed) {
      this.socket$ = webSocket<HealthReport>(this.WS_URL);
    }
    
    return this.socket$.asObservable().pipe(
      retry({ delay: 5000 }), // Automatically retry after 5s if connection drops
      shareReplay(1)
    );
  }

  public close() {
    this.socket$.complete();
  }
}