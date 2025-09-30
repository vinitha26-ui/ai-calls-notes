// chat.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {
  baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  sendMessage(sessionId: string, transcript: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/chat`, { sessionId, transcript });
  }

  summarize(sessionId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/summarize`, { sessionId });
  }
}
