// Tuning for the first authored valley. Bump the revision when changing replay rules.
export const balance = {
  revision: "river@1",
  size: 9,
  seasons: 6,
  storms: [2, 5] as readonly number[],
  entryRow: 4,
  signalRange: 2,
  start: {
    signal: 53,
    homes: [20, 43, 59],
    farms: [30, 33],
    forests: [1, 10, 15, 16, 73, 74, 79],
    peoplePerHome: 4,
    food: 8,
    wellbeing: 80,
  },
  crops: { dry: 1, wet: 4 },
  meals: { perHome: 2, storage: 12 },
  welfare: {
    shortagePenalty: 4,
    displacementPenalty: 9,
    recovery: 5,
    maximum: 100,
    departures: 1,
  },
} as const
