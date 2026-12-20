import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CategoriesService } from '../../servies6/categories.service';
import { Subscription } from 'rxjs';
import { Icategories } from '../../core/interface/icategories';
import { Router } from '@angular/router';
import { ProductService } from '../../servies6/product.service';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  readonly i18n = inject(TranslationService);

  categData:Icategories[]=[];
  categId!:Icategories;
  
  
  constructor(private _CategoriesService:CategoriesService, private _ProductService: ProductService, private router: Router){}
  availableCategories: Icategories[] = [];
  
    ngOnInit(): void {
  
      if(typeof localStorage != 'undefined'){
        localStorage.setItem('currentpage' , '/categories')}
  
  this.getCategories()
    }
  
  
    getCategories(){
      
  
      this._CategoriesService.getallcategrios().subscribe({
        next:((data)=>{
          console.log(data.data);
          this.categData = data.data;
          this._ProductService.getallproduct().subscribe({
            next: productsResponse => {
              const productCategoryIds = new Set((productsResponse.data ?? []).map((product: any) => product.category?._id));
              this.availableCategories = this.categData.filter(category => productCategoryIds.has(category._id));
            }
          });
          
  
        }),
    
      })
    }
  
    allCategId(id:string, name?: string, slug?: string){
      this.router.navigate(['/product'], { queryParams: { category: id, categoryName: name, categorySlug: slug } });
  
    }
}
