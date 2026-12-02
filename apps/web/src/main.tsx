import React from 'react';
import ReactDOM from 'react-dom/client';
import { createOfflineEchoMapBundle } from '@echomap/client';
import {
  OfflineNetworkGuard, SALFORD_QUAYS_DEMO_ROUTE, seedOfflineDemoWorld,
  SimulatedLocationProvider, WalkingRoutePlayer,
} from '@echomap/storage-offline';
import { App } from './App.js';

new OfflineNetworkGuard().install();
const bundle = createOfflineEchoMapBundle();
const location = new SimulatedLocationProvider();
const routePlayer = new WalkingRoutePlayer(location, SALFORD_QUAYS_DEMO_ROUTE);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App
      client={bundle.client}
      location={location}
      onSimulateWalk={(next) => location.moveTo(next)}
      onWalkRouteStep={() => { routePlayer.stepNext(); }}
      onSeedDemo={() => seedOfflineDemoWorld(bundle.client, bundle.repositories, bundle.audioVault)}
    />
  </React.StrictMode>
);
