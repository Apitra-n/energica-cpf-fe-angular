import {
  Component,
  OnInit,
  ViewChild,
  AfterViewInit
} from '@angular/core';

import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

interface AlarmHistoryItem {
  id: number;
  level: 'Critical' | 'Warning' | 'Info';
  alarmName: string;
  module: string;
  device: string;
  parameter: string;
  condition: string;
  alarmValue: string;
  message: string;
  timestamp: Date;
  ackBy: string;
  type: string;
  status: 'On' | 'Off';
  acknowledgement: 'Acknowledged' | 'Unacknowledged';
}

interface AlarmFilters {
  startDate: Date | null;
  endDate: Date | null;
  level: string;
  module: string;
  status: string;
  type: string;
}

@Component({
  selector: 'app-alarm',
  standalone: false,
  templateUrl: './alarm.html',
  styleUrl: './alarm.scss'
})
export class Alarm implements OnInit, AfterViewInit {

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
    'alarmValue',
    'message',
    'timestamp',
    'ackBy',
    'type',
    'status',
    'acknowledgement'
  ];

  levels = ['All Levels', 'Critical', 'Warning', 'Info'];
  modules = ['All Modules', 'Cooling System', 'Thermal Camera', 'System & Comm'];
  statuses = ['All Status', 'On', 'Off'];
  types = ['All Types', 'Cooling', 'System'];

  filters: AlarmFilters = {
    startDate: new Date(2026, 8, 1),
    endDate: new Date(2026, 8, 7),
    level: 'All Levels',
    module: 'All Modules',
    status: 'All Status',
    type: 'All Types'
  };

  dataSource = new MatTableDataSource<AlarmHistoryItem>([]);

  mockData: AlarmHistoryItem[] = [
    {
      id: 1,
      level: 'Critical',
      alarmName: 'Temperature Critical High',
      module: 'Cooling System',
      device: 'Overflow Sensor',
      parameter: 'Temperature',
      condition: '> 32°C',
      alarmValue: '6.1°C',
      message: 'Overflow temperature exceeded threshold',
      timestamp: new Date(2026, 8, 7, 12, 7, 33),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 2,
      level: 'Critical',
      alarmName: 'No Cooling Response',
      module: 'Cooling System',
      device: 'Ice Valve D1',
      parameter: 'Cooling Response',
      condition: '≤ 200V',
      alarmValue: 'No Data',
      message: 'No cooling response detected',
      timestamp: new Date(2026, 8, 7, 11, 45, 21),
      ackBy: 'admin@gmail.com',
      type: 'Cooling',
      status: 'Off',
      acknowledgement: 'Acknowledged'
    },
    {
      id: 3,
      level: 'Critical',
      alarmName: 'Valve Offline',
      module: 'Cooling System',
      device: 'Ice Valve D2',
      parameter: 'Valve Status',
      condition: '> 32°C',
      alarmValue: 'Offline',
      message: 'Ice valve is not responding',
      timestamp: new Date(2026, 8, 7, 11, 30, 15),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 4,
      level: 'Critical',
      alarmName: 'Sensor Offline',
      module: 'Cooling System',
      device: 'Temp Sensor T6',
      parameter: 'Temperature',
      condition: '< 1,500 L',
      alarmValue: 'Offline',
      message: 'Temperature sensor disconnected',
      timestamp: new Date(2026, 8, 7, 10, 55, 42),
      ackBy: 'admin@gmail.com',
      type: 'Cooling',
      status: 'Off',
      acknowledgement: 'Acknowledged'
    },
    {
      id: 5,
      level: 'Warning',
      alarmName: 'Temperature Above Setpoint',
      module: 'Cooling System',
      device: 'Temp Sensor T1',
      parameter: 'Temperature',
      condition: '> 70%RH',
      alarmValue: '3.8°C',
      message: 'Temperature remains above setpoint',
      timestamp: new Date(2026, 8, 7, 10, 22, 18),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 6,
      level: 'Warning',
      alarmName: 'Cooling Delay Detected',
      module: 'Cooling System',
      device: 'Ice Valve D1',
      parameter: 'Temperature',
      condition: '< 180 Pa',
      alarmValue: '3.2°C',
      message: 'Cooling response delayed',
      timestamp: new Date(2026, 8, 7, 10, 22, 18),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 7,
      level: 'Warning',
      alarmName: 'Valve Open Too Long',
      module: 'Cooling System',
      device: 'Ice Valve D1',
      parameter: 'Temperature',
      condition: '> 20%',
      alarmValue: '12 min',
      message: 'Ice valve has remained open too long',
      timestamp: new Date(2026, 8, 7, 10, 22, 18),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 8,
      level: 'Critical',
      alarmName: 'Chicken Temp Critical High',
      module: 'Thermal Camera',
      device: 'Thermal Camera 01',
      parameter: 'Temperature',
      condition: '> 1000 ppm',
      alarmValue: 'Offline',
      message: 'Chicken surface temperature exceeded limit',
      timestamp: new Date(2026, 8, 7, 10, 22, 18),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 9,
      level: 'Critical',
      alarmName: 'Thermal Camera Offline',
      module: 'Thermal Camera',
      device: 'Thermal Camera 01',
      parameter: 'Chicken Temp',
      condition: '> 1000 ppm',
      alarmValue: 'Offline',
      message: 'Thermal camera connection lost',
      timestamp: new Date(2026, 8, 7, 10, 22, 18),
      ackBy: '-',
      type: 'Cooling',
      status: 'On',
      acknowledgement: 'Unacknowledged'
    },
    {
      id: 10,
      level: 'Critical',
      alarmName: 'Edge Communication Lost',
      module: 'System & Comm',
      device: 'Edge Computer 01',
      parameter: 'Chicken Temp',
      condition: '> 1000 ppm',
      alarmValue: 'Disconnected',
      message: 'Communication with edge computer lost',
      timestamp: new Date(2026, 8, 7, 9, 48, 33),
      ackBy: 'admin@gmail.com',
      type: 'System',
      status: 'Off',
      acknowledgement: 'Acknowledged'
    }
  ];

  ngOnInit(): void {
    this.dataSource.data = this.mockData;
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  applyFilters(): void {
    const filtered = this.mockData.filter(item => {

      const date = new Date(
        item.timestamp.getFullYear(),
        item.timestamp.getMonth(),
        item.timestamp.getDate()
      );

      const start = this.filters.startDate
        ? new Date(
            this.filters.startDate.getFullYear(),
            this.filters.startDate.getMonth(),
            this.filters.startDate.getDate()
          )
        : null;

      const end = this.filters.endDate
        ? new Date(
            this.filters.endDate.getFullYear(),
            this.filters.endDate.getMonth(),
            this.filters.endDate.getDate()
          )
        : null;

      const matchDate =
        (!start || date >= start) &&
        (!end || date <= end);

      const matchLevel =
        this.filters.level === 'All Levels' ||
        item.level === this.filters.level;

      const matchModule =
        this.filters.module === 'All Modules' ||
        item.module === this.filters.module;

      const matchStatus =
        this.filters.status === 'All Status' ||
        item.status === this.filters.status;

      const matchType =
        this.filters.type === 'All Types' ||
        item.type === this.filters.type;

      return (
        matchDate &&
        matchLevel &&
        matchModule &&
        matchStatus &&
        matchType
      );
    });

    this.dataSource.data = filtered;
    this.paginator?.firstPage();
  }

  resetFilters(): void {
    this.filters = {
      startDate: null,
      endDate: null,
      level: 'All Levels',
      module: 'All Modules',
      status: 'All Status',
      type: 'All Types'
    };

    this.dataSource.data = this.mockData;
    this.paginator?.firstPage();
  }
}