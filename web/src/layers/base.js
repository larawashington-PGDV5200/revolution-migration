// T-024: flat base map: US land (state and territory shapes as of BORDER_YEAR) filled on paper, state
// borders only. No relief, water, county lines or land outside the US (Lara, 2026-12-02).
import { GeoJsonLayer } from '@deck.gl/layers';
import { COLORS } from '../config.js';

export function baseLayers(data) {
  return [
    new GeoJsonLayer({
      id: 'base-states',
      data: data.states,
      filled: true,
      getFillColor: COLORS.land,
      getLineColor: COLORS.state,
      getLineWidth: 1,
      lineWidthUnits: 'pixels',
    }),
  ];
}
