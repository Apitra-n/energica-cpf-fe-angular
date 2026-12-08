import { provideHttpClient } from '@angular/common/http';
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Sidebar } from './component/sidebar/sidebar';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { Overview } from './component/overview/overview';
import { Graph } from './component/graph/graph';
import { Report } from './component/report/report';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AiControl } from './component/ai-control/ai-control';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Alarm } from './component/alarm/alarm';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AlarmManagement } from './component/alarm-management/alarm-management';
import { AlarmTaskDialog } from './component/alarm-management/alarm-task-dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { NgxEchartsModule } from 'ngx-echarts';
import { UserPermission } from './component/user-permission/user-permission';
import { MatRadioModule } from '@angular/material/radio';
import { Login } from './component/login/login';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@NgModule({
  declarations: [
    App,
    Sidebar,
    Overview,
    Graph,
    Report,
    AiControl,
    Alarm,
    AlarmManagement,
    AlarmTaskDialog,
    UserPermission,
    Login,
  ],
  imports: [
    ReactiveFormsModule,
    BrowserModule,
    FormsModule,
    AppRoutingModule,
    MatDividerModule,
    MatIconModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatTooltipModule,
    MatDialogModule,
    MatRadioModule,
    MatButtonModule,
    MatMenuModule,
    MatSnackBarModule,
    NgxEchartsModule.forRoot({
      echarts: () => import('echarts'),
    }),
  ],
  providers: [provideBrowserGlobalErrorListeners(), provideClientHydration(), provideHttpClient()],
  bootstrap: [App],
})
export class AppModule {}
