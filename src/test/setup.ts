import "@testing-library/jest-dom";

// ResizeObserver polyfill for Recharts ResponsiveContainer in JSDOM
class ResizeObserverMock {
  observe(): void {
    // no-op
  }
  unobserve(): void {
    // no-op
  }
  disconnect(): void {
    // no-op
  }
}

globalThis.ResizeObserver = ResizeObserverMock;
