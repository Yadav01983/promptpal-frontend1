import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ChatService } from '../../services/chat.service';
import { PdfService } from '../../services/pdf.service';

@Component({
  selector: 'app-chat-interface',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './chat-interface.component.html',
  styleUrl: './chat-interface.component.scss'
})
export class ChatInterfaceComponent implements OnInit, AfterViewChecked {
  @ViewChild('chatWindow') private chatWindow!: ElementRef;

  userInput: string = '';
  feedbackText: string = '';
  isAdmin: boolean = false; 
  messages: any[] = [];
  sessions: any[] = []; 
  currentSessionId: number | null = null; 
  isTyping: boolean = false;
  
  userName: string = 'User';
  fullName: string = '';

  selectedFile: File | null = null;
  selectedImagePreview: string | null = null;

  constructor(
    private chatService: ChatService,
    private pdfService: PdfService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit() {
    // 1. User Info load 
    this.userName = localStorage.getItem('user') || 'User';
    this.fullName = localStorage.getItem('full_name') || '';
   
    const adminStatus = localStorage.getItem('is_superuser');
    this.isAdmin = adminStatus === 'true';

    console.log("Interface Loaded. Admin Mode:", this.isAdmin);
    
    this.loadAllSessions();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  submitFeedback() {
    if (!this.feedbackText.trim()) return;
    const userId = localStorage.getItem('user_id');
    const payload = {
      user_id: userId,
      comment: this.feedbackText
    };
    
    this.http.post('http://127.0.0.1:8000/feedback', payload).subscribe({
      next: () => {
        alert("Feedback received! Thank You.");
        this.feedbackText = '';
      },
      error: (err) => console.error("Feedback error:", err)
    });
  }

  onLogout() {
    if (confirm("Are you sure you want to logOut?")) {
      localStorage.clear();
      this.chatService.logout();
      this.router.navigate(['/login']);
    }
  }

  scrollToBottom(): void {
    try {
      if (this.chatWindow) {
        this.chatWindow.nativeElement.scrollTop = this.chatWindow.nativeElement.scrollHeight;
      }
    } catch (err) { }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => { this.selectedImagePreview = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  removeSelectedImage() {
    this.selectedFile = null;
    this.selectedImagePreview = null;
  }

  loadAllSessions() {
    this.chatService.getSessions().subscribe({
      next: (data) => {
        this.sessions = data;
        if (this.sessions.length > 0 && !this.currentSessionId) {
          this.selectSession(this.sessions[0].id);
        }
      },
      error: (err) => console.error("Failed to load sessions:", err)
    });
  }

  selectSession(sessionId: number) {
    this.currentSessionId = sessionId;
    this.chatService.getHistory(sessionId).subscribe({
      next: (data) => this.messages = data,
      error: (err) => console.error("History retrieval error:", err)
    });
  }

  startNewChat() {
    this.chatService.createSession().subscribe({
      next: (res) => {
        this.currentSessionId = res.session_id;
        this.messages = []; 
        this.loadAllSessions();
      },
      error: (err) => console.error("Session creation failed:", err)
    });
  }

  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendToPromptPal();
    }
  }

  sendToPromptPal() {
    const prompt = this.userInput.trim();
    if ((!prompt && !this.selectedFile) || this.isTyping) return;
    if (!this.currentSessionId) {
      this.chatService.createSession().subscribe({
        next: (res) => {
          this.currentSessionId = res.session_id;
          this.executeChat(prompt);
          this.loadAllSessions();
        },
        error: (err) => console.error("Auto-session creation failed:", err)
      });
    } else {
      this.executeChat(prompt);
    }
  }

  private executeChat(prompt: string) {
    const displayPrompt = prompt || "Sent an image"; 
    this.messages.push({ role: 'user', content: displayPrompt });
    const messageToSend = prompt || "What is in this image?";
    this.userInput = ''; 
    this.isTyping = true;

    if (this.selectedFile) {
      this.chatService.sendImageMessage(messageToSend, this.currentSessionId!, this.selectedFile).subscribe({
        next: (res) => this.handleResponse(res),
        error: (err) => this.handleError(err)
      });
    } else {
      this.chatService.sendMessage(messageToSend, this.currentSessionId!).subscribe({
        next: (res) => this.handleResponse(res),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleResponse(res: any) {
    this.messages.push({ role: 'assistant', content: res.response });
    this.isTyping = false;
    this.removeSelectedImage();
    this.loadAllSessions();
  }

  private handleError(err: any) {
    console.error("Chat error:", err);
    this.isTyping = false;
    this.messages.push({ role: 'assistant', content: 'Connection lost. Please try again.' });
  }

  deleteChat(sessionId: number, event: Event) {
    event.stopPropagation(); 
    if (confirm("Are you sure you want to delete this conversation?")) {
      this.chatService.deleteSession(sessionId).subscribe({
        next: () => {
          if (this.currentSessionId === sessionId) {
            this.currentSessionId = null;
            this.messages = [];
          }
          this.loadAllSessions();
        },
        error: (err) => console.error("Delete operation failed:", err)
      });
    }
  }

  exportToPDF() {
    if (this.messages.length === 0) {
      alert("No messages found to export!");
      return;
    }
    this.pdfService.downloadChat(this.messages);
  }
}