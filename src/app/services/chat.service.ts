import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private baseUrl = 'http://127.0.0.1:8000'; 

  constructor(private http: HttpClient) { }

  // --- NEW: Auth Functions ---

  // Register user
  register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, userData);
  }

  // Login user
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, credentials);
  }

  // User details retrieve karne ke liye helper
  getUserId(): number {
    const userId = localStorage.getItem('user_id');
    return userId ? parseInt(userId) : 1; // Default 1 agar login na ho (safety ke liye)
  }

  // --- UPDATED: Session Functions ---

  // Naya Session banane ke liye (Ab user_id bhi jayega)
  createSession(): Observable<any> {
    const userId = this.getUserId();
    return this.http.post(`${this.baseUrl}/sessions/create`, { user_id: userId });
  }

  // Sidebar ke liye sessions (Ab user_id ke hisaab se aayenge)
  getSessions(): Observable<any[]> {
    const userId = this.getUserId();
    return this.http.get<any[]>(`${this.baseUrl}/sessions/${userId}`);
  }

  // --- MESSAGE FUNCTIONS (STILL WORKING) ---

  sendMessage(message: string, sessionId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/chat`, { 
      prompt: message, 
      session_id: sessionId 
    });
  }

  sendImageMessage(message: string, sessionId: number, imageFile: File): Observable<any> {
    const formData = new FormData();
    formData.append('prompt', message);
    formData.append('session_id', sessionId.toString());
    formData.append('file', imageFile);
    return this.http.post(`${this.baseUrl}/chat/image`, formData);
  }

  getHistory(sessionId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/history/${sessionId}`);
  }

  deleteSession(sessionId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/sessions/${sessionId}`);
  }

  // Logout function
  logout() {
    localStorage.clear();
  }
}