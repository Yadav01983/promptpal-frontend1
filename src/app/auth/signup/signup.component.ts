import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignupComponent {
  fullName = '';
  username = '';
  email = ''; 
  password = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private chatService: ChatService 
  ) {}

  onSignup() {
    // 1. Precise Validation: Sabhi fields check karein (including Full Name)
    if (!this.username.trim() || !this.password || !this.email.trim() || !this.fullName.trim()) {
      this.errorMessage = "Name, Email, Username aur Password is Compulsory!";
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // 2. Data Preparation: Backend models ke key names se match hona chahiye
    const userData = {
      username: this.username.trim(),
      email: this.email.trim(),
      password: this.password,
      full_name: this.fullName.trim()
    };

    // 3. Backend Call
    this.chatService.register(userData).subscribe({
      next: (res) => {
        this.isLoading = false;
        console.log("Signup Success:", res);
        alert("Account created! Now log in and start chatting..");
        this.router.navigate(['/login']); // Redirect to login
      },
      error: (err) => {
        this.isLoading = false;
        console.error("Signup Error:", err);
        // Backend se exact error message dikhayenge (e.g., "Email already registered")
        this.errorMessage = err.error?.detail || "Registration failed. Details check Again!";
      }
    });
  }
}