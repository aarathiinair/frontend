import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

// Material Imports
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

// Shared / Core Imports
import { ConfigService } from '../../../core/services/config.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfigResponse, ConfigUpdate, WebhookMapping } from '../../../shared/models/config.model';
import { ImageBannerComponent } from '../../../shared/components/image-banner/image-banner.component';
import { WebhookDialogComponent } from '../../../core/webhook-dialog/webhook-dialog.component';

interface ConfigField {
  label: string;
  controlName: string;
  type: string;
  tooltip: string;
  placeholder: string;
}

/** * Custom Validators
 */
export function commaSeparatedEmailValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    if (!control.value) return null;
    const emails = (control.value as string).split(/[,\s]+/).map(e => e.trim()).filter(e => e.length > 0);
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    const invalidEmails = emails.filter(email => !emailRegex.test(email));
    return invalidEmails.length > 0 ? { 'invalidEmailList': { value: control.value } } : null;
  };
}

export function jiraApiTokenValidator(): ValidatorFn {
  const tokenRegex = /^[A-Za-z0-9:_=–-]{24,}$/;
  return (control: AbstractControl): { [key: string]: any } | null => {
    const raw = control.value;
    if (!raw) return null;
    const value = String(raw).trim();
    if (/\s/.test(value)) return { invalidJiraToken: { reason: 'containsSpaces' } };
    if (!tokenRegex.test(value)) return { invalidJiraToken: { reason: 'formatOrLength' } };
    return null;
  };
}

@Component({
  standalone: true,
  selector: 'app-configure-parameters',
  templateUrl: './configure-parameters.component.html',
  styleUrls: ['./configure-parameters.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HttpClientModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatTableModule,
    MatPaginatorModule,
    MatDialogModule,
    ImageBannerComponent
  ],
})
export class ConfigureParametersComponent implements OnInit {
  configForm!: FormGroup;
  isLoading = true;
  message: { type: 'success' | 'error' | 'info'; text: string } | null = null;

  isEditing = false;
  hideJiraToken = true;

  private currentConfigId: string | undefined;
  private initialFormValue: any = {};

  // Webhook Table Properties
  displayedColumns: string[] = ['actions', 'channel_name', 'webhook_url'];
  webhookDataSource = new MatTableDataSource<WebhookMapping>([]);
  @ViewChild(MatPaginator) set matPaginator(mp: MatPaginator) {
    if (mp) {
      this.webhookDataSource.paginator = mp;
    }
  }

  // Form Fields (Teams Webhook URL removed from here)
  fieldData: ConfigField[] = [
    { label: 'Job Frequency (Minutes)', controlName: 'job_frequency', type: 'number', tooltip: 'How often the synchronization job runs.', placeholder: "e.g. 10" },
    { label: 'Sender Email', controlName: 'outlook_email', type: 'email', tooltip: 'Monitoring System sender email', placeholder: "e.g. ControlUp@bitzer.de" },
    { label: 'JIRA Base URL', controlName: 'jira_base_url', type: 'url', tooltip: 'Base URL for your JIRA instance.', placeholder: "https://bitzer.atlassian.net" },
    { label: 'JIRA API Token', controlName: 'jira_api_token', type: 'password', tooltip: 'API token generated from your JIRA profile.', placeholder: "wnjkeq8*W&YEiuhnkl314@!#ahu" },
  ];

  constructor(
    private fb: FormBuilder,
    private configService: ConfigService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.initForm();

    // SSO Login Implementation
    this.route.queryParams.subscribe(params => {
      const code = params['code'];
      const state = params['state'];

      if (code && state) {
        this.isLoading = true;
        this.authService.exchangeCodeForToken(code, state).subscribe({
          next: (res) => {
            this.authService.saveSession(res.token, res.username);
            sessionStorage.removeItem('msal_flow');
            this.cleanUrlParams();
            this.loadAllData();
          },
          error: () => {
            this.isLoading = false;
            this.message = { type: 'error', text: 'SSO Authentication failed.' };
          }
        });
      } else if (this.authService.isLoggedIn()) {
        this.loadAllData();
      } else if (!code) {
        this.router.navigate(['/login']);
      }
    });
  }

