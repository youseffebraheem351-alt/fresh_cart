import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SearchPipe } from '../../core/pipes/search.pipe';
import { Iproduct } from '../../core/interface/iproduct';
import { ProductService } from '../../servies6/product.service';
import { Subscription } from 'rxjs';
import { CartService } from '../../core/servies4/cart.service';
import { ActivatedRoute, Router } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-product',
  standalone: true,
  imports: [RouterLink , SearchPipe ,FormsModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent implements OnInit, OnDestroy {
  readonly i18n = inject(TranslationService);

  constructor(private _ProductService:ProductService , private _CartService:CartService, private route: ActivatedRoute, public wishlist: WishlistService, private toastr: ToastrService , public auth: AuthService , private _Router: Router){}
productData:Iproduct[] = []
productsub !:Subscription
catsub!:Subscription
searchinput:string =''
sortBy:string = 'featured'

getProduct():void{
  const filters = this.route.snapshot.queryParams as { category?: string; categoryName?: string; categorySlug?: string; brand?: string; brandName?: string; brandSlug?: string };
  this.productsub= this._ProductService.getallproduct({ category: filters.category, brand: filters.brand }).subscribe({
    next:(res)=>
      {
      
      const products: Iproduct[] = res.data ?? [];
      const normalize = (value: unknown) => String(value ?? '').trim().toLowerCase();
      this.productData = products.filter(product => {
        const categoryValues = [product.category?._id, product.category?.name, product.category?.slug].map(normalize);
        const brandValues = [product.brand?._id, product.brand?.name, product.brand?.slug].map(normalize);
        const categoryMatches = !filters.category || [filters.category, filters.categoryName, filters.categorySlug]
          .filter(Boolean).some(value => categoryValues.includes(normalize(value)));
        const brandMatches = !filters.brand || [filters.brand, filters.brandName, filters.brandSlug]
          .filter(Boolean).some(value => brandValues.includes(normalize(value)));
        return categoryMatches && brandMatches;
      });

      this.productData = this.sortProducts(this.productData, this.sortBy);
      this.productData = this.productData.slice(0, 20);
    },
    
  })
}

sortProducts(products: Iproduct[], mode: string): Iproduct[] {
  const sorted = [...products];
  switch (mode) {
    case 'price-low':
      return sorted.sort((a, b) => Number(a.price) - Number(b.price));
    case 'price-high':
      return sorted.sort((a, b) => Number(b.price) - Number(a.price));
    case 'rating':
      return sorted.sort((a, b) => Number(b.ratingsAverage ?? 0) - Number(a.ratingsAverage ?? 0));
    default:
      return sorted.sort((a, b) => Number(b.ratingsAverage ?? 0) - Number(a.ratingsAverage ?? 0));
  }
}

applySort(): void {
  this.productData = this.sortProducts(this.productData, this.sortBy);
}

ngOnInit(): void {
  this.route.queryParams.subscribe(() => this.getProduct());
  if (this.auth.isLoggedIn) {
    this.wishlist.load().subscribe();
  }
}

ngOnDestroy(): void {
  this.productsub?.unsubscribe();
}

toggleWishlist(productId: string): void {
  if (!this.auth.isLoggedIn) {
    this._Router.navigateByUrl('/Register');
    return;
  }
  const request = this.wishlist.has(productId) ? this.wishlist.remove(productId) : this.wishlist.add(productId);
  request.subscribe({
    next: () => this.wishlist.load().subscribe(),
    error: () => this.wishlist.load().subscribe()
  });
}



getCart(productId:string) {
  if (!this.auth.isLoggedIn) {
    this._Router.navigateByUrl('/Register');
    return;
  }

  this._CartService.addCarts(productId).subscribe({
    next:(res)=>{console.log(res)

      this._CartService.cartcount.next(res.numOfCartItems)  
      console.log(this._CartService.cartcount);
      
      
      

      this.toastr.info(this.i18n.api(res.message), 'FreshCart' , {timeOut:2000 , closeButton:true})
    },
  
  })

}

}
