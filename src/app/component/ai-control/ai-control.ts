import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { ECharts, EChartsOption } from 'echarts';

interface Tank {
  id: number;
  name: string;
  dispenser: string;
  iceDrop: 'OPEN' | 'CLOSED';
  targetTemp: number;
  currentTemp: number;
  decision: string;
  duration: number | null;
  predictedTemp: number;
  updatedAt: string;
  description: string;
}

interface DecisionHistory {
  id: number;
  timestamp: string;
  tank: string;
  currentTemp: number;
  targetTemp: number;
  decision: string;
  duration: number | null;
  predictedTemp: number;
  actualTemp: number | null;
  difference: number | null;
  status: 'Waiting Result' | 'Completed';
}

interface ChartData {
  times: string[];
  actual: number[];
  predicted: number[];
  iceDrop?: {
    start: string;
    end: string;
    duration: number;
  };
}

@Component({
  selector: 'app-ai-control',
  standalone: false,
  templateUrl: './ai-control.html',
  styleUrl: './ai-control.scss',
})
export class AiControl implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('tank1Chart')
  tank1ChartRef!: ElementRef<HTMLDivElement>;

  @ViewChild('tank2Chart')
  tank2ChartRef!: ElementRef<HTMLDivElement>;

  private charts: ECharts[] = [];
  private resizeObserver?: ResizeObserver;

  // AI Operation
  aiStatus = 'Running';
  controlMode = 'AUTO';
  modelVersion = 'v1.2.0';
  lastProcessed = '24 Sep 2026 14:32:10';
  lastUpdated = '15 Sep 2026';
  startDate: Date | null = new Date(2026, 8, 24);
  endDate: Date | null = new Date(2026, 8, 24);

  // Tank Summary
  tanks: Tank[] = [
    {
      id: 1,
      name: 'Tank 1',
      dispenser: 'D1',
      iceDrop: 'OPEN',
      targetTemp: 3.0,
      currentTemp: 2.7,
      decision: 'Ice Released',
      duration: 60,
      predictedTemp: 2.9,
      updatedAt: '24 Sep 2026 14:28:15',
      description: 'After releasing ice 60 sec',
    },
    {
      id: 2,
      name: 'Tank 2',
      dispenser: 'D2',
      iceDrop: 'CLOSED',
      targetTemp: 3.0,
      currentTemp: 2.9,
      decision: 'Ice Not Released',
      duration: null,
      predictedTemp: 2.8,
      updatedAt: '24 Sep 2026 14:25:03',
      description: 'After releasing ice 10 min',
    },
  ];

  // Graph Mock Data
  tank1Graph: ChartData = {
    times: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'],
    actual: [3.4, 3.1, 2.8, 3.5, 2.7, 2.8],
    predicted: [3.3, 3.0, 2.9, 3.0, 2.9, 2.9],
    iceDrop: {
      start: '13:30',
      end: '14:00',
      duration: 60,
    },
  };

  tank2Graph: ChartData = {
    times: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'],
    actual: [2.9, 3.4, 3.2, 3.3, 3.0, 2.9],
    predicted: [3.0, 3.1, 3.1, 3.0, 2.9, 2.8],
  };

  // History
  histories: DecisionHistory[] = [
    {
      id: 1,
      timestamp: '2026-09-24T14:28:15',
      tank: 'Tank 1 (D1)',
      currentTemp: 3.6,
      targetTemp: 3.0,
      decision: 'Released Ice',
      duration: 60,
      predictedTemp: 2.9,
      actualTemp: null,
      difference: null,
      status: 'Waiting Result',
    },
    {
      id: 2,
      timestamp: '2026-09-24T14:25:03',
      tank: 'Tank 2 (D2)',
      currentTemp: 3.1,
      targetTemp: 3.0,
      decision: 'Ice Not Released',
      duration: null,
      predictedTemp: 2.8,
      actualTemp: 2.9,
      difference: 0.1,
      status: 'Completed',
    },
    {
      id: 3,
      timestamp: '2026-09-24T14:10:42',
      tank: 'Tank 1 (D1)',
      currentTemp: 3.5,
      targetTemp: 3.0,
      decision: 'Released Ice',
      duration: 45,
      predictedTemp: 3.0,
      actualTemp: 3.1,
      difference: 0.1,
      status: 'Completed',
    },
    {
      id: 4,
      timestamp: '2026-09-24T13:50:18',
      tank: 'Tank 2 (D2)',
      currentTemp: 3.4,
      targetTemp: 3.0,
      decision: 'Released Ice',
      duration: 60,
      predictedTemp: 2.9,
      actualTemp: 2.8,
      difference: -0.1,
      status: 'Completed',
    },
    {
      id: 5,
      timestamp: '2026-09-24T13:32:05',
      tank: 'Tank 1 (D1)',
      currentTemp: 3.2,
      targetTemp: 3.0,
      decision: 'Released Ice',
      duration: 60,
      predictedTemp: 2.8,
      actualTemp: 2.9,
      difference: 0.1,
      status: 'Completed',
    },
  ];

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  get filteredHistories(): DecisionHistory[] {
    if (!this.startDate || !this.endDate) {
      return this.histories;
    }

    const start = this.toDateKey(this.startDate);
    const end = this.toDateKey(this.endDate);

    return this.histories.filter((item) => {
      const date = item.timestamp.slice(0, 10);
      return date >= start && date <= end;
    });
  }

  get dateRangeLabel(): string {
    if (!this.startDate || !this.endDate) {
      return '';
    }

    const format = (date: Date): string =>
      date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

    return `${format(this.startDate)} 00:00 - ${format(this.endDate)} 23:59`;
  }

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    // Dynamic import ป้องกันปัญหา SSR
    const echarts = await import('echarts');

    const chart1 = echarts.init(this.tank1ChartRef.nativeElement);
    const chart2 = echarts.init(this.tank2ChartRef.nativeElement);

    this.charts = [chart1, chart2];

    chart1.setOption(this.createChartOption(this.tank1Graph));
    chart2.setOption(this.createChartOption(this.tank2Graph));

    this.resizeObserver = new ResizeObserver(() => {
      this.charts.forEach((chart) => chart.resize());
    });

    this.resizeObserver.observe(this.tank1ChartRef.nativeElement);
    this.resizeObserver.observe(this.tank2ChartRef.nativeElement);
  }

  private createChartOption(data: ChartData): EChartsOption {
    return {
      animationDuration: 400,

      color: ['#3B82F6', '#93C5FD', '#EF4444'],

      tooltip: {
        trigger: 'axis',
        valueFormatter: (value) => `${value}°C`,
      },

      legend: {
        top: 0,
        right: 0,
        itemWidth: 12,
        itemHeight: 3,
        textStyle: {
          fontSize: 9,
          color: '#64748B',
        },
      },

      grid: {
        top: 32,
        left: 34,
        right: 12,
        bottom: 25,
      },

      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.times,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#94A3B8',
          fontSize: 9,
        },
      },

      yAxis: {
        type: 'value',
        min: 0,
        max: 6,
        interval: 1,
        axisLine: { show: false },
        axisLabel: {
          color: '#94A3B8',
          fontSize: 9,
          formatter: '{value}.0',
        },
        splitLine: {
          lineStyle: { color: '#EDF2F7' },
        },
      },

      series: [
        {
          name: 'Actual Temp',
          type: 'line',
          data: data.actual,
          symbol: 'none',
          lineStyle: {
            width: 2,
            color: '#3B82F6',
          },
          markArea: data.iceDrop
            ? {
                silent: true,
                itemStyle: {
                  color: '#3B82F615',
                },
                label: {
                  show: true,
                  position: 'insideTop',
                  color: '#2563EB',
                  fontSize: 9,
                  formatter: `Ice Drop ${data.iceDrop.duration} s`,
                },
                data: [[{ xAxis: data.iceDrop.start }, { xAxis: data.iceDrop.end }]],
              }
            : undefined,
        },
        {
          name: 'Predicted Temp',
          type: 'line',
          data: data.predicted,
          symbol: 'none',
          lineStyle: {
            width: 1.5,
            type: 'dashed',
            color: '#93C5FD',
          },
        },
        {
          name: 'Target (3.0°C)',
          type: 'line',
          data: data.times.map(() => 3),
          symbol: 'none',
          lineStyle: {
            width: 1.5,
            type: 'dashed',
            color: '#EF4444',
          },
        },
      ],
    };
  }

  formatTemp(value: number): string {
    return `${value.toFixed(1)}°C`;
  }

  formatDifference(value: number | null): string {
    if (value === null) return '-';
    return value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1);
  }

  formatTimestamp(value: string): string {
    const date = new Date(value);

    return date
      .toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
      .replace(',', '');
  }

  exportCSV(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const headers = [
      'Time',
      'Tank',
      'Current Temp (C)',
      'Target Temp (C)',
      'AI Decision',
      'Duration (s)',
      'Predicted Temp (C)',
      'Actual Temp After (C)',
      'Difference (C)',
      'Status',
    ];

    const rows = this.filteredHistories.map((item) => [
      this.formatTimestamp(item.timestamp),
      item.tank,
      item.currentTemp,
      item.targetTemp,
      item.decision,
      item.duration ?? '',
      item.predictedTemp,
      item.actualTemp ?? '',
      item.difference ?? '',
      item.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    const start = this.startDate
      ? this.toDateKey(this.startDate)
      : 'all';

    const end = this.endDate
      ? this.toDateKey(this.endDate)
      : 'all';

    link.download = `ai_decision_${start}_${end}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.charts.forEach((chart) => chart.dispose());
  }
}