  private cleanUrlParams(): void {
    if (this.router.url.includes('code=') || this.router.url.includes('state=')) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { code: null, state: null, session_state: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    }
  }

  initForm(): void {
    const controls: { [key: string]: any } = {};
    this.fieldData.forEach(field => {
      let validators = [Validators.required];
      if (field.controlName === 'outlook_email') validators.push(commaSeparatedEmailValidator());
      else if (field.controlName === 'jira_api_token') validators.push(jiraApiTokenValidator());
      else if (field.type === 'number') validators.push(Validators.min(1), Validators.pattern(/^\d+$/));
      else if (field.type === 'url') validators.push(Validators.pattern(/^(http|https):\/\/[^ "]+$/));

      controls[field.controlName] = [{ value: '', disabled: true }, validators];
    });
    this.configForm = this.fb.group(controls);
  }

  loadAllData(): void {
    this.loadConfig();
    this.loadWebhooks();
  }

  loadConfig(): void {
    this.isLoading = true;
    this.configService.loadConfiguration().subscribe({
      next: (config: ConfigResponse) => {
        this.configForm.patchValue(config);
        this.currentConfigId = config.id;
        this.initialFormValue = this.configForm.getRawValue();
        this.isLoading = false;
        this.message = { type: 'success', text: 'Configuration loaded.' };
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) {
          this.message = { type: 'error', text: 'Session expired. Please log in again.' };
          this.authService.logout();
        } else {
          this.message = { type: 'error', text: 'Failed to load configuration parameters.' };
        }
      }
    });
  }

  /**
   * Webhook Mapping Methods
   */
  loadWebhooks(): void {
  this.configService.getWebhooks().subscribe({
    next: (data) => {
      this.webhookDataSource.data = data;
    },
    error: () => console.error('Failed to load webhook mappings.')
  });
}

  openWebhookDialog(mapping?: WebhookMapping): void {
    const dialogRef = this.dialog.open(WebhookDialogComponent, {
      width: '500px',
      data: mapping
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (mapping?.id) {
          this.configService.updateWebhook(mapping.id, result).subscribe(() => this.loadWebhooks());
        } else {
          this.configService.addWebhook(result).subscribe(() => this.loadWebhooks());
        }
      }
    });
  }

  openAddDialog(): void {
    this.openWebhookDialog();
  }

  onEditWebhook(element: WebhookMapping): void {
    this.openWebhookDialog(element);
  }

  onDeleteWebhook(id: string): void {
    if (confirm('Are you sure you want to delete this mapping?')) {
      this.configService.deleteWebhook(id).subscribe(() => this.loadWebhooks());
    }
  }

  /**
   * Form Action Methods
   */
  onEdit(): void {
    this.isEditing = true;
    this.configForm.enable();
    this.message = { type: 'info', text: 'Configuration is now editable.' };
  }

  onCancel(): void {
    this.isEditing = false;
    this.configForm.patchValue(this.initialFormValue);
    this.configForm.disable();
    this.message = { type: 'info', text: 'Changes discarded.' };
  }

  toggleJiraTokenVisibility(): void {
    this.hideJiraToken = !this.hideJiraToken;
  }

  onSubmit(): void {
    if (this.configForm.invalid) return;

    this.isLoading = true;
    const updateData: ConfigUpdate = this.configForm.getRawValue();

    this.configService.saveConfiguration(updateData).subscribe({
      next: () => {
        this.initialFormValue = this.configForm.getRawValue();
        this.isEditing = false;
        this.configForm.disable();
        this.isLoading = false;
        this.message = { type: 'success', text: 'Configuration saved successfully!' };
      },
      error: (err) => {
        this.isLoading = false;
        this.message = { type: 'error', text: err.error?.detail || 'Save failed. Please check your connection.' };
      }
    });
  }

  onReset(): void {
    this.configForm.reset();
    this.configForm.markAsPristine();
    this.message = { type: 'info', text: 'Form fields cleared.' };
  }
}