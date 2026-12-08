import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

// 👇 Import MQTT browser build
import mqtt from 'mqtt';

@Injectable({
  providedIn: 'root'
})
export class MqttService {
  private client: any;
  private message$ = new Subject<{ topic: string; message: string }>();
  private connected$ = new BehaviorSubject<boolean>(false); // 👈 เพิ่ม status

  connect(
    brokerUrl: string,
    topic: string,
    username: string,
    password: string
  ): void {
    this.client = mqtt.connect(brokerUrl, {
      username,
      password,
      clean: true,
      connectTimeout: 4000,
      reconnectPeriod: 1000,
    });

    this.client.on('connect', () => {
      this.connected$.next(true); // ✅ แจ้งว่าเชื่อมต่อแล้ว

      this.client.subscribe(topic, (err: any) => {
        if (err) {
          console.error('Subscription error:', err);
        } 
      });
    });

    this.client.on('message', (topic: string, payload: any) => {
      this.message$.next({ topic, message: payload.toString() });
    });

    this.client.on('error', (err: any) => {
      console.error('❌ MQTT Error:', err);
    });

    this.client.on('close', () => {
      console.warn('🔌 MQTT disconnected');
      this.connected$.next(false); // ✅ แจ้งว่าเชื่อมต่อหลุด
    });
  }

  publish(topic: string, message: string): void {
    if (!this.client?.connected) {
      console.warn('⚠️ MQTT not connected');
      return;
    }
    this.client.publish(topic, message);
  }

  publish_object(topic: string, message: {}): void {
    if (!this.client?.connected) {
      console.warn('⚠️ MQTT not connected');
      return;
    }
    this.client.publish(topic, message);
  }

  getMessages(): Observable<{ topic: string; message: string }> {
    return this.message$.asObservable();
  }

  isConnected(): Observable<boolean> {
    return this.connected$.asObservable();
  }

  disconnect(): void {
    this.client?.end();
    this.connected$.next(false); // ✅ ปิด connection เอง
  }
}
