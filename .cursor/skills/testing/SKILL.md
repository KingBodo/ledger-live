---
name: testing
description: Write unit and integration tests for Ledger Wallet apps. Use for Jest tests (Desktop/Mobile), MSW handlers, or testing best practices.
---

# Ledger Wallet Testing Skill

> **Stack**: Jest + MSW + React Testing Library (Desktop) / React Native Testing Library (Mobile)

## When to Apply

✅ Writing tests for components, hooks, or utilities
✅ Setting up MSW network mocks
✅ Reviewing test completeness

❌ E2E tests (Playwright/Detox) → Use `e2e` skill

---

## Quick Reference

```bash
# Inside ledger-live-desktop or ledger-live-mobile
pnpm test:jest "filename"    # Run specific file
pnpm test:jest               # Run all tests
pnpm test:jest --coverage    # Coverage report
```

| Platform | Render Import          | MSW Server            |
| -------- | ---------------------- | --------------------- |
| Desktop  | `tests/testSetup`      | `tests/server.ts`     |
| Mobile   | `@tests/test-renderer` | `__tests__/server.ts` |

---

## Test Template

```typescript
import { render, screen, waitFor } from "tests/testSetup";
import { renderHook } from "tests/testSetup"; // For hooks
import { server } from "tests/server";
import { http, HttpResponse } from "msw";
import { MyComponent } from "./MyComponent";

// ✅ Mock external deps only (not child components)
jest.mock("@ledgerhq/live-common/someService");

describe("MyComponent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render correctly", () => {
    render(<MyComponent title="Test" />);
    expect(screen.getByText("Test")).toBeInTheDocument();
  });

  it("should handle click", () => {
    const onClick = jest.fn();
    render(<MyComponent onClick={onClick} />);
    screen.getByRole("button").click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("should fetch data from API", async () => {
    server.use(
      http.get("/api/data", () => HttpResponse.json({ name: "Bitcoin" }))
    );
    render(<MyComponent />);
    await waitFor(() => {
      expect(screen.getByText("Bitcoin")).toBeInTheDocument();
    });
  });
});
```

---

## Core Rules

### Query Priority

```typescript
// ✅ Best → Worst
screen.getByRole("button", { name: "Submit" }); // 1. ByRole
screen.getByLabelText("Email"); // 2. ByLabelText
screen.getByText(/welcome/i); // 3. ByText
screen.getByTestId("submit-btn"); // 4. ByTestId (last resort)
```

### Naming Convention

```typescript
it("should <behavior> when <condition>");
// Examples:
it("should show error when validation fails");
it("should disable button when loading");
```

### One Behavior Per Test

```typescript
// ✅ Good
it("should disable button when loading", () => {
  render(<Button loading />);
  expect(screen.getByRole("button")).toBeDisabled();
});

// ❌ Bad - multiple assertions
it("should handle loading", () => {
  render(<Button loading />);
  expect(screen.getByRole("button")).toBeDisabled();
  expect(screen.getByText("Loading...")).toBeInTheDocument();
});
```

---

## Testing Hooks

```typescript
import { renderHook, act, waitFor } from "tests/testSetup";

describe("useMyHook", () => {
  it("should update value", async () => {
    const { result } = renderHook(() => useMyHook());

    await act(async () => {
      result.current.increment();
    });

    expect(result.current.value).toBe(1);
  });
});
```

---

## Redux Store (initialState)

### Desktop — `initialState`

```typescript
import { render, renderHook } from "tests/testSetup";

// For components
render(<MyComponent />, {
  initialState: {
    settings: {
      theme: "dark",
      language: "en",
    },
    accounts: {
      active: [mockAccount],
    },
  },
});

// For hooks
renderHook(() => useMyHook(), {
  initialState: {
    settings: { counterValue: "USD" },
  },
});
```

### Mobile — `overrideInitialState`

```typescript
import { render, renderHook } from "@tests/test-renderer";
import { State } from "~/reducers/types";

// For components
render(<MyScreen />, {
  overrideInitialState: (state: State) => ({
    ...state,
    settings: {
      ...state.settings,
      blacklistedTokenIds: ["ethereum/erc20/usdt"],
    },
    accounts: {
      ...state.accounts,
      active: [mockAccount],
    },
  }),
});

// For hooks
renderHook(() => useStake(), {
  overrideInitialState: (state: State) => ({
    ...state,
    settings: {
      ...state.settings,
      overriddenFeatureFlags: {
        stakePrograms: mockFeatureFlag,
      },
    },
  }),
});
```

> ⚠️ **Mobile uses a function** that receives the default state and returns the overridden state. **Desktop uses a plain object** that is merged with defaults.

---

## Mocking Patterns

### External Dependencies

```typescript
jest.mock("@ledgerhq/live-common/account/index");
const mockedGetMainAccount = jest.mocked(getMainAccount);

beforeEach(() => {
  mockedGetMainAccount.mockReturnValue(mockAccount);
});
```

### ViewModel Pattern (MVVM)

```typescript
jest.mock("../useMyViewModel", () => ({
  useMyViewModel: jest.fn(),
}));

jest.spyOn(UseMyViewModel, "useMyViewModel").mockImplementation(() => ({
  data: mockData,
  isLoading: false,
}));
```

### MSW Network Mocking

```typescript
import { server } from "tests/server";
import { http, HttpResponse } from "msw";

it("should handle API error", async () => {
  server.use(
    http.get("/api/data", () => HttpResponse.json({ error: "Not found" }, { status: 404 }))
  );
  render(<MyComponent />);
  await waitFor(() => {
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });
});
```

---

## Fixtures & Factories

```typescript
// __fixtures__/accounts.ts or __integrations__/__fixtures__/
export const createMockAccount = (overrides = {}) => ({
  id: `account-${Date.now()}`,
  name: "Test Account",
  currency: createMockCurrency(),
  balance: BigInt(0),
  ...overrides,
});

export const createMockCurrency = (overrides = {}) => ({
  id: "bitcoin",
  name: "Bitcoin",
  ticker: "BTC",
  type: "CryptoCurrency",
  ...overrides,
});

// Usage
const account = createMockAccount({ id: "eth_1", name: "My ETH" });
```

---

## Workflow

```
1. Write test → 2. Run test → 3. Fix if fail → 4. Next file
```

**Order by complexity:**

1. 🟢 Utils/helpers
2. 🟢 Hooks
3. 🟡 Simple components
4. 🔴 Complex components (API, navigation)

---

## Don'ts

- ❌ Don't mock child components (test integration)
- ❌ Don't test implementation details
- ❌ Don't use hardcoded unrealistic values
- ❌ Don't write flaky tests (use `waitFor` for async)
