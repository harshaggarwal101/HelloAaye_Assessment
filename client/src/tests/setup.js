import "@testing-library/jest-dom";

// Mock matchMedia & IntersectionObserver for jsdom tests
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
});

class MockIntersectionObserver {
  observe() {}
  disconnect() {}
  unobserve() {}
}
window.IntersectionObserver = MockIntersectionObserver;

window.HTMLElement.prototype.scrollIntoView = () => {};
