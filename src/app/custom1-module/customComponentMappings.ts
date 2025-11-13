import { EODComponent } from '../eod/eod.component';
import { MetagridComponent } from '../metagrid/metagrid.component';

// Define the map: map host selector keys to component classes exported by this package.
// The host (NDE shell) will ask the remote for a component constructor via
// the module-federation bootstrap and instantiate it. Keep entries here
// for components you intend to expose as web components.
export const selectorComponentMap = new Map<string, any>([
  // Register under both variants. Some host versions use 'nde-full-display-details'
  // while others use 'nde-full-display-details-after'. Register both so the
  // component is instantiated regardless of which slot the host exposes.
    ['nde-full-display-details-after', MetagridComponent],
    ['nde-get-it-before', EODComponent],


]);
