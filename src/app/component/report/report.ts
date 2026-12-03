import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, PLATFORM_ID, signal } from '@angular/core';
import type { EChartsOption } from 'echarts';

type ReportTab =
  | 'Total Summary'
  | 'Water Temp'
  | 'Chicken Temp'
  | 'Ice Release'
  | 'Notification'
  | 'AI Performance';

interface WaterSummaryRow {
  sensor: string;
  min: number;
  avg: number;
  max: number;
  baseline: string;
  outOfRange: number;
  group?: boolean;
}

@Component({
  selector: 'app-report',
  standalone: false,
  templateUrl: './report.html',
  styleUrl: './report.scss',
})
export class Report {
  activeTab: ReportTab = 'Total Summary';
  isBrowser = false;
  readonly isExporting = signal(false);
  readonly exportError = signal('');
  tabs: { name: ReportTab; icon: string }[] = [
    { name: 'Total Summary', icon: 'grid_view' },
    { name: 'Water Temp', icon: 'water_drop' },
    { name: 'Chicken Temp', icon: 'show_chart' },
    { name: 'Ice Release', icon: 'ac_unit' },
    { name: 'Notification', icon: 'notifications_none' },
    { name: 'AI Performance', icon: 'memory' },
  ];

  startDate = '2026-09-24';
  endDate = '2026-09-24';

  selectedTank = 'Tank 1 (T1–T5)';

  tanks = ['Tank 1 (T1–T5)', 'Tank 2 (T6–T10)'];

  waterRows: WaterSummaryRow[] = [
    { sensor: 'Tank 1 (D1)', min: 0, avg: 0, max: 0, baseline: '', outOfRange: 0, group: true },
    { sensor: 'T1–Overflow Temp', min: 2.9, avg: 3.6, max: 6.8, baseline: '≤6.0', outOfRange: 35 },
    { sensor: 'T2–In-Tank Temp 1', min: 2.1, avg: 2.8, max: 4.2, baseline: '≤6.0', outOfRange: 0 },
    { sensor: 'T3–In-Tank Temp 2', min: 1.9, avg: 2.6, max: 4.0, baseline: '≤6.0', outOfRange: 0 },
    { sensor: 'T4–In-Tank Temp 3', min: 1.8, avg: 2.4, max: 3.8, baseline: '≤6.0', outOfRange: 0 },
    {
      sensor: 'T5–Fill Water Temp',
      min: 1.9,
      avg: 2.7,
      max: 4.1,
      baseline: '≤4.0',
      outOfRange: 12,
    },
    { sensor: 'Tank 2 (D2)', min: 0, avg: 0, max: 0, baseline: '', outOfRange: 0, group: true },
    { sensor: 'T6–Overflow Temp', min: 2.6, avg: 3.4, max: 6.2, baseline: '≤6.0', outOfRange: 18 },
    { sensor: 'T7–In-Tank Temp 1', min: 2.0, avg: 2.7, max: 4.0, baseline: '≤6.0', outOfRange: 0 },
    { sensor: 'T8–In-Tank Temp 2', min: 1.8, avg: 2.5, max: 3.7, baseline: '≤6.0', outOfRange: 0 },
    { sensor: 'T9–In-Tank Temp 3', min: 1.7, avg: 2.3, max: 3.5, baseline: '≤6.0', outOfRange: 0 },
    {
      sensor: 'T10–Fill Water Temp',
      min: 1.8,
      avg: 2.6,
      max: 3.9,
      baseline: '≤4.0',
      outOfRange: 8,
    },
  ];

  chickenRows = [
    { location: 'Before Line', min: 31.2, avg: 33.8, max: 36.9 },
    { location: 'After Line', min: 2.8, avg: 4.1, max: 6.2 },
  ];

  iceRows = [
    { tank: 'D1 (Tank 1)', opens: 18, duration: 42 },
    { tank: 'D2 (Tank 2)', opens: 12, duration: 28 },
  ];

  notifications = [
    {
      level: 'Critical',
      count: 5,
      message: 'T1 Overflow Temp High, T6 Overflow Temp High, ...',
    },
    {
      level: 'Warning',
      count: 12,
      message: 'After Line Temp Out of Range, D2 No Ice, ...',
    },
    {
      level: 'Info',
      count: 3,
      message: 'T10 Fill Water Temp Low, Sensor Recovered, ...',
    },
  ];

