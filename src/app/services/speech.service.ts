import { Injectable, NgZone } from '@angular/core';
import { Observable } from 'rxjs';

type SpeechRecognitionType = any;

@Injectable({ providedIn: 'root' })
export class SpeechService {
  private recognition: SpeechRecognitionType | null = null;

  constructor(private zone: NgZone) {
    const { webkitSpeechRecognition, SpeechRecognition } = window as any;
    const SR = SpeechRecognition || webkitSpeechRecognition;
    if (SR) {
      this.recognition = new SR();
      this.recognition.lang = 'en-US';
      this.recognition.interimResults = true;
      this.recognition.continuous = true;
    } else {
      this.recognition = null;
    }
  }

  supported(): boolean {
    return !!this.recognition;
  }

  start(): Observable<{ interim: string; final?: string }> {
    if (!this.recognition) {
      throw new Error('SpeechRecognition not supported in this browser');
    }
    return new Observable(observer => {
      this.recognition!.onresult = (event: any) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const res = event.results[i];
          if (res.isFinal) finalText += res[0].transcript;
          else interim += res[0].transcript;
        }
        // run inside zone so Angular change detection works
        this.zone.run(() => observer.next({ interim, final: finalText || undefined }));
      };

      this.recognition!.onend = () => { observer.complete(); };
      this.recognition!.onerror = (err: any) => { observer.error(err); };

      try { this.recognition!.start(); } catch (e) { /* already started */ }
      return () => {
        try { this.recognition!.stop(); } catch (e) {}
      };
    });
  }

  stop() {
    try { this.recognition?.stop(); } catch (e) {}
  }
}
