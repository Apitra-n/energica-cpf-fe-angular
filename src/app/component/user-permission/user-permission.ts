import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  DestroyRef,
  TemplateRef,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { RestService } from '../../../services/rest.service';

type Status = 'active' | 'inactive';

interface UserDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: Status;
  accessRole: string;
  notes: string;
}

interface UserRow extends Omit<UserDetails, 'status'> {
  id: number;
  status: Status | 'unknown';
  createdAt: Date | null;
  createdBy: string;
  updatedAt: Date | null;
  updatedBy: string;
}

@Component({
  selector: 'app-user-permission',
  standalone: false,
  templateUrl: './user-permission.html',
  styleUrl: './user-permission.scss',
})
export class UserPermission {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly restService = inject(RestService);
  private readonly destroyRef = inject(DestroyRef);
  private editorRef?: MatDialogRef<unknown>;

  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly saving = signal(false);
  readonly saveError = signal('');

  constructor() {
    afterNextRender(() => this.callApi());
  }

  @ViewChild(MatPaginator)
  set paginator(paginator: MatPaginator) {
    this.users.paginator = paginator;
  }

  readonly fields = [
    { key: 'id', label: 'No.' },
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'createdBy', label: 'Created By' },
    { key: 'updatedAt', label: 'Updated At' },
    { key: 'updatedBy', label: 'Updated By' },
  ] as const;

  readonly columns = [...this.fields.map((field) => field.key), 'status', 'actions'];

  readonly accessRoles = [
    { value: 'Super Admin', label: 'Super Admin' },
    { value: 'administrator', label: 'Administrator' },
    { value: 'operator', label: 'Operator' },
    { value: 'viewer', label: 'Viewer' },
  ];

  readonly users = new MatTableDataSource<UserRow>([]);

  search = '';
  selectedStatus: Status | 'all' = 'all';
  draft: UserDetails = this.emptyDraft();
  editingId: number | null = null;

  get hasPresetRole(): boolean {
    return this.accessRoles.some((role) => role.value === this.draft.accessRole);
  }

  callApi(): void {
    this.loading.set(true);
    this.loadError.set('');

    this.restService
      .get_users()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (response) => {
          const envelope = this.asRecord(response);
          const result = this.asRecord(envelope?.['meta']) ?? envelope;
          const data = result?.['response_code'] === 20000 ? result['response_data'] : null;
          const records = Array.isArray(response)
            ? response
            : Array.isArray(data)
              ? data
              : this.asRecord(data)?.['users'];

          if (!Array.isArray(records)) {
            this.loadError.set('The server returned an unexpected user list.');
            return;
          }

          const rows = records
            .map((record) => this.toUserRow(record))
            .filter((row): row is UserRow => row !== null);

          this.users.data = rows;
        },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.loadError.set('Please sign in again to load the user list.');
          } else if (error instanceof HttpErrorResponse && error.status === 403) {
            this.loadError.set('You do not have permission to view the user list.');
          } else {
            this.loadError.set('Unable to load the user list.');
          }
        },
      });
  }

  private toUserRow(value: unknown): UserRow | null {
    const user = this.asRecord(value);
    const id = user?.['id'];

    if (!user || typeof id !== 'number' || !Number.isSafeInteger(id)) {
      return null;
    }

    const status = this.text(user['status']).toLowerCase();
    const createdAt = new Date(this.text(user['created_at']));
    const updatedAt = new Date(this.text(user['updated_at']));
    const createdBy = user['created_by'];
    const updatedBy = user['updated_by'];

    return {
      id,
      firstName: this.text(user['first_name']),
      lastName: this.text(user['last_name']),
      email: this.text(user['email']),
      phone: this.text(user['tel_no']),
      status: status === 'active' || status === 'inactive' ? status : 'unknown',
      accessRole: this.text(user['role']).trim(),
      notes: this.text(user['description']),
      createdAt: Number.isNaN(createdAt.getTime()) ? null : createdAt,
      createdBy: typeof createdBy === 'number' ? String(createdBy) : this.text(createdBy),
      updatedAt: Number.isNaN(updatedAt.getTime()) ? null : updatedAt,
      updatedBy: typeof updatedBy === 'number' ? String(updatedBy) : this.text(updatedBy),
    };
  }

  private asRecord(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  }

  private text(value: unknown): string {
    return typeof value === 'string' ? value : '';
  }

  applyFilters(): void {
    const query = this.search.trim().toLowerCase();
    const status = this.selectedStatus;

    this.users.filterPredicate = (user) =>
      (status === 'all' || user.status === status) &&
      [`${user.firstName} ${user.lastName}`, user.email, user.phone].some((value) =>
        value.toLowerCase().includes(query),
      );

    this.users.filter = query || status !== 'all' ? 'filtered' : '';
    this.users.paginator?.firstPage();
  }

  resetFilters(): void {
    this.search = '';
    this.selectedStatus = 'all';
    this.applyFilters();
  }

  openEditor(template: TemplateRef<unknown>, user?: UserRow): void {
    this.saveError.set('');
    this.editingId = user?.id ?? null;
    this.draft = user
      ? { ...user, status: user.status === 'unknown' ? 'inactive' : user.status }
      : this.emptyDraft();

    this.editorRef = this.dialog.open(template, {
      width: '710px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: 'calc(100dvh - 32px)',
      autoFocus: 'dialog',
      ariaLabel: user ? 'Edit User' : 'Create User',
    });
  }

  private getSignedInUserName(): string {
    try {
      const storedUser = localStorage.getItem('resLoginCpf');
      if (!storedUser) return '';

      const user = this.asRecord(JSON.parse(storedUser));
      const firstName = this.text(user?.['first_name']).trim();
      const lastName = this.text(user?.['last_name']).trim();

      return `${firstName} ${lastName}`.trim();
    } catch {
      return '';
    }
  }

  save(): void {
    if (this.saving()) return;

    const { firstName, lastName, email, phone, accessRole, status, notes } = this.draft;
    const editingId = this.editingId;
    const body = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      description: notes.trim(),
      role: accessRole.trim(),
      status,
      tel_no: phone.trim(),
    };

    if (
      !body.first_name ||
      !body.last_name ||
      !body.role ||
      (editingId === null && !email.trim())
    ) {
      return;
    }

    this.saveError.set('');

    const signedInUserName = this.getSignedInUserName();

    if (!signedInUserName) {
      this.showSaveError({
        message: 'Please sign in again before saving the user.',
      });
      return;
    }

    this.saving.set(true);

    const dialog = this.editorRef;
    if (dialog) dialog.disableClose = true;

    const request =
      editingId === null
        ? this.restService.create_user({
            email: email.trim(),
            ...body,
            created_by: signedInUserName,
          })
        : this.restService.update_user({
            id: editingId,
            ...body,
            updated_by: signedInUserName,
          });

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.saving.set(false);
          if (dialog) dialog.disableClose = false;
        }),
      )
      .subscribe({
        next: (response) => {
          const envelope = this.asRecord(response);
          const result = this.asRecord(envelope?.['meta']) ?? envelope;
          const responseCode = result?.['response_code'];

          if (responseCode != null && responseCode !== 20000 && responseCode !== 20100) {
            this.showSaveError(response);
            return;
          }

          dialog?.close();
          this.showToast(
            editingId === null ? 'User created successfully.' : 'User updated successfully.',
            'success',
          );
          this.callApi();
          this.users.paginator?.firstPage();
        },
        error: (error: unknown) => {
          this.showSaveError(error instanceof HttpErrorResponse ? error.error : null);
        },
      });
  }

  private showSaveError(body: unknown): void {
    const envelope = this.asRecord(body);
    const result = this.asRecord(envelope?.['meta']) ?? envelope;
    const message =
      this.text(result?.['response_data']).trim() ||
      this.text(result?.['message']).trim() ||
      'Unable to save the user. Please try again.';

    this.saveError.set(message);
    this.showToast(message, 'error');
  }

  private showToast(message: string, kind: 'success' | 'error'): void {
    this.snackBar.open(message, 'Dismiss', {
      duration: kind === 'error' ? 7000 : 3500,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: `cpf-toast-${kind}`,
      politeness: kind === 'error' ? 'assertive' : 'polite',
    });
  }

  private emptyDraft(): UserDetails {
    return {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      status: 'active',
      accessRole: '',
      notes: '',
    };
  }

  confirmDelete(template: TemplateRef<unknown>, user: UserRow): void {
    this.dialog
      .open(template, {
        data: user,
        width: '420px',
        ariaLabel: 'Confirm User Deletion',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) {
          this.users.data = this.users.data.filter((row) => row.id !== user.id);
        }
      });
  }
}
