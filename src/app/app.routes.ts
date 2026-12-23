import { CheckoutComponent } from './components/checkout/checkout.component';
import { authGuard } from './core/guards/auth.guard';

import { Routes } from '@angular/router';
import { AuthComponent } from './layout/auth/auth.component';
import { MainComponent } from './layout/main/main.component';
import { NotfoundComponent } from './components/notfound/notfound.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { HomeComponent } from './components/home/home.component';
import { ProductComponent } from './components/product/product.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { CategoryDetailComponent } from './components/category-detail/category-detail.component';
import { BrandComponent } from './components/brand/brand.component';
import { CartComponent } from './components/cart/cart.component';
import { ProuductdetailsComponent } from './components/prouductdetails/prouductdetails.component';
import { AdminComponent } from './components/admin/admin.component';
import { adminGuard } from './core/guards/admin.guard';
import { MyOrdersComponent } from './components/my-orders/my-orders.component';
import { OrderDetailsComponent } from './components/order-details/order-details.component';
import { ProfileComponent } from './components/profile/profile.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';


// The shop comes first so opening the site shows it; the auth pages are matched after it.
export const routes: Routes = [

  
  // Browsing is public: home, listings and categories need no account.
  {path:"" , component:MainComponent , children:[
    {path:'' , redirectTo:"home" , pathMatch:'full'},
    {path:"home" , component:HomeComponent , title:'home'},
    {path:"product" , component:ProductComponent , title:"product"},
    {path:"categories" , component:CategoriesComponent , title:"categories"},
    {path:"categories/:id" , component:CategoryDetailComponent , title:"category"},
    {path:"brand" , component:BrandComponent , title:"brand"},
    // Opening a product is where an account starts, so a guest lands on the sign-up page.
    {path:"Prouductdetails/:p-id" , component:ProuductdetailsComponent, title:"details", canActivate:[authGuard], data:{redirectTo:'/Register'}},
    // Everything below stays behind the sign-in wall.
    {path:"cart" , component:CartComponent , title:"cart", canActivate:[authGuard]},
    {path:"checkout/:cart_id" , component:CheckoutComponent, title:"check-out", canActivate:[authGuard]},
    {path:"profile" , component:ProfileComponent, title:"Profile", canActivate:[authGuard]},
    {path:"my-orders" , component:MyOrdersComponent, title:"My Orders", canActivate:[authGuard]},
    {path:"my-orders/:id" , component:OrderDetailsComponent, title:"Order details", canActivate:[authGuard]},
    {path:"wishlist" , component:WishlistComponent, title:"Wishlist", canActivate:[authGuard]},
    // The dashboard reads the shop-wide listings; it keeps the site header so the admin can move around.
    {path:"admin" , component: AdminComponent, canActivate:[authGuard, adminGuard], title:'Admin'},
    // The payment provider returns the shopper here after a card payment.
    {path:"allorders" , redirectTo:"my-orders", pathMatch:'full'},
  ]},
  {path:"" , component:AuthComponent , children:[
    {path:'' , redirectTo:"login" , pathMatch:'full'},
    {path:"login" , component:LoginComponent , title:"login"},
    {path:"Register" , component:RegisterComponent , title:"Register"},
    {path:"forgot-password" , component:ForgotPasswordComponent , title:"Forgot password"},
  ]},
  {path:"**" , component:NotfoundComponent ,title:'ERROR 404'}
  




];
