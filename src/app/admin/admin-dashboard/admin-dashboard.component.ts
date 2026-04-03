import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit {
  stats: any = { total_users: 0, total_chats: 0 };
  feedbacks: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchAdminData();
  }

  fetchAdminData() {
    // 1. Fetch Stats
    this.http.get('http://127.0.0.1:8000/admin/stats').subscribe({
      next: (data: any) => this.stats = data,
      error: (err) => console.error("Stats load nahi hue:", err)
    });

    // 2. Fetch Feedbacks
    this.http.get('http://127.0.0.1:8000/admin/feedbacks').subscribe({
      next: (data: any) => this.feedbacks = data,
      error: (err) => console.error("Feedback load nahi hua:", err)
    });
  }
}