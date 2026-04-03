import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';

@Injectable({
  providedIn: 'root'
})
export class PdfService {
  constructor() {}

  downloadChat(messages: any[]) {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('PromptPal Chat Report', 10, 10);
    doc.setFontSize(12);
    
    let y = 30; // Vertical position
    messages.forEach((msg, index) => {
      const text = `${msg.role === 'user' ? 'You' : 'AI'}: ${msg.content}`;
      doc.text(text, 10, y, { maxWidth: 180 });
      y += 15; // Space for next line
      if (y > 280) { doc.addPage(); y = 20; } // New page logic
    });

    doc.save('PromptPal-Conversation.pdf');
  }
}