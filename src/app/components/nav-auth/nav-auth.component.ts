import { Component, inject } from '@angular/core';
import { Router, RouterEvent, RouterLink, RouterLinkActive } from '@angular/router';

import { TranslationService } from '../../core/i18n/translation.service';
import { LangSwitchComponent } from '../../core/i18n/lang-switch.component';
@Component({
  selector: 'app-nav-auth',
  standalone: true,
  imports: [RouterLink , RouterLinkActive, LangSwitchComponent],
  templateUrl: './nav-auth.component.html',
  styleUrl: './nav-auth.component.css'
})
export class NavAuthComponent {
  readonly i18n = inject(TranslationService);


  constructor(){}
  isMenuOpen = false;

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
 
}
