import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-contact-us',
  imports: [ReactiveFormsModule],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.scss',
})
export class ContactUs {

  private fb = inject(FormBuilder);
  contactForm: FormGroup;
  isSubmitting = false;
  submitted = false;

  constructor() {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      subject: ['', Validators.required],
      message: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.contactForm.invalid) return;
    this.isSubmitting = true;
    // Simulate API call (replace with actual service)
    setTimeout(() => {
      console.log('Form data:', this.contactForm.value);
      this.isSubmitting = false;
      this.submitted = true;
      this.contactForm.reset();
      // Hide success message after 5 seconds
      setTimeout(() => this.submitted = false, 5000);
    }, 1500);
  }

}
