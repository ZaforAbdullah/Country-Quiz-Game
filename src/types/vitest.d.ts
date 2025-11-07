/// <reference types="vitest" />
/// <reference types="@testing-library/jest-dom" />

import 'vitest';

declare module 'vitest' {
  interface Assertion<T = unknown> {
    toBeInTheDocument(): T;
    toHaveClass(...classNames: string[]): T;
    toHaveTextContent(text: string | RegExp): T;
    toHaveAttribute(name: string, value?: string): T;
    toBeDisabled(): T;
  }
  interface AsymmetricMatchersContaining {
    toBeInTheDocument(): unknown;
    toHaveClass(...classNames: string[]): unknown;
    toHaveTextContent(text: string | RegExp): unknown;
    toHaveAttribute(name: string, value?: string): unknown;
    toBeDisabled(): unknown;
  }
}
