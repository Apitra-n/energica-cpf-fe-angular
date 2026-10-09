import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  PLATFORM_ID,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import type { ECharts, EChartsOption } from 'echarts';

interface GraphItem {
  id: string;
  name: string;
}

interface GraphParameter {
  id: string;
  name: string;
  unit: string;
}

interface GraphModule {
  id: string;
  name: string;
  items: GraphItem[];
  parameters: GraphParameter[];
}

interface GraphPoint {
  date: string;
  value: number;
}

@Component({
  selector: 'app-graph',
  standalone: false,
  templateUrl: './graph.html',
  styleUrl: './graph.scss'
})
export class Graph implements AfterViewInit, OnDestroy {

  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('chartContainer')
  chartContainer?: ElementRef<HTMLDivElement>;

  private chart?: ECharts;
  private resizeObserver?: ResizeObserver;
  private echartsModule?: typeof import('echarts');

  // Mock Modules
  modules: GraphModule[] = [
    {
      id: 'temperature',
      name: 'Temperature',
      items: [
        { id: 't1', name: 'T1 Overflow Temp' },
        { id: 't2', name: 'T2 Tank Temperature' },
        { id: 't3', name: 'T3 Tank Temperature' },
        { id: 't4', name: 'T4 Tank Temperature' },
        { id: 't5', name: 'T5 Fill Water Temp' },
        { id: 't6', name: 'T6 Overflow Temp' },
        { id: 't7', name: 'T7 Tank Temperature' },
        { id: 't8', name: 'T8 Tank Temperature' },
        { id: 't9', name: 'T9 Tank Temperature' },
        { id: 't10', name: 'T10 Fill Water Temp' }
      ],
      parameters: [
        { id: 'temp', name: 'Temperature', unit: '°C' }
      ]
    },
    {
      id: 'energy',
      name: 'Energy',
      items: [
        { id: 'mdb1', name: 'MDB 1' },
        { id: 'mdb2', name: 'MDB 2' },
        { id: 'mdb3', name: 'MDB 3' }
      ],
      parameters: [
        { id: 'energy', name: 'Energy Consumption', unit: 'kWh' },
        { id: 'power', name: 'Active Power', unit: 'kW' },
        { id: 'voltage', name: 'Voltage', unit: 'V' },
        { id: 'current', name: 'Current', unit: 'A' }
      ]
    },
    {
      id: 'humidity',
      name: 'Humidity',
      items: [
        { id: 'h1', name: 'Humidity Sensor 1' },
        { id: 'h2', name: 'Humidity Sensor 2' }
      ],
      parameters: [
        { id: 'humidity', name: 'Relative Humidity', unit: '%' }
      ]
    },
    {
      id: 'pressure',
      name: 'Pressure',
      items: [
        { id: 'p1', name: 'Pressure Sensor 1' },
        { id: 'p2', name: 'Pressure Sensor 2' }
      ],
      parameters: [
        { id: 'pressure', name: 'Pressure', unit: 'bar' }
      ]
    }
  ];

  selectedModule = '';
  selectedItem = '';
  selectedParameter = '';

  startDate: Date | null = null;
  endDate: Date | null = null;

  applied = false;
  chartTitle = '';
  chartSubtitle = '';
  unit = '';

  graphData: GraphPoint[] = [];

  current = 0;
  average = 0;
  peak = 0;
  minimum = 0;

  get availableItems(): GraphItem[] {
    return this.modules.find(
      module => module.id === this.selectedModule
    )?.items ?? [];
  }

  get availableParameters(): GraphParameter[] {
    return this.modules.find(
      module => module.id === this.selectedModule
    )?.parameters ?? [];
  }

  get canApply(): boolean {
    return !!(
      this.selectedModule &&
      this.selectedItem &&
      this.selectedParameter &&
      this.startDate &&
      this.endDate &&
      this.startDate <= this.endDate
    );
  }

