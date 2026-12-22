import { NgClass } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { Subscriber, Subscription } from 'rxjs';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule ,NgClass , FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnDestroy{
  readonly i18n = inject(TranslationService);

   regitsersub!:Subscription
 constructor(private _AuthService:AuthService ,private _Router:Router){}

  resmessage!:string
  loading:boolean=false
registerform:FormGroup= new FormGroup({
  name:new FormControl(null, [Validators.required , Validators.minLength(3) , Validators.maxLength(15)]),
  email:new FormControl(null , [Validators.required , Validators.email]),
  password:new FormControl(null , [Validators.required , Validators.minLength(6)]),
  rePassword:new FormControl(null),
  phone:new FormControl(null , [Validators.required , Validators.pattern(/^01[0,1,2,5][0-9]{8}$/)] )
} ,this.confirmpassword )


confirmpassword(g:AbstractControl){
if(g.get('password')?.value === g.get('rePassword')?.value){
  return null;

}
else{
  return{missmatch:true}
}


}

registeruser(){
  if(this.registerform.valid){
    this.loading=true
    console.log(this.registerform);
    this.regitsersub = this._AuthService.registeruser(this.registerform.value).subscribe({
      next:(res)=>{
        console.log(res)
        this.resmessage = this.i18n.api(res.message);
        this.loading=false

        // Signing up already returns a token, so the new shopper starts signed in.
        if (res?.token) {
          this._AuthService.saveSession(res.token, res.user);
          this._Router.navigate(['/home']);
        } else {
          this._Router.navigate(['/login']);
        }

        

      },
      error:(error)=>{console.log(error.error.message)
        this.resmessage = this.i18n.api(error.error.message);
        this.loading=false
      }
    })
  }
  else{
    this.registerform.setErrors({'missmatch':true})
    this.registerform.markAllAsTouched()
  }
  
}
ngOnDestroy(): void {
  this.regitsersub?.unsubscribe()
}


}
