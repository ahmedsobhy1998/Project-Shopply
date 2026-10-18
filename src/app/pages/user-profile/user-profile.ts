import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AuthService } from '../../core/services/authentication/auth-service';
import { CartService } from '../../core/services/cart/cart-service';
import { WishlistService } from '../../core/services/wishlist/wishlist-service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ToastModule],
  providers: [MessageService],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
})
export class UserProfile implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly messageService = inject(MessageService);
  private readonly cdr = inject(ChangeDetectorRef);

  user: any = null;
  isLoading = false;
  isEditing = false;
  isChangingPassword = false;
  copiedId = false;

  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  cartCount$!: Observable<number>;
  wishlistCount$!: Observable<number>;

  editForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[\d\s\+\-\(\)]{8,20}$/)]],
  });

  passwordForm: FormGroup = this.fb.group({
    currentPassword: ['', [Validators.required, Validators.minLength(8)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rePassword: ['', [Validators.required]],
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const rePassword = control.get('rePassword')?.value;
    return password === rePassword ? null : { mismatch: true };
  }

  ngOnInit(): void {
    this.cartCount$ = this.cartService.cartCount$;
    this.wishlistCount$ = this.wishlistService.wishlistCount$;

    this.loadUserData();

    // Refresh cart & wishlist counts
    if (this.authService.isAuthenticated()) {
      this.cartService.getLoggedUserCart().subscribe();
      this.wishlistService.getLoggedUserWishlist().subscribe();
    }
  }

  loadUserData(): void {
    this.authService.currentUser$.subscribe((userData) => {
      if (userData) {
        this.user = userData;
        this.patchEditForm();
      } else {
        const stored = this.authService.getStoredUser();
        if (stored) {
          this.user = stored;
          this.patchEditForm();
        }
      }
      this.cdr.markForCheck();
    });
  }

  patchEditForm(): void {
    if (this.user) {
      this.editForm.patchValue({
        name: this.user.name || '',
        email: this.user.email || '',
        phone: this.user.phone || '',
      });
    }
  }

  getInitials(name?: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.isChangingPassword = false;
      this.patchEditForm();
    }
  }

  toggleChangePassword(): void {
    this.isChangingPassword = !this.isChangingPassword;
    if (this.isChangingPassword) {
      this.isEditing = false;
      this.passwordForm.reset();
    }
  }

  saveProfile(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.authService.updateUserData(this.editForm.value).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.isEditing = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Profile Updated',
          detail: 'Your profile details have been saved successfully.',
          life: 3000,
        });
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        const msg = err.error?.message || 'Could not update profile. Please try again.';
        this.messageService.add({
          severity: 'error',
          summary: 'Update Failed',
          detail: msg,
          life: 3500,
        });
        this.cdr.markForCheck();
      }
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.authService.changeMyPassword(this.passwordForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.isChangingPassword = false;
        this.passwordForm.reset();
        this.messageService.add({
          severity: 'success',
          summary: 'Password Changed',
          detail: 'Your password has been changed successfully.',
          life: 3000,
        });
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        const msg = err.error?.message || 'Failed to change password. Check your current password.';
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: msg,
          life: 3500,
        });
        this.cdr.markForCheck();
      }
    });
  }

  copyUserId(): void {
    const id = this.user?.id || this.user?._id || this.user?.email || '';
    if (id && navigator.clipboard) {
      navigator.clipboard.writeText(id).then(() => {
        this.copiedId = true;
        setTimeout(() => {
          this.copiedId = false;
          this.cdr.markForCheck();
        }, 2000);
        this.cdr.markForCheck();
      });
    }
  }

  signOut(): void {
    this.cartService.clearCartCount();
    this.wishlistService.clearWishlistCount();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
