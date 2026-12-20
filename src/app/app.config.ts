import { reqHeaderInterceptor } from './core/interceptores/req-header.interceptor';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter, withViewTransitions, TitleStrategy } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localeArEg from '@angular/common/locales/ar-EG';

import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';
import { resErrorInterceptor } from './core/interceptors/res-error.interceptor';
import { NgxSpinnerModule } from 'ngx-spinner';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
import { TranslatedTitleStrategy } from './core/i18n/translated-title.strategy';

// Arabic dates are formatted through this locale when the interface is in Arabic.
registerLocaleData(localeArEg);

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes , withViewTransitions()),importProvidersFrom(BrowserAnimationsModule , NgxSpinnerModule),provideToastr() ,provideClientHydration(), provideHttpClient(withFetch() , withInterceptors([reqHeaderInterceptor , resErrorInterceptor , loadingInterceptor])), { provide: TitleStrategy, useClass: TranslatedTitleStrategy }]
    
};
