import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProudctsService } from '../../core/servises2/proudcts.service';
import { Iproduct } from '../../core/interface/iproduct';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { CartService } from '../../core/servies4/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ProductService } from '../../servies6/product.service';
import { ProductReviewsComponent } from '../reviews/product-reviews.component';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-prouductdetails',
  standalone: true,
  imports: [CarouselModule, RouterLink, ProductReviewsComponent],
  templateUrl: './prouductdetails.component.html',
  styleUrl: './prouductdetails.component.css'
})
export class ProuductdetailsComponent implements OnInit{
  readonly i18n = inject(TranslationService);


  customOptions: OwlOptions = {
    loop: true,
    autoplay:true,
    autoplayTimeout:1000,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      },
      940: {
        items: 4
      }
    },
    nav: false
  }
  constructor(private _ActivatedRoute:ActivatedRoute , private _ProudctsService:ProudctsService , private _CartService:CartService, public wishlist: WishlistService, private _ProductService: ProductService){}
  productid!:string |null
  productdetails:Iproduct |null =null
  relatedProducts: Iproduct[] = []

  ngOnInit(): void {
    this._ActivatedRoute.paramMap.subscribe((params) => {
      this.productid = params.get('p-id');
      this.loadProductDetails(this.productid);
    });

    this.wishlist.load().subscribe();
  }

  loadProductDetails(productId: string | null): void {
    if (!productId) {
      this.productdetails = null;
      this.relatedProducts = [];
      return;
    }

    this._ProudctsService.productdetails(productId).subscribe({
      next: (res) => {
        this.productdetails = res.data;
        if (this.productdetails?._id) {
          this.loadRelatedProducts(this.productdetails.category?._id);
        }
      },
      error: (err) => console.log(err)
    });
  }

  loadRelatedProducts(categoryId?: string): void {
    if (!categoryId) {
      this.relatedProducts = [];
      return;
    }

    this._ProductService.getallproduct({ category: categoryId }).subscribe({
      next: (res) => {
        this.relatedProducts = (res.data ?? []).filter((product: Iproduct) => product._id !== this.productdetails?._id).slice(0, 8);
      },
      error: (err) => console.log(err)
    });
  }

  getCart(productId:string) {

    this._CartService.addCarts(productId).subscribe({
      next:(res)=>{console.log(res)},
      error:(err)=>{console.log(err);
      }
    })

  }

  toggleWishlist(): void {
    if (!this.productdetails) return;
    const id = this.productdetails._id;
    const request = this.wishlist.has(id) ? this.wishlist.remove(id) : this.wishlist.add(id);
    request.subscribe();
  }

  toggleWishlistFromRelated(productId: string, event?: Event): void {
    event?.stopPropagation();
    const request = this.wishlist.has(productId) ? this.wishlist.remove(productId) : this.wishlist.add(productId);
    request.subscribe();
  }
}