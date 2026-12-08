import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { RestService } from '../../../services/rest.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly router = inject(Router);
  private readonly restService = inject(RestService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  readonly form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  readonly showPassword = signal(false);
  readonly error = signal('');
  readonly isSubmitting = signal(false);

  signIn(): void {
    if (this.isSubmitting()) return;

    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();
    this.isSubmitting.set(true);

    this.restService
      .login({ email: username.trim(), password })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (res: any) => {
          console.log(res);
          if (res.meta.response_code === 20000) {
            localStorage.setItem('isLogin', 'true');
            localStorage.setItem('resLoginCpf', JSON.stringify(res.meta.response_data.user));
            localStorage.setItem('tokenCpf', JSON.stringify(res.meta.response_data.token));
            this.router.navigate(['/overview']);
          } else {
            this.error.set(res.meta.response_data);
          }
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 401 || err.status === 403) {
            const body = err.error;
            const message = body?.response_data ?? body?.meta?.response_data;

            this.error.set(
              typeof message === 'string' && message.trim()
                ? message.trim()
                : 'Invalid email or password',
            );
            return;
          }

          this.error.set(
            err.status === 0 || err.status >= 500
              ? 'The sign-in service is unavailable. Please try again.'
              : 'Sign in failed. Check your details and try again.',
          );
        },
      });
  }
}
