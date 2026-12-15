# Formal desktop candidate · not deployed

Based on upstream main cd20fb1. It mounts a window manager and CSS alongside the actual Vue source, SSH controller, and xterm components. No Cove fixture or generated bundle ships in the application. Not a production-readiness claim.

- The four existing views share an in-page Dock and movable tool windows. Before authentication the standard login form is available and the workbench and Dock are not. Auth, backend and SSH endpoints are unchanged.
- Move an existing terminal from the primary titlebar or drag its tab onto a destination title bar. Secondary windows can display selected or split sessions where space permits. Closing a secondary window returns its sessions; the original terminal close controls still govern disconnect. The green fullscreen control uses the browser API or explicit in-page focus. These are not operating-system windows.
- The shortcuts pane has a right rail in wide windows and a fixed bottom shell in smaller ones. It keeps local filter/scroll state per session and category. Existing SSH/command/flow inputs and decisions are not changed by the presentation.
- The login, Dock, window controls and common panel labels support both languages. User labels, server messages, and shell output stay unchanged. Complete translation of legacy editor and monitor labels remains separate. Canceling a run review returns focus to its originating entry, including after a language switch.

## Validate

Build with the existing lockfile using npm run build --prefix ui. Run python tests/desktop_browser.py with Playwright and Chromium; use WORKBENCH_TEST_CHROMIUM to select an existing Chromium binary. WORKBENCH_TEST_ARTIFACTS optionally writes screenshots. The test intercepts a reserved .invalid origin and all requests inside Chromium; there is no real backend, account, SSH, or run/input submission. Source retains existing file browsing/transfers, log details, and monitoring. It does not add a second file/runtime or workflow engine.

## Release gates

In a separately authorized disposable environment, verify end-to-end auth, logout/expiry/reconnect, proxy/TLS, concurrent long-lived terminal output, files and failure/cancel, log persistence, monitoring, least privilege, backup/restore and rollback. Validate accessibility, Safari, and physical touch/soft keyboards. Reproduce tests in CI and agree on rollback, support and deployment boundaries before merging or exposing the candidate.
