import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { SignupComponent } from './auth/signup/signup.component';
import { ChatInterfaceComponent } from './chat/chat-interface/chat-interface.component';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component'; // Import add kiya

export const routes: Routes = [
  // 1. Home path redirect to login
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  
  // 2. Login Page
  { path: 'login', component: LoginComponent },
  
  // 3. Signup Page
  { path: 'signup', component: SignupComponent },
  
  // 4. Chat Page
  { path: 'chat', component: ChatInterfaceComponent },

  // 5. Admin Dashboard Page
  { path: 'admin', component: AdminDashboardComponent },

  // 6. Wildcard redirect to login
  { path: '**', redirectTo: 'login' }
];