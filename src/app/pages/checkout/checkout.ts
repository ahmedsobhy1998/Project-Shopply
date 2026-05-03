import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { OrdersService } from '../../core/services/orders/orders-service';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout implements OnInit {
  private readonly _formBuilder = inject(FormBuilder)
  private readonly _activatedRoute = inject(ActivatedRoute)
  private readonly _ordersService = inject(OrdersService)

  checkOutForm!: FormGroup;
  cartId: string = "";

  ngOnInit(): void {
    this.initForm();
    this.getCartId();
  }

  initForm(): void {
    this.checkOutForm = this._formBuilder.group({
      details: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
      city: ['', Validators.required]
    })
  }

  getCartId(): void {
    this._activatedRoute.paramMap.subscribe({
      next: (param) => {
        this.cartId = param.get('id')!
        console.log(param);
      }
    })


    // this.cartId = this._activatedRoute.snapshot.paramMap.get('id')!
  }


  onSubmit(): void {
    this._ordersService.checkoutPayment(this.cartId, this.checkOutForm.value).subscribe({
      next: (res) => {
        console.log(res);
        if (res.status === 'success') {
          open(res.session.url, '_self')
        }
      },
      error: (err) => {
        console.log(err);

      }
    })
  }

}
