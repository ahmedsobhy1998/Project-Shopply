import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class OrdersService {

  constructor(private _httpClient: HttpClient) { };
  userToken: any = localStorage.getItem('token');

  checkoutPayment(id: string, data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/orders/checkout-session/${id}?url=http://localhost:4200`,
      {
        "shippingAddress": data
      },
      {
        headers: {
          token: this.userToken
        }
      }
    )
  }
}
