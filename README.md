# Playwright Automation Framework

A personal, hands-on test automation and Quality Engineering portfolio project built around public demonstration applications. The framework combines browser, unit, and API test coverage with reusable Page Object Models, strict TypeScript validation, CI quality gates, and supervised Playwright agent workflows.

The primary browser target is [SauceDemo](https://www.saucedemo.com), a public training application. API coverage targets [JSONPlaceholder](https://jsonplaceholder.typicode.com), a public mock API.

## 1. Project Overview and Objectives

This repository demonstrates a maintainable Playwright test framework rather than a production implementation. Its objectives are to:

- Exercise web application behavior across desktop Chromium, Firefox, and WebKit.
- Separate browser interactions, test data, configuration, utilities, and assertions into reusable layers.
- Cover user workflows, configuration and credential utilities, money calculations, and API behavior.
- Provide local smoke and regression profiles plus a complete CI execution profile.
- Demonstrate AI-assisted planning, test generation, human review, and failure healing without presenting agents as fully autonomous.
- Preserve actionable diagnostics through HTML/JUnit reports, screenshots, videos, and Playwright traces.

## 2. Key Framework Capabilities

- Typed Page Object Model classes for login, inventory, product details, cart, checkout, and order confirmation.
- Custom `authenticatedPage` fixture for a standard user session.
- Base URL and credential environment resolution with validation.
- Central test data for public users, products, and checkout information.
- Currency parsing and conversion utilities with boundary and precision tests.
- Playwright tags for smoke, regression, end-to-end, unit, and API test selection.
- Browser execution across Chromium, Firefox, and WebKit.
- Unit and API projects isolated from browser projects.
- Conditional seed-test inclusion for Playwright agent mode.
- HTML, list, and JUnit reporting.
- Failure artifacts including traces, screenshots, and retained videos.
- GitHub Actions validation and reporting for pushes, pull requests, and manual runs.

## 3. Technology Stack

| Area | Technology |
|---|---|
| Test framework | Playwright Test |
| Language | TypeScript |
| Unit/API/browser runner | Playwright Test |
| Browser engines | Chromium, Firefox, WebKit |
| API target | JSONPlaceholder through Playwright `request` fixtures |
| Static validation | TypeScript `tsc --noEmit` |
| CI | GitHub Actions |
| Source control and hosting | Git, GitHub |
| Editor and AI assistance | VS Code, GitHub Copilot |
| Agent integration | Model Context Protocol (MCP) |
| AI-assisted QA | Playwright Planner, Generator, and Healer agents through MCP |

## 4. Framework Architecture

```mermaid
flowchart TD
    A[Playwright runner] --> B[Configured execution projects]
    P[playwright.config.ts] --> A
    B --> C[Chromium UI project]
    B --> D[Firefox UI project]
    B --> E[WebKit UI project]
    B --> F[Unit project]
    B --> G[API project]

    C --> H[UI test specifications]
    D --> H
    E --> H
    F --> I[Unit test specifications]
    G --> J[API test specifications]

    H --> K[Authenticated fixture]
    K --> L[Page Objects]
    L --> M[Playwright browser interactions]
    M --> N[SauceDemo]
    H --> O[UI test data]
    O --> U[Users, products, customer data]
    Q[Environment and credential configuration] --> P
    Q --> K
    R[Shared utilities] --> H
    R --> L
    I --> R
    I --> V[Unit assertions]
    J --> S[Playwright API request]
    S --> T[JSONPlaceholder]

    A --> W[HTML, list, and JUnit reports]
    A --> X[Failure screenshots, videos, and traces]
```

Unit specifications call the utility layer directly, while API specifications use Playwright's request fixture; neither path uses browser Page Objects.

## 5. Repository Folder Structure

| Path | Purpose |
|---|---|
| `tests/` | Browser, API, unit, and seed specifications. |
| `pages/` | Page Object Model classes and reusable page interactions. |
| `fixtures/test-fixtures.ts` | Custom Playwright fixtures, including authenticated page setup. |
| `test-data/` | Public user, product, and checkout data. |
| `config/` | Base URL and credential resolution with validation. |
| `utils/` | Shared implementation helpers, including currency conversions. |
| `types/` | Shared TypeScript types. |
| `specs/` | Human-readable test plans produced or maintained for agent workflows. |
| `.github/workflows/` | GitHub Actions CI configuration. |
| `.github/agents/` | Planner, Generator, and Healer agent definitions. |
| `.github/prompts/` | Reusable prompt templates for coverage, planning, generation, and healing. |
| `.vscode/mcp.json` | VS Code MCP server configuration for the Playwright Test agent server. |
| `.mcp.json` | MCP configuration for the general Playwright browser server. |
| `playwright.config.ts` | Projects, browser settings, reporters, retries, traces, screenshots, and videos. |
| `tsconfig.json` | Strict TypeScript validation scope and compiler options. |

## 6. Test Coverage and Execution Profiles

### Repository-wide coverage

The active suite contains 96 unique tests:

| Type | Unique tests | Execution profile |
|---|---:|---|
| UI | 38 | Chromium, Firefox, and WebKit: 114 executions |
| Unit | 52 | Unit project: 52 executions |
| API | 6 | API project: 6 executions |
| Total | 96 | 172 executions across five Playwright projects |

The count excludes the template seed test and Playwright example tests from normal active coverage. The public example spec is ignored by browser projects, and the seed spec is ignored unless agent mode is enabled.

### Browser and functional coverage

- Login success, empty credentials, missing password, invalid credentials, and locked accounts.
- Inventory visibility, product information, cart operations, sorting, and sorting edge behavior.
- Cart quantities, pricing, removal, continuation, and checkout navigation.
- Product details and cross-page cart synchronization.
- Checkout information, validation, overview calculations, cancellation, order completion, cart reset, and end-to-end purchase.
- Public currency utility parsing and safe-number boundary behavior.
- Environment URL validation and credential resolution.
- JSONPlaceholder retrieve, create, update, delete, and nonexistent-resource cases.

Smoke, regression, and end-to-end cases are selected with Playwright tags. Unit and API suites have dedicated projects.

## 7. Prerequisites, Installation and Environment Configuration

### Prerequisites

- Node.js 24 or a compatible modern Node.js release.
- npm.
- Git.
- Browser binaries for Chromium, Firefox, and WebKit.
- For agent-assisted workflows only: VS Code with GitHub Copilot access and the repository's MCP configuration. VS Code and Copilot are not required for ordinary local test execution.

### Installation

```bash
npm ci
npx playwright install --with-deps
```

### Environment configuration

Copy `.env.example` to `.env` for local overrides.

**Windows CMD**

```cmd
copy .env.example .env
```

**Linux/macOS**

```bash
cp .env.example .env
```

Available settings:

```dotenv
BASE_URL=https://www.saucedemo.com
# STANDARD_USER_USERNAME=standard_user
# STANDARD_USER_PASSWORD=secret_sauce
# LOCKED_OUT_USER_USERNAME=locked_out_user
# LOCKED_OUT_USER_PASSWORD=secret_sauce
```

`BASE_URL` defaults to SauceDemo and must be an absolute HTTP(S) origin with no credentials, path, query, or fragment. Runtime and CI environment variables take precedence over `.env`.

Credential resolution is restricted to the exact trusted origin `https://www.saucedemo.com`. Credential overrides must supply both username and password. The framework uses public SauceDemo defaults when neither credential field is supplied. Do not commit private credentials or use private credentials with the public application.

## 8. Test Execution Commands

All commands below use the repository's npm scripts:

| Command | Behavior |
|---|---|
| `npm run typecheck` | Runs strict TypeScript validation with `tsc --noEmit`. |
| `npm run test:smoke` | Runs `@smoke` tests only on Chromium. |
| `npm run test:smoke:all` | Runs `@smoke` tests across browser projects. |
| `npm run test:regression` | Runs `@regression` tests across applicable projects. |
| `npm run test:e2e` | Runs `@e2e` tests across applicable projects. |
| `npm run test:unit` | Runs the unit project only. |
| `npm run test:api` | Runs the JSONPlaceholder API project only. |
| `npm run test:all` | Runs all configured projects and produces the complete suite. |

Example:

```bash
npm run typecheck
npm run test:smoke
npm run test:unit
npm run test:api
```

Locally, Playwright uses available parallel workers and does not retry by default. On CI, execution uses one worker and retries failed tests twice. A test that passes on retry may be reported as flaky; if it remains unsuccessful after retries, the test run fails.

## 9. Reporting, Screenshots, Videos and Trace-Based Diagnostics

The default configuration provides:

- A console list report.
- An HTML report in `playwright-report/` with `open: never`.
- A JUnit XML report at `test-results/junit-results.xml`.
- Screenshots only for failures.
- Video retained only for failures.
- Playwright traces retained only for failures.

The unit and API projects disable screenshots, videos, and traces because they do not represent browser sessions. Browser projects retain trace, screenshot, and video settings for failure analysis.

Open a local HTML report with:

```bash
npx playwright show-report
```

For a failed browser test, use its trace with:

```bash
npx playwright show-trace test-results/<result-folder>/trace.zip
```

The exact result folder depends on the failing test and Playwright output.

## 10. GitHub Actions CI Pipeline and Automated Quality Gates

The `playwright.yml` workflow runs on pushes and pull requests to `main` or `master`, and supports manual `workflow_dispatch` execution.

The CI job:

1. Checks out the repository.
2. Sets up Node.js 24.
3. Runs `npm ci`.
4. Runs `npm run typecheck`.
5. Installs Playwright browsers with system dependencies.
6. Runs `npm run test:all`.
7. Uploads `playwright-report/` and `test-results/` as artifacts for 30 days when the job is not cancelled.

The quality gates are:

- TypeScript validation must pass.
- The full Playwright suite must pass.
- CI fails on `test.only` usage.
- CI retries failed tests twice. Tests that remain unsuccessful after retries fail the run; tests that pass on retry may be reported as flaky.

The configured suite represents 172 test executions across five Playwright projects; this is the expected execution profile, not a claim that all 172 have independently passed in a current run. The workflow and quality gates are configured in this public repository, but no successful CI execution is claimed for it. Earlier framework development included a deliberately failing test on a separate branch to demonstrate that CI fails and still collects diagnostic artifacts; this prior demonstration is not an execution result for this repository. These CI demonstrations are quality gates only: the pipeline does not deploy an application or enforce mandatory branch protection.

## 11. AI-Assisted Testing Approach

### AI-assisted testing

During earlier framework development, coverage analysis identified a missing cart persistence-after-browser-refresh scenario. **TC_CART_008** was implemented with AI assistance, human-reviewed, and independently validated. AI was also used to analyse intermittent WebKit checkout failures; the root cause remains unconfirmed. These prior development and validation activities do not imply successful CI execution in this public repository.

### Agentic QA

During earlier framework development, the Planner explored product details functionality and produced a test plan. The Generator created a product-details regression test. Human-reviewed refactoring integrated the test with the Page Object Model. The Healer repaired a deliberately introduced invalid locator, and the repaired test was subsequently validated independently across browsers. These are prior workflow demonstrations, not CI results for this public repository.

AI output is not accepted without human review, especially for selector quality, business assumptions, test independence, and test scope.

## 12. Agentic QA Workflow

```mermaid
flowchart LR
    A[Human-defined objective] --> B[Planner agent]
    B --> C[Test plan in specs]
    C --> D[Human review]
    D --> E[Generator agent]
    E --> F[Generated Playwright test]
    F --> G[Human code review]
    G --> H[Playwright execution]
    H --> I{Failure?}
    I -- No --> J[Cross-browser validation]
    I -- Yes --> K[Healer agent]
    K --> L[Diagnosed and repaired test]
    L --> M[Human review]
    M --> H
    J --> N[Revalidation and report]

    O[CI quality gates] -. validates .-> H
```

The workflow is human-supervised. It does not make merge or deployment decisions without review.

## 13. Using the Playwright Agents and MCP Server

### Agent definitions

The repository contains three custom VS Code agent definitions:

- `.github/agents/playwright-test-planner.agent.md`
- `.github/agents/playwright-test-generator.agent.md`
- `.github/agents/playwright-test-healer.agent.md`

Corresponding prompt templates are available in `.github/prompts/`.

### MCP configuration

VS Code MCP configuration starts the Playwright Test server with:

```bash
npx playwright run-test-mcp-server
```

It sets `PLAYWRIGHT_AGENT_MODE=true`, which allows `tests/seed.spec.ts` into the Chromium project. The `.mcp.json` also defines a general browser MCP server backed by `@playwright/mcp@latest`.

### Recommended workflow

1. Open VS Code and ensure MCP server configuration is loaded.
2. Invoke the Planner agent for application exploration and test-plan creation.
3. Review or adjust the plan in `specs/`.
4. Use the Generator agent for one scenario at a time.
5. Human-review generated code for selectors, assertions, fixtures, Page Objects, and test independence.
6. Use the Healer against a reproducible failure, then review every change.
7. Re-run the repaired test independently across browser projects before considering it complete.

### Conditional seed test execution

The seed test is normally excluded. It is included only for the Chromium project when `PLAYWRIGHT_AGENT_MODE=true`:

```ts
PLAYWRIGHT_AGENT_MODE === 'true'
```

The seed file, `tests/seed.spec.ts`, is therefore a blank starting point for agent setup rather than normal regression coverage.

For agent-assisted local test discovery, the MCP server configuration sets the variable. To list only the seed test in Chromium:

**Windows CMD**

```cmd
set "PLAYWRIGHT_AGENT_MODE=true"
npx playwright test tests/seed.spec.ts --project=chromium --list
set "PLAYWRIGHT_AGENT_MODE="
```

**Windows PowerShell**

```powershell
$env:PLAYWRIGHT_AGENT_MODE = "true"
npx playwright test tests/seed.spec.ts --project=chromium --list
Remove-Item Env:PLAYWRIGHT_AGENT_MODE
```

**Linux/macOS**

```bash
PLAYWRIGHT_AGENT_MODE=true npx playwright test tests/seed.spec.ts --project=chromium --list
```

Do not enable agent mode in normal suite runs unless the seed is intentionally needed.

## 14. Framework Design Principles

- Prefer stable test IDs and user-facing roles over fragile XPath or implementation-specific selectors.
- Keep test data and credentials separate from interaction logic.
- Isolate unit and API tests from browser-only configuration.
- Keep shared setup in fixtures and reusable interactions in Page Objects.
- Assert observable behavior and include contextual assertion messages.
- Validate configuration and reject ambiguous or unsafe environment inputs.
- Use traces, screenshots, and videos for failed browser diagnostics.
- Preserve agent-human separation: agents assist exploration and repair; humans review and approve.
- Keep public demo use explicit and avoid committing secrets or private credentials.

## 15. Known Limitations

- The public SauceDemo application is an external dependency and may change or become unavailable.
- JSONPlaceholder simulates POST, PUT, and DELETE operations; write operations do not persist.
- Mobile browser projects are defined as comments and are not active.
- The CI runner does not deploy or start a local application; it relies on public service availability.
- CI quality gates are demonstrated, but mandatory branch protection is not configured or guaranteed.
- Intermittent WebKit checkout failures have been observed during local full regression runs. The root cause remains unconfirmed.
- Agent-generated tests and plans require human review and independent verification.
- Cross-browser validation is not guaranteed to eliminate timing or application instability issues.
- The existing CI workflow artifacts do not replace application logs or external monitoring for a deployed system.
