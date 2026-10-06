import {afterEach, vi} from "vitest";
import {webcrypto} from "node:crypto";
import {cleanup} from "@testing-library/react";

// Fail closed at the SDK client boundary in UI/unit tests. Bootstrap tests explicitly unmock it.
vi.mock("../services/firebase/client", () => ({auth: {currentUser: {uid: "owner"}}, database: {}, storage: {}}));

// jsdom has no layout or media-query implementation. Keep real Mantine controls.
Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

class ResizeObserverStub {
    observe = () => {};
    unobserve = () => {};
    disconnect = () => {};
}

window.ResizeObserver = ResizeObserverStub;
globalThis.ResizeObserver = ResizeObserverStub;

Object.defineProperty(globalThis, "crypto", {value: webcrypto, configurable: true});

URL.createObjectURL = vi.fn(() => "blob:fictional-preview");
URL.revokeObjectURL = vi.fn();

window.scrollTo = vi.fn();
HTMLElement.prototype.scrollIntoView = vi.fn();

afterEach(() => {
    cleanup();
});
