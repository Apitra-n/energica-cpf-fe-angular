import { Component, TemplateRef, ViewChild, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

type Status = 'active' | 'inactive';

type AccessRole = 'administrator' | 'operator' | 'viewer';

interface UserDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: Status;
  accessRole: AccessRole | '';
  notes: string;
}

interface UserRow extends UserDetails {
  id: number;
  createdAt: Date;
  createdBy: string;
}

@Component({
  selector: 'app-user-permission',
  standalone: false,
  templateUrl: './user-permission.html',
  styleUrl: './user-permission.scss',
})
export class UserPermission {
  private readonly dialog = inject(MatDialog);
  private editorRef?: MatDialogRef<unknown>;
  private nextId = 7;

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
  ] as const;

  readonly columns = [...this.fields.map((field) => field.key), 'status', 'actions'];

  readonly users = new MatTableDataSource<UserRow>(
    ['สมชาย', 'มานะ', 'มาลี', 'ตะวัน', 'กิติ', 'สมพร'].map((firstName, index) => ({
      id: index + 1,
      firstName,
      lastName: 'ทดสอบ',
      email: `user${index + 1}@example.com`,
      phone: '',
      status: index === 5 ? 'inactive' : 'active',
      createdAt: new Date('2026-11-01T02:00:00Z'),
      createdBy: 'System',
      accessRole: index === 0 ? 'administrator' : 'viewer',
      notes: '',
    })),
  );

  search = '';
  selectedStatus: Status | 'all' = 'all';
  draft: UserDetails = this.emptyDraft();
  editingId: number | null = null;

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
    this.editingId = user?.id ?? null;
    this.draft = user ? { ...user } : this.emptyDraft();

    this.editorRef = this.dialog.open(template, {
      width: '710px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: 'calc(100dvh - 32px)',
      autoFocus: 'dialog',
      ariaLabel: user ? 'Edit User' : 'Create User',
    });
  }

  save(): void {
    const details: UserDetails = {
      firstName: this.draft.firstName.trim(),
      lastName: this.draft.lastName.trim(),
      email: this.draft.email.trim(),
      phone: this.draft.phone.trim(),
      status: this.draft.status,
      accessRole: this.draft.accessRole,
      notes: this.draft.notes.trim(),
    };

    if (!details.firstName || !details.lastName || !details.accessRole) return;

    if (this.editingId === null) {
      this.users.data = [
        {
          ...details,
          id: this.nextId++,
          createdAt: new Date(),
          createdBy: 'Demo',
        },
        ...this.users.data,
      ];
      this.users.paginator?.firstPage();
    } else {
      this.users.data = this.users.data.map((user) =>
        user.id === this.editingId ? { ...user, ...details } : user,
      );
    }

    this.editorRef?.close();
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
