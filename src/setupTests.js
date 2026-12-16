/* Imports the additional matchers used by the frontend tests. */
import '@testing-library/jest-dom';

/* Imports vi to create mock functions for testing. */
import { vi } from 'vitest';

/* Mocks window.scrollTo so its calls can be checked in tests. */
window.scrollTo = vi.fn();
