import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router'; 
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule], 
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  username = '';
  password = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private chatService: ChatService
  ) {}

  ngOnInit(): void {
    const savedUserId = localStorage.getItem('user_id');
    if (savedUserId) {
      this.router.navigate(['/chat']); 
    }
  }

  onLogin() {
    if (!this.username.trim() || !this.password.trim()) {
      this.errorMessage = "Bhai, details toh sahi se bharo!";
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginData = { 
      username: this.username.trim(), 
      password: this.password 
    };

    this.chatService.login(loginData).subscribe({
      next: (res) => {
        this.isLoading = false;
        
        // --- DATA STORAGE START ---
        
        // 1. Basic User Info
        localStorage.setItem('user', res.username);
        localStorage.setItem('user_id', res.user_id.toString());
        
        // 2. Admin Status Check (Sabse Important)
        // Hum check kar rahe hain ki res.is_superuser true hai ya nahi
        const adminFlag = res.is_superuser === true || res.is_superuser === 'true';
        localStorage.setItem('is_superuser', adminFlag ? 'true' : 'false');
        
        // 3. Token (agar backend bhej raha hai)
        if (res.token) {
          localStorage.setItem('token', res.token);
        }

        if (res.full_name) {
          localStorage.setItem('full_name', res.full_name);
        }

        // --- DATA STORAGE END ---

        console.log("Login Successful! Admin Status:", adminFlag);
        this.router.navigate(['/chat']); 
      },
      error: (err) => {
        this.isLoading = false;
        console.error("Login Error:", err);
        if (err.status === 401) {
          this.errorMessage = "The username or password is incorrect.";
        } else if (err.status === 0) {
          this.errorMessage = "Backend is not active! Please check your server.";
        } else {
          this.errorMessage = err.error?.detail || "Something went wrong.";
        }
      }
    });
  }
}