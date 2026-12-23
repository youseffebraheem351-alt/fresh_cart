import { CategoriesComponent } from './../categories/categories.component';
import { Iproduct, Category } from './../../core/interface/iproduct';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ProudctsService } from '../../core/servises2/proudcts.service';
import { userInfo } from 'os';
import { Subscription, forkJoin } from 'rxjs';
import { CategoriesService } from '../../core/servies3/categories.service';
import { ProductService } from '../../servies6/product.service';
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

  constructor(private _ProudctsService:ProudctsService , private _CategoriesService:CategoriesService , private _ProductService:ProductService , private _CartService:CartService,private _ToastrService:ToastrService , private _NgxSpinnerService:NgxSpinnerService, public wishlist: WishlistService , public auth: AuthService , private _Router: Router){}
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


    this.loadDepartments()
  }

  /**
   * The home strip only offers departments that actually hold products, so a tap never
   * lands on an empty grid. The catalogue is small, so every product page is scanned.
   */
  private loadDepartments():void{
    this.catsub = this._CategoriesService.getallCategories().subscribe({
      next:(res)=>{
        const cats:Icategories[] = res?.data ?? []
        this._ProductService.getallproduct({ page: 1, limit: 50 }).subscribe({
          next:(first)=>{
            const pages = Math.min(4, first?.metadata?.numberOfPages ?? 1)
            const rest = []
            for (let page = 2; page <= pages; page++) {
              rest.push(this._ProductService.getallproduct({ page, limit: 50 }))
            }
            const apply = (products:any[]) => {
              const counts = new Map<string, number>()
              products.forEach((product:any) => {
                const id = product?.category?._id ?? product?.category
                if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
              })
              this.catData = cats.filter((category:Icategories) => (counts.get(category._id) ?? 0) > 0)
            }
            if (!rest.length) { apply(first?.data ?? []); return }
            forkJoin(rest).subscribe({
              next:(results)=>apply([...(first?.data ?? []), ...results.flatMap((item:any)=>item?.data ?? [])]),
              error:()=>apply(first?.data ?? [])
            })
          },
          error:()=>(this.catData = cats)
        })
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

  /** A department whose picture cannot load keeps the frame instead of a broken icon. */
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.visibility = 'hidden';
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
