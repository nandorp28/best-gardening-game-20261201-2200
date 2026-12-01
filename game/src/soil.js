// soil.js — soil and water state for one garden plot.
// Moisture is the memory of the garden: it carries between days,
// watering raises it, and each night some of it evaporates.

export function makePlot() {
  return { crop: null, growth: 0, moisture: 45 };
}

export function waterPlot(plot) {
  plot.moisture = Math.min(100, plot.moisture + 45);
  return plot.moisture;
}

export function drySoilOvernight(plot) {
  plot.moisture = Math.max(0, plot.moisture - 30);
  return plot.moisture;
}

// A watered plot grows a full day; a dry plot only creeps along.
export function growthForDay(plot) {
  return plot.moisture >= 35 ? 1 : 0.25;
}

export function soilLabel(moisture) {
  if (moisture >= 70) return 'Soaked';
  if (moisture >= 35) return 'Moist';
  if (moisture > 0) return 'Dry';
  return 'Parched';
}

export function soilFillColor(moisture) {
  if (moisture >= 70) return '#4a2f1d';
  if (moisture >= 35) return '#6b4423';
  if (moisture > 0) return '#8a5a30';
  return '#a9743f';
}

export function moistureBarColor(moisture) {
  if (moisture >= 70) return '#2f7fd0';
  if (moisture >= 35) return '#5aa9e6';
  return '#d08a4a';
}
