import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/authentication/auth-service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  showPassword = false;
  isLoading = false;
  apiErrorMessage: string | null = null;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.apiErrorMessage = null;
    this.cdr.markForCheck();   // update UI immediately

    this.authService.sendLoginForm(this.loginForm.value).subscribe({
      next: (res) => {
        console.log('Login success:', res);
        if (res.message === 'success') {
          // Store token if provided
          if (res.token) {
            localStorage.setItem('token', res.token);
          }
          // Navigate to home page after successful login
          this.router.navigate(['/home']);
        } else {
          this.apiErrorMessage = res.message || 'Unexpected response from server.';
          this.isLoading = false;
          this.cdr.markForCheck();   // reflect error
        }
      },
      error: (err) => {
        console.error('Login error:', err);

        let errorMsg = 'Login failed. Please try again.';

        // Extract error message from various possible API response structures
        if (err.error?.message) {
          errorMsg = err.error.message;
        } else if (err.error?.error?.message) {
          errorMsg = err.error.error.message;
        } else if (err.error?.errors) {
          const errors = err.error.errors;
          const firstKey = Object.keys(errors)[0];
          const firstError = errors[firstKey];
          if (typeof firstError === 'string') {
            errorMsg = firstError;
          } else if (firstError?.msg) {
            errorMsg = firstError.msg;
          } else if (Array.isArray(firstError) && firstError.length) {
            errorMsg = firstError[0];
          }
        } else if (err.status === 401) {
          errorMsg = 'Invalid email or password.';
        } else if (err.message) {
          errorMsg = err.message;
        }

        this.apiErrorMessage = errorMsg;
        this.isLoading = false;
        this.cdr.markForCheck();   // ensure error is displayed
      }
    });
  }
}