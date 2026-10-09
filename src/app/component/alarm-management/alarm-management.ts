import {
  AfterViewInit,
  Component,
  OnInit,
  ViewChild
} from '@angular/core';

import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

import {
  AlarmTaskDialog,
  AlarmTaskFormData,
  AlarmLevel
} from './alarm-task-dialog';

export interface AlarmTask {
  id: number;
  alarmName: string;
  level: AlarmLevel;
  module: string;
  device: string;
  parameter: string;
  operator: string;
  threshold: number | null;
  unit: string;
  condition: string;
  updated: Date;
  currentStatus: 'Normal' | 'Alarm';
  taskStatus: 'Active' | 'Inactive';
  notifyLine: boolean;
  notifyEmail: boolean;
}

@Component({
  selector: 'app-alarm-management',
  standalone: false,
  templateUrl: './alarm-management.html',
  styleUrl: './alarm-management.scss'
})
export class AlarmManagement implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator)
  paginator!: MatPaginator;

  displayedColumns: string[] = [
    'no',
    'level',
    'alarmName',
    'module',
    'device',
    'parameter',
    'condition',
    'updated',
    'currentStatus',
    'taskStatus',
    'actions'
  ];

  search = '';
  selectedLevel = 'All Levels';
  selectedModule = 'All Modules';

  levels = [
    'All Levels',
    'Information',
    'Warning',
    'Critical'
  ];

  modules = [
    'All Modules',
    'Cooling System',
    'Thermal Camera',
    'System & Comm'
  ];

  dataSource = new MatTableDataSource<AlarmTask>([]);

  mockData: AlarmTask[] = [
    {
      id: 1,
      alarmName: 'Temperature Critical High',
      level: 'Critical',
      module: 'Cooling System',
      device: 'Ice Valve',
      parameter: 'Temperature',
      operator: '>',
      threshold: 32,
      unit: '°C',
      condition: '> 32°C',
      updated: new Date(2026, 7, 4, 14, 29),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: true
    },
    {
      id: 2,
      alarmName: 'No Cooling Response',
      level: 'Critical',
      module: 'Cooling System',
      device: 'Ice Valve',
      parameter: 'Voltage',
      operator: '<=',
      threshold: 200,
      unit: 'V',
      condition: '≤ 200V',
      updated: new Date(2026, 5, 24, 13, 25),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: false
    },
    {
      id: 3,
      alarmName: 'Valve Offline',
      level: 'Critical',
      module: 'Cooling System',
      device: 'Ice Valve D1',
      parameter: 'Temperature',
      operator: '>',
      threshold: 32,
      unit: '°C',
      condition: '> 32°C',
      updated: new Date(2026, 4, 20, 13, 57),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: true
    },
    {
      id: 4,
      alarmName: 'Sensor Offline',
      level: 'Critical',
      module: 'Cooling System',
      device: 'Ice Valve D2',
      parameter: 'Volume',
      operator: '<',
      threshold: 1500,
      unit: 'L',
      condition: '< 1,500 L',
      updated: new Date(2026, 3, 15, 9, 12),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: false,
      notifyEmail: true
    },
    {
      id: 5,
      alarmName: 'Temperature Above Setpoint',
      level: 'Warning',
      module: 'Cooling System',
      device: 'TEMP/HU #2 (SERVER ROOM)',
      parameter: 'Humidity',
      operator: '>',
      threshold: 70,
      unit: '%RH',
      condition: '> 70%RH',
      updated: new Date(2026, 2, 28, 16, 33),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: false
    },
    {
      id: 6,
      alarmName: 'Cooling Delay Detected',
      level: 'Warning',
      module: 'Cooling System',
      device: 'Temp Sensor T1',
      parameter: 'Pressure',
      operator: '<',
      threshold: 180,
      unit: 'Pa',
      condition: '< 180 Pa',
      updated: new Date(2026, 2, 10, 11, 20),
      currentStatus: 'Alarm',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: true
    },
    {
      id: 7,
      alarmName: 'Valve Open Too Long',
      level: 'Warning',
      module: 'Cooling System',
      device: 'Temp Sensor T6',
      parameter: 'Humidity',
      operator: '<=',
      threshold: 20,
      unit: '%RH',
      condition: '≤ 20%',
      updated: new Date(2026, 1, 22, 8, 45),
      currentStatus: 'Normal',
      taskStatus: 'Inactive',
      notifyLine: false,
      notifyEmail: false
    },
    {
      id: 8,
      alarmName: 'Chicken Temp Critical High',
      level: 'Critical',
      module: 'Thermal Camera',
      device: 'Thermal Camera 01',
      parameter: 'Chicken Temp',
      operator: '>',
      threshold: 1000,
      unit: 'ppm',
      condition: '> 1000 ppm',
      updated: new Date(2026, 0, 15, 15, 15),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: true
    },
    {
      id: 9,
      alarmName: 'No Cooling Impact on Chicken',
      level: 'Critical',
      module: 'Thermal Camera',
      device: 'Thermal Camera 02',
      parameter: 'Chicken Temp',
      operator: '>',
      threshold: 1000,
      unit: 'ppm',
      condition: '> 1000 ppm',
      updated: new Date(2026, 0, 15, 15, 15),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: false
    },
    {
      id: 10,
      alarmName: 'Thermal Camera Offline',
      level: 'Critical',
      module: 'Thermal Camera',
      device: 'Thermal Camera 03',
      parameter: 'Chicken Temp',
      operator: '>',
      threshold: 1000,
      unit: 'ppm',
      condition: '> 1000 ppm',
      updated: new Date(2026, 0, 15, 15, 15),
      currentStatus: 'Normal',
      taskStatus: 'Active',
      notifyLine: true,
      notifyEmail: true
    }
  ];

  constructor(private dialog: MatDialog) {}

  ngOnInit(): void {
    this.dataSource.data = [...this.mockData];
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  applyFilters(): void {
    const keyword = this.search.trim().toLowerCase();

    this.dataSource.data = this.mockData.filter(item => {
      const matchSearch =
        !keyword ||
        [
          item.alarmName,
          item.module,
          item.device,
          item.parameter,
          item.condition
        ].some(value =>
          value.toLowerCase().includes(keyword)
        );

      const matchLevel =
        this.selectedLevel === 'All Levels' ||
        item.level === this.selectedLevel;

      const matchModule =
        this.selectedModule === 'All Modules' ||
        item.module === this.selectedModule;

      return matchSearch && matchLevel && matchModule;
    });

    this.paginator?.firstPage();
  }

  resetFilters(): void {
    this.search = '';
    this.selectedLevel = 'All Levels';
    this.selectedModule = 'All Modules';

    this.dataSource.data = [...this.mockData];
    this.paginator?.firstPage();
  }

  private formatCondition(
    operator: string,
    threshold: number | null,
    unit: string
  ): string {
    const operatorMap: Record<string, string> = {
      '>=': '≥',
      '<=': '≤',
      '!=': '≠'
    };

    const symbol = operatorMap[operator] ?? operator;
    const number = threshold === null ? '' : threshold.toLocaleString('en-US');

    return `${symbol} ${number}${unit ? ` ${unit}` : ''}`.trim();
  }

  private toDialogData(item: AlarmTask): AlarmTaskFormData {
    return {
      id: item.id,
      alarmName: item.alarmName,
      level: item.level,
      module: item.module,
      device: item.device,
      parameter: item.parameter,
      operator: item.operator,
      threshold: item.threshold,
      unit: item.unit,
      taskStatus: item.taskStatus,
      notifyLine: item.notifyLine,
      notifyEmail: item.notifyEmail
    };
  }

  openCreateDialog(): void {
    const ref = this.dialog.open<
      AlarmTaskDialog,
      AlarmTaskFormData | null,
      AlarmTaskFormData
    >(AlarmTaskDialog, {
      width: '710px',
      maxWidth: '95vw',
      maxHeight: '95vh',
      autoFocus: false,
      data: null
    });

    ref.afterClosed().subscribe(result => {
      if (!result) return;

      const nextId =
        Math.max(0, ...this.mockData.map(item => item.id)) + 1;

      const newAlarm: AlarmTask = {
        ...result,
        id: nextId,
        condition: this.formatCondition(
          result.operator,
          result.threshold,
          result.unit
        ),
        updated: new Date(),
        currentStatus: 'Normal'
      };

      this.mockData = [newAlarm, ...this.mockData];
      this.applyFilters();
    });
  }

  openEditDialog(item: AlarmTask): void {
    const ref = this.dialog.open<
      AlarmTaskDialog,
      AlarmTaskFormData,
      AlarmTaskFormData
    >(AlarmTaskDialog, {
      width: '710px',
      maxWidth: '95vw',
      maxHeight: '95vh',
      autoFocus: false,
      data: this.toDialogData(item)
    });

    ref.afterClosed().subscribe(result => {
      if (!result) return;

      this.mockData = this.mockData.map(row => {
        if (row.id !== item.id) return row;

        return {
          ...row,
          ...result,
          id: row.id,
          condition: this.formatCondition(
            result.operator,
            result.threshold,
            result.unit
          ),
          updated: new Date()
        };
      });

      this.applyFilters();
    });
  }

  deleteAlarm(item: AlarmTask): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.alarmName}"?`
    );

    if (!confirmed) return;

    this.mockData = this.mockData.filter(
      row => row.id !== item.id
    );

    this.applyFilters();
  }
}