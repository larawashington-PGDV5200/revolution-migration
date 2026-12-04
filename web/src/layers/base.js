// T-024: flat base map: US land (state and territory shapes as of BORDER_YEAR) filled on paper, state
// borders only. No relief, water or land outside the US (Lara, 2026-12-02).
// T-042: 1840 county borders, thin and unfilled, once zoomed in (countyLines), so circles read as separate counties.
import { GeoJsonLayer } from '@deck.gl/layers';
import { COLORS, COUNTY_LINES } from '../config.js';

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

export function countyLines(data, zoomedIn) {
  return [
    new GeoJsonLayer({
      id: 'county-lines-1840',
      data: data.countyBorders,
      visible: zoomedIn,
      filled: false,
      stroked: true,
      getLineColor: COUNTY_LINES.color,
      getLineWidth: COUNTY_LINES.width,
      lineWidthUnits: 'pixels',
    }),
    // State lines again on top, so county lines don't run over them.
    new GeoJsonLayer({
      id: 'county-lines-states',
      data: data.states,
      visible: zoomedIn,
      filled: false,
      getLineColor: COLORS.state,
      getLineWidth: 1,
      lineWidthUnits: 'pixels',
    }),
  ];
}
