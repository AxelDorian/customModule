import "@angular/compiler";
import { AppModule } from './app/app.module';
import {bootstrap} from "@angular-architects/module-federation-tools";
// Removed mock backend imports; test-only logic eliminated.

export const bootstrapRemoteApp = (bootstrapOptions: any) => {
   return bootstrap(AppModule(bootstrapOptions), {
    production: true,
    appType: 'microfrontend'
  }).then(r => {
    console.log('custom remote app bootstrap success!', r);
    return r
  });
}

/**
 * Returns mock providers for smoke-testing.
 * This allows test-local.html to inject a mock HTTP backend.
 */
// getMockProvidersForTest removed (mock backend no longer bundled). Reintroduce if needed for local smoke tests.

