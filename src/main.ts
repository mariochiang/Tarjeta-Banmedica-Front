import { enableProdMode } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

if ( environment.production ) {
  enableProdMode();
  if (window) {
    window.console.log = () => {
      // This is intentional
    };
  }
}

platformBrowser().bootstrapModule(AppModule)
  .catch(err => console.error(err));

const tagManager = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${ environment.TAG_MANAGER_ID }');`;

const script = document.createElement('script');
script.type = 'text/javascript';
script.text = tagManager;
document.head.appendChild(script);
