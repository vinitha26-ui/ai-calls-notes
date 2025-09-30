import { Component, OnInit, NgZone } from '@angular/core';
import { ChatService } from '../../services/chat.service';

interface Message { sender: 'User'|'Bot'|'System'; text: string }

@Component({
  selector: 'app-call-notes',
  templateUrl: './call-notes.component.html',
  styleUrls: ['./call-notes.component.scss']
})
export class CallNotesComponent implements OnInit {

  messages: Message[] = [];
  recognition: any;
  listening = false;

  constructor(private chatService: ChatService, private ngZone: NgZone) {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        this.messages.push({ sender: 'User', text: transcript });
        this.sendToBot(transcript);
      };

      this.recognition.onend = () => {
        // Only set listening = false if bot is not speaking
        if (!window.speechSynthesis.speaking) {
          this.listening = false;
        }
      };
    } else {
      alert('Speech Recognition not supported in this browser.');
    }
  }

  ngOnInit(): void {}

  startListening() {
    if (this.recognition && !this.listening) {
      this.listening = true;
      this.recognition.start();
    }
  }

  sendToBot(userText: string) {
    this.chatService.sendMessage('123', userText).subscribe({
      next: (res: any) => {
        const botReply = res.reply || 'Sorry, I did not understand.';
        this.messages.push({ sender: 'Bot', text: botReply });
        this.speak(botReply);
      },
      error: (err) => {
        console.error(err);
        this.messages.push({ sender: 'Bot', text: 'Error connecting to server.' });
        this.listening = false; // enable listening if error occurs
      }
    });
  }

  speak(text: string) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';

      // Re-enable listening after bot finishes speaking
      utterance.onend = () => {
        // Run inside Angular zone so UI updates
      this.ngZone.run(() => {
        this.listening = false;
      });
      };

      window.speechSynthesis.speak(utterance);
    } else {
      // fallback: immediately enable listening
      this.listening = false;
    }
  }

  summarizeConversation() {
    if (!this.messages.length) {
      alert('No conversation to summarize.');
      return;
    }
  
    let summary = '--- Call Summary ---\n';
    this.messages.forEach(msg => {
      const time = new Date().toLocaleTimeString();
      summary += `[${time}] ${msg.sender}: ${msg.text}\n`;
    });
  
    // Show in alert (or you can display in HTML)
    alert(summary);
  
    // Optional: send to backend to save/email
    /*
    this.chatService.saveConversation(this.messages).subscribe({
      next: (res) => console.log('Conversation saved:', res),
      error: (err) => console.error('Error saving conversation:', err)
    });
    */
  }
  
}
