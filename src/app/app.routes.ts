import { Routes } from '@angular/router';
import { authGuard } from './core/guards/authentication/auth-guard';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },

    // Auth routes 
    {
        path: '',
        loadComponent: () =>
            import('./layouts/auth-layout/auth-layout').then((m) => m.AuthLayout),
        children: [
            {
                path: 'login',
                loadComponent: () =>
                    import('./pages/login/login').then((m) => m.Login),
                title: 'Login',
            },
            {
                path: 'register',
                loadComponent: () =>
                    import('./pages/register/register').then((m) => m.Register),
                title: 'Register',
            },
            {
                path: 'forgot-password',
                loadComponent: () =>
                    import('./pages/forgotpassword/forgotpassword').then((m) => m.Forgotpassword),
                title: 'Forgot Password',
            },
            {
                path: 'about-us',
                loadComponent: () =>
                    import('./pages/about-us/about-us').then((m) => m.AboutUs),
                title: 'About us',
            },
            {
                path: 'contact-us',
                loadComponent: () =>
                    import('./pages/contact-us/contact-us').then((m) => m.ContactUs),
                title: 'Contact us',
            }
        ],
    },

    // Main routes 
    {
        path: '',
        loadComponent: () =>
            import('./layouts/blank-layout/blank-layout').then((m) => m.BlankLayout),
        children: [
            {
                path: 'home',
                loadComponent: () =>
                    import('./pages/home/home').then((m) => m.Home),
                title: 'Home',
            },
            {
                path: 'brands',
                loadComponent: () =>
                    import('./pages/brands/brands').then((m) => m.Brands),
                title: 'Brands',
            },
            {
                path: 'products',
                loadComponent: () =>
                    import('./pages/products/products').then((m) => m.Products),
                title: 'Products',
            },
            {
                path: 'brands/:id/products',
                loadComponent: () =>
                    import('./pages/brand-products/brand-products').then(m => m.BrandProducts),
                title: 'Brand Products',
            },
            {
                path: 'categories',
                loadComponent: () =>
                    import('./pages/categories/categories').then((m) => m.Categories),
                title: 'Categories',
            },
            { path: 'details/:id', loadComponent: () => import('./pages/details/details').then(m => m.Details) },
            {
                path: 'cart',
                loadComponent: () =>
                    import('./pages/cart/cart').then((m) => m.Cart),
                canActivate: [authGuard],
                title: 'Cart',
            },
            {
                path: 'checkout/:id',
                loadComponent: () =>
                    import('./pages/checkout/checkout').then((m) => m.Checkout),
                canActivate: [authGuard],
                title: 'Checkout',
            },
            {
                path: 'wishlist',
                loadComponent: () =>
                    import('./pages/wishlist/wishlist').then((m) => m.Wishlist),
                canActivate: [authGuard],
                title: 'Wishlist',
            },
            {
                path: 'allorders',
                loadComponent: () =>
                    import('./pages/allorders/allorders').then((m) => m.Allorders),
                canActivate: [authGuard],
                title: 'Order Confirmed',

            },
            {
                path: 'user-profile',
                loadComponent: () => import('./pages/user-profile/user-profile').then((m) => m.UserProfile),
                canActivate: [authGuard],
                title: 'Profile'
            },

            {
                path: '**',
                loadComponent: () =>
                    import('./pages/notfound/notfound').then((m) => m.Notfound),
                title: 'Page Not Found',
            },
        ],
    },
];

