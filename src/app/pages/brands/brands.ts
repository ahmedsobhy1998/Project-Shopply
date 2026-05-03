import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { BrandsService } from '../../core/services/brands/brands-service';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [RouterLink, ToastModule],
  providers: [MessageService],
  templateUrl: './brands.html',
  styleUrl: './brands.scss',
})
export class Brands implements OnInit {
  private brandsService = inject(BrandsService);
  private messageService = inject(MessageService);
  private cdr = inject(ChangeDetectorRef);

  brands: any[] = [];
  isLoading = true;
  errorMessage: string | null = null;

  ngOnInit(): void {
    this.loadBrands();
  }

  loadBrands(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.cdr.markForCheck();

    this.brandsService.getAllBrands().subscribe({
      next: (res) => {
        console.log('Brands loaded:', res);
        this.brands = res.data || [];
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading brands:', err);
        this.errorMessage = 'Failed to load brands. Please try again.';
        this.isLoading = false;
        this.cdr.markForCheck();
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Could not load brands',
          life: 3000,
        });
      },
    });
  }
}