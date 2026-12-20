import { Component, inject } from '@angular/core';

import { TranslationService } from '../../core/i18n/translation.service';
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  readonly i18n = inject(TranslationService);


}
