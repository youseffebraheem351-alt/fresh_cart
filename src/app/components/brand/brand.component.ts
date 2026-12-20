import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { BrandService } from '../../servies6/brand.service';
import { Subscription } from 'rxjs';
import { Ibarnd } from '../../core/interface/ibarnd';
import { Router } from '@angular/router';
import { ProductService } from '../../servies6/product.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-brand',
  standalone: true,
  imports: [],
  templateUrl: './brand.component.html',
  styleUrl: './brand.component.css'
})
export class BrandComponent implements OnInit {
  readonly i18n = inject(TranslationService);


  constructor(private _BrandService:BrandService, private _ProductService: ProductService, private router: Router){}
  allBrands:Ibarnd[]=[];
  availableBrands:Ibarnd[]=[];
  brandsId!:any;
  brand:any = null;
  
  

ngOnInit(): void {

  if(typeof localStorage != 'undefined'){
    localStorage.setItem('currentpage' , '/brands')}

this.getAllBrands()
}

getAllBrands(){
  
  this._BrandService.getAllBrands().subscribe({
    next:((data)=>{
      console.log(data.data);
      this.allBrands = data.data;
      this._ProductService.getallproduct().subscribe({
        next: productsResponse => {
          const productBrandIds = new Set((productsResponse.data ?? []).map((product: any) => product.brand?._id));
          this.availableBrands = this.allBrands.filter(brand => productBrandIds.has(brand._id));
        }
      });

    }),

  })
}

getBrandsId(id:string, name?: string, slug?: string){
  this.router.navigate(['/product'], { queryParams: { brand: id, brandName: name, brandSlug: slug } });
}

romove(brand:any){
  if(brand !==0){
    brand=true
    this.brandsId=false
  }else{
    brand=false
    this.brandsId=true
  }


}




}
