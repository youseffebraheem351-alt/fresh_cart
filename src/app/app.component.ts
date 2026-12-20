import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthComponent } from "./layout/auth/auth.component";
import { MainComponent } from './layout/main/main.component';
import { FooterComponent } from './components/footer/footer.component';
import { NgxSpinnerComponent } from 'ngx-spinner';





import { TranslationService } from './core/i18n/translation.service';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AuthComponent , MainComponent ,FooterComponent , NgxSpinnerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly i18n = inject(TranslationService);

  constructor(private router: Router) {}

  isAuthRoute(): boolean {
    return this.router.url === '/login' || this.router.url.toLowerCase() === '/register';
  }

role:string=""
adminName:string="youssef"
studentName:string="mohamed"
 
}
