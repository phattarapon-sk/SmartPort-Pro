// Traffic Light Rules following the [min, max] array structure expected by TrafficLightPanel
export const TRAFFIC_LIGHT_RULES: any = {
  'ROE': {
    green: [0.15, Infinity],
    yellow: [0.08, 0.15],
    red: [-Infinity, 0.08]
  },
  'Debt/Equity': {
    green: [-Infinity, 0.5],
    yellow: [0.5, 1.5],
    red: [1.5, Infinity]
  },
  'P/E Ratio': {
    green: [0, 15],
    yellow: [15, 30],
    red: [30, Infinity]
  },
  'Current Ratio': {
    green: [1.5, Infinity],
    yellow: [1, 1.5],
    red: [-Infinity, 1]
  },
  'Dividend Yield': {
    green: [0.04, Infinity],
    yellow: [0.02, 0.04],
    red: [-Infinity, 0.02]
  }
};
