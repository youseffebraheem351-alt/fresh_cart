import { CategoriesComponent } from './../categories/categories.component';
import { Iproduct, Category } from './../../core/interface/iproduct';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ProudctsService } from '../../core/servises2/proudcts.service';
import { userInfo } from 'os';
import { Subscription } from 'rxjs';
import { CategoriesService } from '../../core/servies3/categories.service';
import { Icategories } from '../../core/interface/icategories';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { Router, RouterLink } from '@angular/router';
import { SearchPipe } from '../../core/pipes/search.pipe';
import {  FormsModule } from '@angular/forms';
import { CurrencyPipe, JsonPipe, LowerCasePipe, TitleCasePipe, UpperCasePipe } from '@angular/common';
import { MypipePipe } from '../../core/pipes/mypipe.pipe';
import { CartService } from '../../core/servies4/cart.service';
import { error } from 'console';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { WishlistService } from '../../core/services/wishlist.service';
import { AuthService } from '../../core/services/auth.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CarouselModule , RouterLink , SearchPipe ,FormsModule ,UpperCasePipe ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit ,OnDestroy{
  readonly i18n = inject(TranslationService);

[x: string]: any;

  constructor(private _ProudctsService:ProudctsService , private _CategoriesService:CategoriesService , private _CartService:CartService,private _ToastrService:ToastrService , private _NgxSpinnerService:NgxSpinnerService, public wishlist: WishlistService , public auth: AuthService , private _Router: Router){}
  productData!:Iproduct[];
  productsub!:Subscription;
  catData!:Icategories[];
  catsub!:Subscription
  searchinput:string =''
  

  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    autoplay:true,
    autoplayTimeout:2000,
    pullDrag: false,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      500: {
        items: 2
      },
      740: {
        items: 3
      },
      940: {
        items: 4
      },
      1100: {
        items: 6
      },
    },
    nav: false
  }



  mainslider: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    autoplay: true,
    autoplayTimeout: 2800,
    autoplaySpeed: 900,
    smartSpeed: 900,
    autoplayHoverPause: false,
    pullDrag: false,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    items: 1,
    nav: false
  }



  getProduct():void{
    this.productsub= this._ProudctsService.getallproducts().subscribe({
      next:(res)=>
        {
        
        console.log(res.data.slice(0,20))
        this.productData= res.data.slice(0,20)


        
      },
      
    })


    this.catsub = this._CategoriesService.getallCategories().subscribe({
      next:(res)=>{console.log(res.data)
        this.catData =res.data
      },
    
    })
  }




  ngOnInit(): void {

    
  this.getProduct()
  if (this.auth.isLoggedIn) {
    this.wishlist.load().subscribe()
  }


  }
ngOnDestroy(): void {
  this.productsub?.unsubscribe()
  this.catsub?.unsubscribe()
}

toggleWishlist(productId: string): void {
  if (!this.auth.isLoggedIn) {
    this._Router.navigateByUrl('/Register')
    return
  }
  const request = this.wishlist.has(productId) ? this.wishlist.remove(productId) : this.wishlist.add(productId);
  request.subscribe({
    next: () => this.wishlist.load().subscribe(),
    error: () => this.wishlist.load().subscribe()
  });
}
  


getCart(productId:string) {
  if (!this.auth.isLoggedIn) {
    this._Router.navigateByUrl('/Register')
    return
  }

  this._CartService.addCarts(productId).subscribe({
    next:(res)=>{console.log(res)

      this._CartService.cartcount.next(res.numOfCartItems)  
      console.log(this._CartService.cartcount);
      
      
      

      this._ToastrService.info(this.i18n.api(res.message), 'FreshCart' , {timeOut:2000 , closeButton:true})
    },
  
  })

}




}