  waterChartOption: EChartsOption = {
    animationDuration: 500,
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      bottom: 0,
      itemWidth: 10,
      itemHeight: 6,
      textStyle: { fontSize: 10 },
    },
    grid: {
      left: 42,
      right: 16,
      top: 20,
      bottom: 45,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
      axisLabel: { fontSize: 10, color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 8,
      interval: 2,
      axisLabel: {
        fontSize: 10,
        color: '#94a3b8',
        formatter: '{value}°C',
      },
      splitLine: {
        lineStyle: { color: '#e9eef5' },
      },
    },
    series: [
      {
        name: 'T1-Overflow',
        type: 'line',
        showSymbol: false,
        smooth: false,
        data: [4.5, 3.5, 4.8, 3.1, 4.0, 4.3, 4.5],
        lineStyle: { width: 2, color: '#ff3657' },
        itemStyle: { color: '#ff3657' },
        markLine: {
          symbol: 'none',
          silent: true,
          label: {
            formatter: 'Target Limit ≤ 6.0°C',
            position: 'insideStartTop',
            fontSize: 10,
            color: '#f59e0b',
          },
          lineStyle: {
            type: 'dashed',
            color: '#f59e0b',
            width: 1,
          },
          data: [{ yAxis: 6 }],
        },
      },
      {
        name: 'T2',
        type: 'line',
        showSymbol: false,
        data: [3.5, 3.0, 4.2, 3.7, 3.5, 4.1, 4.8],
        lineStyle: { width: 2 },
        itemStyle: { color: '#1681ff' },
      },
      {
        name: 'T3',
        type: 'line',
        showSymbol: false,
        data: [3.9, 4.8, 3.3, 3.6, 3.8, 4.2, 4.7],
        lineStyle: { width: 2 },
        itemStyle: { color: '#22c55e' },
      },
      {
        name: 'T5-Fill Water',
        type: 'line',
        showSymbol: false,
        data: [3.8, 5.0, 3.2, 3.6, 3.7, 4.0, 4.6],
        lineStyle: { width: 2 },
        itemStyle: { color: '#a855f7' },
      },
    ],
  };

  chickenChartOption: EChartsOption = {
    tooltip: { trigger: 'axis' },
    legend: {
      bottom: 0,
      textStyle: { fontSize: 10 },
    },
    grid: {
      left: 35,
      right: 12,
      top: 15,
      bottom: 35,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['00:00', '12:00', '24:00'],
      axisLabel: { fontSize: 9, color: '#94a3b8' },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        fontSize: 9,
        formatter: '{value}°',
      },
      splitLine: {
        lineStyle: { color: '#edf2f7' },
      },
    },
    series: [
      {
        name: 'Before Line',
        type: 'line',
        showSymbol: false,
        data: [34, 29, 33],
        lineStyle: { color: '#ff3657', width: 2 },
        itemStyle: { color: '#ff3657' },
      },
      {
        name: 'After Line',
        type: 'line',
        showSymbol: false,
        data: [5, 18, 11],
        lineStyle: { color: '#1681ff', width: 2 },
        itemStyle: { color: '#1681ff' },
      },
    ],
  };

  iceChartOption: EChartsOption = {
    tooltip: { trigger: 'axis' },
    grid: {
      left: 0,
      right: 0,
      top: 5,
      bottom: 5,
    },
    xAxis: {
      type: 'value',
      max: 24,
      show: false,
    },
    yAxis: {
      type: 'category',
      show: false,
      data: ['D1', 'D2'],
    },
    series: [
      {
        type: 'bar',
        stack: 'total',
        data: [5, 8],
        barWidth: 12,
        itemStyle: { color: '#0fa968' },
      },
      {
        type: 'bar',
        stack: 'total',
        data: [7, 6],
        itemStyle: { color: '#e2e8f0' },
      },
      {
        type: 'bar',
        stack: 'total',
        data: [12, 10],
        itemStyle: { color: '#0fa968' },
      },
    ],
  };

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit(): void {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  selectTab(tab: ReportTab): void {
    this.activeTab = tab;
  }

  selectTank(tank: string): void {
    this.selectedTank = tank;
  }

  async generateReport(content: HTMLElement): Promise<void> {
    if (!this.isBrowser || this.isExporting()) return;

    this.isExporting.set(true);
    this.exportError.set('');

    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      await document.fonts.ready;

      const canvas = await html2canvas(content, {
        scale: 2,
        backgroundColor: '#ffffff',
        ignoreElements: (element) => element.matches('mat-icon, .page-header-icon'),
        onclone: (_document, report) => {
          report.querySelectorAll<HTMLElement>('.kpi-section').forEach((section) => {
            section.style.flexDirection = 'column';
            section.style.alignItems = 'flex-start';
            section.style.justifyContent = 'center';
            section.style.gap = '5px';
          });

          report.querySelectorAll<HTMLElement>('.kpi-values strong').forEach((value) => {
            value.style.fontSize = '15px';
          });

          report.querySelectorAll<HTMLElement>('.notification-message').forEach((message) => {
            message.style.whiteSpace = 'normal';
          });
        },
      });

      const margin = 8;
      const width = 277;
      const height = (width * canvas.height) / canvas.width;
      const pageWidth = width + margin * 2;
      const pageHeight = height + margin * 2;

      const pdf = new jsPDF({
        unit: 'mm',
        format: [pageWidth, pageHeight],
        orientation: pageWidth >= pageHeight ? 'landscape' : 'portrait',
        compress: true,
      });

      pdf.addImage(canvas, 'PNG', margin, margin, width, height);
      pdf.save('cpf-performance-report.pdf');
    } catch (error) {
      console.error('Report PDF export failed.', error);
      this.exportError.set('Unable to generate the PDF. Please try again.');
    } finally {
      this.isExporting.set(false);
    }
  }

  viewAllWater(): void {
    this.activeTab = 'Water Temp';
  }
}
