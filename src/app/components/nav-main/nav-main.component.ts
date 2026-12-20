import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/servies4/cart.service';
import { Subscription } from 'rxjs';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../core/services/auth.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { Iproduct } from '../../core/interface/iproduct';


import { TranslationService } from '../../core/i18n/translation.service';
import { LangSwitchComponent } from '../../core/i18n/lang-switch.component';
@Component({
  selector: 'app-nav-main',
  standalone: true,
  imports: [RouterLink , RouterLinkActive ,CommonModule, LangSwitchComponent],
  templateUrl: './nav-main.component.html',
  styleUrl: './nav-main.component.css'
})
export class NavMainComponent implements OnInit , OnDestroy{
  readonly i18n = inject(TranslationService);

  constructor(private _Router:Router ,private _CartService:CartService , public themeService: ThemeService, public auth: AuthService, public wishlist: WishlistService)
  {}
  isMenuOpen = false;
  cartcount:number=0
  wishlistOpen = false;
  wishlistItems: Iproduct[] = [];
  
  
  

  subID!:Subscription

ngOnInit(): void {
  this.auth.saveduser();
  this.wishlist.items$.subscribe(items => this.wishlistItems = items);

  // Guests may browse the shop, so account data is only fetched for a signed-in user.
  if (this.auth.isLoggedIn) {
    this.wishlist.load().subscribe();

    this._CartService.getUserCarts().subscribe({
      next:(res)=>{
        this.cartcount=res.numOfCartItems
      },
    });
  }

  this.subID =  this._CartService.cartcount.subscribe({
    next:(value)=>{console.log(value);
      this.cartcount=value
    }
  })
}

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleWishlist(): void {
    if (!this.auth.isLoggedIn) {
      this._Router.navigateByUrl('/Register');
      return;
    }
    this.wishlistOpen = !this.wishlistOpen;
    if (this.wishlistOpen) {
      this.wishlist.load().subscribe();
    }
  }

  addWishlistItemToCart(productId: string): void {
    this._CartService.addCarts(productId).subscribe({
      next: response => this._CartService.cartcount.next(response.numOfCartItems)
    });
  }

  removeWishlistItem(productId: string): void {
    this.wishlist.remove(productId).subscribe();
  }

  logout():void{
    this.auth.logout();
      this._Router.navigate(['login'])
    
  }

  ngOnDestroy(): void {
    this.subID?.unsubscribe()
  }

 



}