  onModuleChange(): void {
    this.selectedItem = '';
    this.selectedParameter = '';
  }

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    this.echartsModule = await import('echarts');
  }

  async apply(): Promise<void> {
    if (!this.canApply || !this.startDate || !this.endDate) return;

    const module = this.modules.find(
      item => item.id === this.selectedModule
    );

    const item = module?.items.find(
      value => value.id === this.selectedItem
    );

    const parameter = module?.parameters.find(
      value => value.id === this.selectedParameter
    );

    if (!module || !item || !parameter) return;

    this.chartTitle = `${parameter.name} Trend`;
    this.chartSubtitle = `${item.name} • ${parameter.name} (${parameter.unit})`;
    this.unit = parameter.unit;

    this.graphData = this.generateMockData(
      this.startDate,
      this.endDate,
      this.selectedModule,
      this.selectedItem,
      this.selectedParameter
    );

    this.calculateStatistics();
    this.applied = true;

    this.cdr.detectChanges();

    await this.renderChart();
  }

  private generateMockData(
    start: Date,
    end: Date,
    moduleId: string,
    itemId: string,
    parameterId: string
  ): GraphPoint[] {
    const points: GraphPoint[] = [];

    const startTime = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate()
    ).getTime();

    const endTime = new Date(
      end.getFullYear(),
      end.getMonth(),
      end.getDate()
    ).getTime();

    const dayMs = 86400000;
    const totalDays = Math.floor((endTime - startTime) / dayMs) + 1;

    const presets: Record<string, { base: number; amplitude: number }> = {
      temperature: { base: 23.2, amplitude: 2.5 },
      energy: { base: 420, amplitude: 80 },
      humidity: { base: 65, amplitude: 8 },
      pressure: { base: 2.5, amplitude: 0.5 }
    };

    const preset = presets[moduleId] ?? presets['temperature'];

    // ทำให้ข้อมูลจำลองคงที่สำหรับตัวเลือกเดียวกัน
    const seed = [...`${moduleId}-${itemId}-${parameterId}`]
      .reduce((sum, char) => sum + char.charCodeAt(0), 0);

    for (let i = 0; i < totalDays; i++) {
      const date = new Date(startTime + i * dayMs);

      const wave =
        Math.sin(i * 0.55 + seed * 0.01) * 0.65 +
        Math.cos(i * 0.23 + seed * 0.02) * 0.35;

      const value = Math.max(
        0,
        preset.base + wave * preset.amplitude
      );

      points.push({
        date: this.toDateKey(date),
        value: Number(value.toFixed(1))
      });
    }

    return points;
  }

  private calculateStatistics(): void {
    const values = this.graphData.map(item => item.value);

    if (!values.length) {
      this.current = 0;
      this.average = 0;
      this.peak = 0;
      this.minimum = 0;
      return;
    }

    this.current = values[values.length - 1];
    this.average = values.reduce((a, b) => a + b, 0) / values.length;
    this.peak = Math.max(...values);
    this.minimum = Math.min(...values);
  }

  private async renderChart(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    if (!this.echartsModule) {
      this.echartsModule = await import('echarts');
    }

    const element = this.chartContainer?.nativeElement;
    if (!element) return;

    this.chart?.dispose();
    this.resizeObserver?.disconnect();

    this.chart = this.echartsModule.init(element);

    const values = this.graphData.map(item => item.value);

    const option: EChartsOption = {
      animationDuration: 500,

      tooltip: {
        trigger: 'axis',
        valueFormatter: value => `${value} ${this.unit}`
      },

      grid: {
        top: 28,
        left: 45,
        right: 20,
        bottom: 35
      },

      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: this.graphData.map(item => item.date),
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: {
          color: '#64748B',
          fontSize: 10,
          formatter: (value: string) => value.slice(8, 10)
        }
      },

      yAxis: {
        type: 'value',
        scale: true,
        name: `${this.chartSubtitle.split(' • ')[1] ?? ''}`,
        nameLocation: 'end',
        nameTextStyle: {
          color: '#334155',
          fontSize: 11,
          align: 'left'
        },
        axisLabel: {
          color: '#64748B',
          fontSize: 10,
          formatter: `{value}${this.unit}`
        },
        splitLine: {
          lineStyle: {
            color: '#E7EDF5',
            type: 'dashed'
          }
        }
      },

      series: [
        {
          name: this.chartTitle,
          type: 'line',
          data: values,
          smooth: true,
          symbol: 'none',
          lineStyle: {
            color: '#3B82F6',
            width: 2
          },
          itemStyle: {
            color: '#3B82F6'
          },
         markLine: this.selectedModule === 'temperature'
          ? {
              silent: true,
              symbol: 'none',
              lineStyle: {
                color: '#93B4FF',
                type: 'dashed',
                width: 1.5
              },
              label: { show: false },
              data: [{ yAxis: 25 }]
            }
          : undefined
        }
      ]
    };

    this.chart.setOption(option);

    this.resizeObserver = new ResizeObserver(() => {
      this.chart?.resize();
    });

    this.resizeObserver.observe(element);
  }

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  downloadCSV(): void {
    if (!isPlatformBrowser(this.platformId) || !this.applied) return;

    const rows = [
      ['Date', this.chartSubtitle],
      ...this.graphData.map(item => [item.date, item.value])
    ];

    const csv = rows
      .map(row => row.join(','))
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `graph_${this.selectedItem}_${this.toDateKey(this.startDate!)}_${this.toDateKey(this.endDate!)}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.chart?.dispose();
  }

  async openFullscreen(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    const element = this.chartContainer?.nativeElement;
    if (!element) return;

    if (!document.fullscreenElement) {
      await element.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }

    setTimeout(() => this.chart?.resize(), 100);
  }
}