import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/authentication/auth-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgotpassword',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgotpassword.html',
  styleUrl: './forgotpassword.scss',
})
export class Forgotpassword {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  // Step management
  currentStep: 1 | 2 | 3 = 1;
  isLoading = false;
  showPassword = false;

  // Messages
  errorMessage: string | null = null;
  successMessage: string | null = null;

  // Step 1: Verify Email
  verifyEmail = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  // Step 2: Verify Code
  verifyCode = new FormGroup({
    resetCode: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[0-9]{6}$/),
    ]),
  });

  // Step 3: Reset Password
  resetPassword = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    newPassword: new FormControl('', [Validators.required, Validators.minLength(8)]),
  });

  // Step 1: Send verification code to email
  onVerifyEmail(): void {
    if (this.verifyEmail.invalid) {
      this.verifyEmail.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.cdr.markForCheck();

    const email = this.verifyEmail.get('email')?.value;
    this.authService.setEmailVerification({ email }).subscribe({
      next: (res) => {
        console.log('Code sent:', res);
        this.successMessage = res.message || 'Reset code sent to your email.';
        // Pre-fill email in step 3 for later use
        this.resetPassword.patchValue({ email: email! });
        this.currentStep = 2;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Failed to send reset code.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // Step 2: Verify the reset code
  onVerifyCode(): void {
    if (this.verifyCode.invalid) {
      this.verifyCode.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.cdr.markForCheck();

    const resetCode = this.verifyCode.get('resetCode')?.value;
    this.authService.setCodeVerification({ resetCode }).subscribe({
      next: (res) => {
        console.log('Code verified:', res);
        this.successMessage = 'Code verified. Enter your new password.';
        this.currentStep = 3;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Invalid or expired code.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // Step 3: Reset password
  onResetPassword(): void {
    if (this.resetPassword.invalid) {
      this.resetPassword.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.cdr.markForCheck();

    const formValue = this.resetPassword.value;
    this.authService.resetPassword(formValue).subscribe({
      next: (res) => {
        console.log('Password reset:', res);
        this.successMessage = 'Password reset successful! Redirecting to login...';
        this.isLoading = false;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Failed to reset password.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // Go back to previous step (optional)
  goToStep(step: 1 | 2 | 3): void {
    this.currentStep = step;
    this.errorMessage = null;
    this.successMessage = null;
    this.cdr.markForCheck();
  }
}