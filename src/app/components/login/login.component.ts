import { NgClass } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule , Validators} from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Route, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule  ,NgClass, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit , OnDestroy{
  readonly i18n = inject(TranslationService);

  loginsub!:Subscription
  intervalid!:any
  constructor(private _AuthService:AuthService ,private _Router:Router){}
  ngOnInit(): void {
    this.login()
  }
  
    resmessage!:string
    loading:boolean=false
  loginUser:FormGroup= new FormGroup({
    
    email:new FormControl(null , [Validators.required , Validators.email]),
    password:new FormControl(null , [Validators.required , Validators.pattern(/^\w{6}$/)]),
    
  }  )
  
  

  
login(){
    if(this.loginUser.valid){
      this.loading=true
      console.log(this.loginUser);
      this.loginsub =  this._AuthService.loginuser(this.loginUser.value).subscribe({
        next:(res)=>{
          console.log(res)
          this.resmessage = this.i18n.api(res.message);
          this.loading=false

          this._AuthService.saveSession(res.token, res.user)
  
          
         this.intervalid = setInterval(()=>{
          this._Router.navigate(['/home'])

          }, 2000)
  
          
  
        },
        error:(error)=>{console.log(error.error.message)
          this.resmessage = this.i18n.api(error.error.message);
          this.loading=false
        }
      })
    }
   
    
  }
  ngOnDestroy(): void {
    clearInterval(this.intervalid)
    this.loginsub?.unsubscribe()
  }
  

}
