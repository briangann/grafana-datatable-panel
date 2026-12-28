/**
 * Informational benchmarks for cellColors hot paths.
 *
 * Run with: pnpm bench
 *
 * Intentionally excluded from the normal jest run (testMatch only covers src/)
 * and never asserts — machine-level timing noise makes pass/fail timing tests
 * flaky. Correctness of the combined scan is verified deterministically in
 * src/data/cells/cellColors.test.ts.
 */
import { GetColorAndIndexForValue, GetColorForValue, GetColorIndexForValue } from 'data/cells/cellColors';
import { ColumnStyleColoring, ColumnStyles, ColumnStyleItemType } from 'types';

const metricStyle = (
  colorMode: ColumnStyleColoring | undefined,
  thresholds: Array<{ value: number; color: string; state: number }>
): ColumnStyleItemType =>
  ({
    activeStyle: ColumnStyles.METRIC,
    metricStyle: {
      colorMode,
      thresholds,
      colors: [],
      decimals: '2',
      scaledDecimals: null,
      unitFormat: 'short',
      ignoreNullValues: true,
      alias: '',
    },
  }) as unknown as ColumnStyleItemType;

const ITERATIONS = 100_000;
const RUNS = 5;

const style = metricStyle(ColumnStyleColoring.Cell, [
  { value: 0, color: 'green', state: 0 },
  { value: 10, color: 'yellow', state: 1 },
  { value: 20, color: 'red', state: 2 },
]);
const value = 15;

const timeRun = (fn: () => void): number => {
  const t0 = performance.now();
  for (let i = 0; i < ITERATIONS; i++) {
    fn();
  }
  return performance.now() - t0;
};

const summarize = (samples: Array<number>): string => {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  return `min ${sorted[0].toFixed(1)}ms | median ${median.toFixed(1)}ms | mean ${mean.toFixed(1)}ms`;
};

describe('cellColors benchmarks (informational — never asserts)', () => {
  it('single scan vs two separate scans', () => {
    // Warmup: first passes pay JIT compilation cost; keep them out of the samples.
    timeRun(() => {
      GetColorForValue(value, style);
      GetColorIndexForValue(value, style);
    });
    timeRun(() => {
      GetColorAndIndexForValue(value, style);
    });

    // Interleave the two paths so transient CPU contention affects both equally.
    const originalSamples: Array<number> = [];
    const optimizedSamples: Array<number> = [];
    for (let run = 0; run < RUNS; run++) {
      originalSamples.push(
        timeRun(() => {
          GetColorForValue(value, style);
          GetColorIndexForValue(value, style);
        })
      );
      optimizedSamples.push(
        timeRun(() => {
          GetColorAndIndexForValue(value, style);
        })
      );
    }

    const originalMin = Math.min(...originalSamples);
    const optimizedMin = Math.min(...optimizedSamples);

    console.log(`\nGetColorAndIndex benchmark (${ITERATIONS.toLocaleString()} iterations x ${RUNS} runs, min of each)`);
    console.log(`  two separate scans : ${summarize(originalSamples)}`);
    console.log(`  single scan        : ${summarize(optimizedSamples)}`);
    console.log(`  speedup (min/min)  : ${(originalMin / optimizedMin).toFixed(2)}x\n`);
  });
});
