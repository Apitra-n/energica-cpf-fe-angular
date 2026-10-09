import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

export type AlarmLevel =
  | 'Information'
  | 'Warning'
  | 'Critical';

export type AlarmTaskStatus =
  | 'Active'
  | 'Inactive';

export interface AlarmTaskFormData {
  id?: number;
  alarmName: string;
  level: AlarmLevel;
  module: string;
  device: string;
  parameter: string;
  operator: string;
  threshold: number | null;
  unit: string;
  taskStatus: AlarmTaskStatus;
  notifyLine: boolean;
  notifyEmail: boolean;
}

@Component({
  selector: 'app-alarm-task-dialog',
  standalone: false,
  templateUrl: './alarm-task-dialog.html',
  styleUrl: './alarm-task-dialog.scss'
})
export class AlarmTaskDialog {
  isEdit: boolean;

  modules = [
    'Cooling System',
    'Thermal Camera',
    'System & Comm'
  ];

  devicesByModule: Record<string, string[]> = {
    'Cooling System': [
      'Ice Valve',
      'Ice Valve D1',
      'Ice Valve D2',
      'Temp Sensor T1',
      'Temp Sensor T6',
      'TEMP/HU #2 (SERVER ROOM)'
    ],
    'Thermal Camera': [
      'Thermal Camera 01',
      'Thermal Camera 02',
      'Thermal Camera 03'
    ],
    'System & Comm': [
      'Edge Computer 01'
    ]
  };

  parameters = [
    { value: 'Temperature', unit: '°C' },
    { value: 'Chicken Temp', unit: '°C' },
    { value: 'Humidity', unit: '%RH' },
    { value: 'Pressure', unit: 'Pa' },
    { value: 'Voltage', unit: 'V' },
    { value: 'Duration', unit: 'min' },
    { value: 'Volume', unit: 'L' }
  ];

  operators = [
    { value: '>', label: '> Greater than' },
    { value: '>=', label: '≥ Greater than or equal' },
    { value: '<', label: '< Less than' },
    { value: '<=', label: '≤ Less than or equal' },
    { value: '=', label: '= Equal to' },
    { value: '!=', label: '≠ Not equal to' }
  ];

  form;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AlarmTaskDialog>,
    @Inject(MAT_DIALOG_DATA)
    public data: AlarmTaskFormData | null
  ) {
    this.isEdit = !!data;

    this.form = this.fb.group({
      alarmName: [
        data?.alarmName ?? '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],
      taskStatus: [
        data?.taskStatus ?? 'Active',
        Validators.required
      ],
      notifyLine: [
        data?.notifyLine ?? false
      ],
      notifyEmail: [
        data?.notifyEmail ?? false
      ],
      module: [
        data?.module ?? '',
        Validators.required
      ],
      device: [
        data?.device ?? '',
        Validators.required
      ],
      level: [
        data?.level ?? 'Information',
        Validators.required
      ],
      parameter: [
        data?.parameter ?? '',
        Validators.required
      ],
      operator: [
        data?.operator ?? '',
        Validators.required
      ],
      threshold: [
        data?.threshold ?? null,
        Validators.required
      ],
      unit: [
        data?.unit ?? ''
      ]
    });
  }

  get availableDevices(): string[] {
    const module = this.form.controls.module.value ?? '';

    return this.devicesByModule[module] ?? [];
  }

  onModuleChange(): void {
    this.form.patchValue({
      device: ''
    });
  }

  onParameterChange(): void {
    const selectedParameter = this.parameters.find(
      item => item.value === this.form.controls.parameter.value
    );

    this.form.patchValue({
      unit: selectedParameter?.unit ?? ''
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const result: AlarmTaskFormData = {
      id: this.data?.id,
      alarmName: value.alarmName ?? '',
      level: (value.level ?? 'Information') as AlarmLevel,
      module: value.module ?? '',
      device: value.device ?? '',
      parameter: value.parameter ?? '',
      operator: value.operator ?? '',
      threshold: value.threshold === null
        ? null
        : Number(value.threshold),
      unit: value.unit ?? '',
      taskStatus: (value.taskStatus ?? 'Active') as AlarmTaskStatus,
      notifyLine: value.notifyLine ?? false,
      notifyEmail: value.notifyEmail ?? false
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}