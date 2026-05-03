import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-allorders',
  imports: [RouterLink],
  templateUrl: './allorders.html',
  styleUrl: './allorders.scss',
})
export class Allorders {
  orderNumber: string = '';
  estimatedDate: string = '';
  userEmail: string = '';

  ngOnInit(): void {
    // In a real app, you would get these from a service or route state
    this.orderNumber = this.generateOrderNumber();
    this.estimatedDate = this.calculateEstimatedDelivery();
    
  }

  private generateOrderNumber(): string {
    return '#SH-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  }

  private calculateEstimatedDelivery(): string {
    const date = new Date();
    date.setDate(date.getDate() + 5); // 5 days delivery
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  }
}
