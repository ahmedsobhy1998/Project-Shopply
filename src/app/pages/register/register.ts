import { ChangeDetectorRef, Component, inject } from '@angular/core'; import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { AuthService } from '../../core/services/authentication/auth-service';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  showPassword = false;
  showConfirmPassword = false;
  isLoading: boolean = false;
  apiErrorMessage: string | null = null;


  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[\d\s\+\-\(\)]{8,20}$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rePassword: ['', Validators.required],
    acceptTerms: [false, Validators.requiredTrue],
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const rePassword = control.get('rePassword')?.value;
    return password === rePassword ? null : { mismatch: true };
  }

  onSubmit(): void {
    this.apiErrorMessage = null;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    this.authService.sendRegisterForm(this.registerForm.value).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (res.message === 'success') {
          this.router.navigate(['/login']);
        }

        this.cdr.detectChanges();
      },

      error: (err) => {
        this.isLoading = false;

        if (err.status === 409) {
          this.apiErrorMessage = 'This email already exists';
        } else {
          this.apiErrorMessage = 'Something went wrong';
        }

        this.cdr.detectChanges();
      }
    });
  }
}