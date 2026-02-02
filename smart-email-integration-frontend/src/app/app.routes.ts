import { Routes, Router } from '@angular/router';
import { LoginComponent } from './features/authentication/login/login.component';
import { LayoutComponent } from './core/layout/layout.component';
import { ConfigureParametersComponent } from './features/configuration/configure-parameters/configure-parameters.component';
import { GenerateReportComponent } from './features/reporting/generate-report/generate-report.component';
import { AddUserComponent } from './features/user-management/add-user/add-user.component';

import { authGuard } from './core/guards/auth.guard'; 
import { inject } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { MaintenanceComponent } from './features/maintenance/maintenance/maintenance.component';
import { TriggerListComponent } from './features/triggers/trigger-list/trigger-list.component';
import { CertificateComponent } from './features/watcher/certificate-watcher/certificate-watcher.component';

export const routes: Routes = [
    { 
        path: 'login', 
        component: LoginComponent,
        title: 'Admin Login' 
    },
    {
        path: '',
        component: LayoutComponent, 
        canActivate: [authGuard], // Only authGuard remains
        children: [
            {
                path: '', // Default child
                redirectTo: 'configure',
                pathMatch: 'full'
            },
            {
                path: 'configure', 
                component: ConfigureParametersComponent, 
                title: 'Configure Parameters'
            },
            {
                path: 'trigger', 
                component: TriggerListComponent, 
                title: 'Trigger List'
            },
            // {
            //     path: 'users',
            //     component: AddUserComponent,
            //     title: 'Add User'
            // },
            {
                path: 'report',
                component: GenerateReportComponent,
                title: 'Generate Report'
            },
            // {
            //     path: 'maintenance', 
            //     component: MaintenanceComponent, 
            //     title: 'Maintenance'
            // },
            {
                path: 'certificate',
                component: CertificateComponent,
                title: 'Certificates'
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'login' 
    }
];