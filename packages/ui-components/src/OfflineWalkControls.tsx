import React from 'react';
import type { Coordinates, CountryCode } from '@echomap/core';

export interface OfflineWalkControlsProps {
  readonly current: Coordinates;
  readonly activeCountry: CountryCode;
  readonly onStep: (next: Coordinates) => void;
  readonly onWalkRouteStep?: () => void;
  readonly onChangeCountry?: (country: CountryCode) => void;
  readonly onSeedDemo?: () => void;
}

const STEP_DEGREES = 0.0002;

export const OfflineWalkControls: React.FC<OfflineWalkControlsProps> = ({
  current, activeCountry, onStep, onWalkRouteStep, onChangeCountry, onSeedDemo,
}) => (
  <fieldset style={{ border: '1px dashed #71717a', borderRadius: 10, padding: 12, marginBottom: 16 }}>
    <legend><strong>Offline Sandbox Toolbar (Zero Network)</strong></legend>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      <button type="button" onClick={() => onStep({ lat: current.lat + STEP_DEGREES, lng: current.lng })}>Walk N</button>
      <button type="button" onClick={() => onStep({ lat: current.lat - STEP_DEGREES, lng: current.lng })}>Walk S</button>
      <button type="button" onClick={() => onStep({ lat: current.lat, lng: current.lng + STEP_DEGREES })}>Walk E</button>
      <button type="button" onClick={() => onStep({ lat: current.lat, lng: current.lng - STEP_DEGREES })}>Walk W</button>
      {onWalkRouteStep && <button type="button" onClick={onWalkRouteStep}>Next Demo Waypoint</button>}
      {onSeedDemo && <button type="button" onClick={onSeedDemo}>Seed Demo City</button>}
      {onChangeCountry && (
        <label style={{ marginLeft: 'auto', fontSize: 13 }}>
          Country:{' '}
          <select value={activeCountry} onChange={(e) => onChangeCountry(e.target.value as CountryCode)}>
            <option value="GB">United Kingdom (GB)</option>
            <option value="JP">Japan (JP)</option>
            <option value="FR">France (FR)</option>
            <option value="BR">Brazil (BR)</option>
          </select>
        </label>
      )}
    </div>
  </fieldset>
);
