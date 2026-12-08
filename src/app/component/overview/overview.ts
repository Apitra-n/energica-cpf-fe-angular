import { Subscription } from 'rxjs';
import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import type { MqttClient } from 'mqtt';
import { MqttService } from '../../../services/mqtt.service';

interface TemperatureSensor {
  name: string;
  description: string;
  temperature: number;
  status: 'normal' | 'warning' | 'critical';
}

interface Notification {
  time: string;
  level: 'Critical' | 'Warning' | 'Info';
  event: string;
  status: 'Acknowledged' | 'Unacknowledged';
}

@Component({
  selector: 'app-overview',
  standalone: false,
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class Overview {
  private mqttSubscription?: Subscription;
  private readonly MQTT_TOPIC = '/demo_project/krungsri/water_leak';
  constructor(private mqttService: MqttService) {}
  sensors: TemperatureSensor[] = [
    {
      name: 'T1',
      description: 'Overflow',
      temperature: 6.8,
      status: 'critical',
    },
    {
      name: 'T2',
      description: '',
      temperature: 3.5,
      status: 'warning',
    },
    {
      name: 'T3',
      description: '',
      temperature: 3.2,
      status: 'normal',
    },
    {
      name: 'T4',
      description: '',
      temperature: 3.1,
      status: 'normal',
    },
    {
      name: 'T5',
      description: 'Fill Water',
      temperature: 2.8,
      status: 'normal',
    },
    {
      name: 'T6',
      description: 'Overflow',
      temperature: 6.2,
      status: 'critical',
    },
    {
      name: 'T7',
      description: '',
      temperature: 3.6,
      status: 'warning',
    },
    {
      name: 'T8',
      description: '',
      temperature: 3.1,
      status: 'normal',
    },
    {
      name: 'T9',
      description: '',
      temperature: 2.9,
      status: 'normal',
    },
    {
      name: 'T10',
      description: 'Fill Water',
      temperature: 2.7,
      status: 'normal',
    },
  ];

  notifications: Notification[] = [
    {
      time: '14:28:15',
      level: 'Critical',
      event: 'T1 Overflow Temperature High (6.8°C > 6.0°C)',
      status: 'Unacknowledged',
    },
    {
      time: '14:20:03',
      level: 'Critical',
      event: 'T6 Overflow Temperature High (6.2°C > 6.0°C)',
      status: 'Unacknowledged',
    },
    {
      time: '14:15:47',
      level: 'Warning',
      event: 'After Line Chicken Surface Temperature Out of Range (3.9°C < 2.0°C or > 5.0°C)',
      status: 'Acknowledged',
    },
    {
      time: '13:50:22',
      level: 'Warning',
      event: 'D2 No Ice (Expected ON)',
      status: 'Acknowledged',
    },
    {
      time: '13:32:18',
      level: 'Info',
      event: 'T10 Fill Water Temperature Low (2.7°C < 2.0°C)',
      status: 'Acknowledged',
    },
  ];

  ngOnInit(): void {
    this.mqtt_connect();
  }

  mqtt_connect(): void {
    this.mqttSubscription?.unsubscribe();

    this.mqttSubscription = this.mqttService.getMessages().subscribe(({ topic, message }) => {
      if (topic === this.MQTT_TOPIC) {
        console.log(message);
      }
    });
  }

  ngOnDestroy(): void {
    this.mqttSubscription?.unsubscribe();
  }
}
