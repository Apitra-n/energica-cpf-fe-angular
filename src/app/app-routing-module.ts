import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Sidebar } from './component/sidebar/sidebar';
import { Overview } from './component/overview/overview';
import { Graph } from './component/graph/graph';
import { Report } from './component/report/report';
import { AiControl } from './component/ai-control/ai-control';
import { Alarm } from './component/alarm/alarm';
import { AlarmManagement } from './component/alarm-management/alarm-management';

const routes: Routes = [
  {
    path: '',
    component: Sidebar,
    children: [
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full'
      },
      {
        path: 'overview',
        component: Overview,
        title: 'Overview'
      },
      {
        path: 'ai-control',
        component: AiControl,
        title: 'Ai Control'
      },
      {
        path: 'alarm-history',
        component: Alarm,
        title: 'Alarm History'
      },
      {
        path: 'alarm-management',
        component: AlarmManagement,
        title: 'Alarm Management'
      },
      {
        path: 'graph',
        component: Graph,
        title: 'Graph'
      },
      {
        path: 'report',
        component: Report,
        title: 'Report'
      }
    ]
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes)
  ],
  exports: [
    RouterModule
  ]
})
export class AppRoutingModule {}