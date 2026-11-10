import {ApplicationRef, DoBootstrap, Injector, NgModule, Optional} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import {AppComponent} from './app.component';
import {createCustomElement, NgElementConstructor} from "@angular/elements";
import {Router} from "@angular/router";
import {selectorComponentMap} from "./custom1-module/customComponentMappings";
import {TranslateModule} from "@ngx-translate/core";
import { CommonModule } from '@angular/common';
import { AutoAssetSrcDirective } from './services/auto-asset-src.directive';
import {SHELL_ROUTER} from "./injection-tokens";
import { MetagridComponent } from './metagrid/metagrid.component';
import { EODComponent } from './eod/eod.component';
import { ExternalSearchComponent } from './external-search/external-search.component';
import { NoResultsComponent } from './no-results/no-results.component';

export const AppModule = ({providers, shellRouter}: {providers:any, shellRouter: Router}) => {
  @NgModule({
    declarations: [
      AppComponent,
      AutoAssetSrcDirective
    ],
    exports: [AutoAssetSrcDirective],
    imports: [
      BrowserModule,
      CommonModule,
      HttpClientModule,
      TranslateModule.forRoot({}),
      MetagridComponent,
      EODComponent,
      ExternalSearchComponent,
      NoResultsComponent
    ],
    providers: [...(providers || []), {provide: SHELL_ROUTER, useValue: shellRouter}],
    bootstrap: []
  })
  class AppModule implements DoBootstrap{
    private webComponentSelectorMap = new Map<string,  NgElementConstructor<unknown>>();

    constructor(private injector: Injector, @Optional() private router: Router) {
      // router may not be provided in test or lightweight bootstrap environments
      // (the host normally provides it). Guard disposal to avoid injection errors.
      this.router?.dispose(); // this prevents the router from being initialized and interfering with the shell app router
    }

    ngDoBootstrap(appRef: ApplicationRef) {
      console.log('[AppModule] Bootstrap starting, selectorComponentMap:', Array.from(selectorComponentMap.keys()));
      for (const [key, value] of selectorComponentMap) {
        const customElement = createCustomElement(value, {injector: this.injector});
        // Log the registered constructor so remote registration is visible at runtime in the host console
        console.log('registering remote component', key, value.name, customElement);
        this.webComponentSelectorMap.set(key, customElement);
        
        // Note: Do NOT call customElements.define() here. The host (NDE) is responsible for 
        // defining custom elements via its base-custom.directive.ts. Calling define() here 
        // will cause a "constructor already used" error when the host tries to register the same element.
      }
    }

    /**
     * Use componentMapping, selectorComponentMap
     * @param componentName
     */
    public getComponentRef(componentName:string) {
      return this.webComponentSelectorMap.get(componentName);
    }
  }
  return AppModule
}
