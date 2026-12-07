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
    // State lines on top so county lines do not overdraw them.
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
