"""Browser release gates using .invalid responses only (see desktop_browser.py).

Run after the UI build. WORKBENCH_TEST_CHROMIUM can select an installed Chromium.
Use --require-webkit when Playwright WebKit is part of the platform gate. Neither
engine's touch emulation constitutes a physical-device or Safari pass.
"""
import argparse
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from desktop_browser import CHROME, ORIGIN, fake, screenshot


@contextmanager
def page(browser, size, *, touch):
    tab = browser.new_page(
        viewport=dict(width=size[0], height=size[1]), locale="zh-CN",
        service_workers="block", reduced_motion="reduce",
        is_mobile=touch, has_touch=touch, device_scale_factor=2 if touch else 1,
    )
    tab.set_default_timeout(6000)
    state = fake(tab)
    try:
        tab.goto(ORIGIN)
        tab.locator("#login").wait_for()
        signed_out(tab)
        tab.locator(".masthead-tools select").select_option("en-US")
        tab.get_by_role("heading", name="Sign in to Workbench").wait_for()
        yield tab
        assert not state["errors"], state["errors"]
        assert "login" in state["nav"] and "logout" in state["nav"]
        assert not any(p in ("run", "terminal") or p.endswith(("/input", "/control"))
                       for p in state["nav"]), set(state["nav"])
    finally:
        tab.unroute_all(behavior="ignoreErrors")
        tab.close()


def signed_out(t):
    expect(t.locator("#workspace")).to_be_hidden()
    expect(t.locator("#workbench-navigation")).to_be_hidden()
    assert t.locator("#workspace").evaluate("el => el.inert && el.hidden")
    expect(t.locator("#password")).to_have_value("")


def point(target):
    """Geometry alone misses an overlaid toolbar which intercepts taps."""
    expect(target).to_be_visible()
    result = target.evaluate("""e => {
        const r=e.getBoundingClientRect();
        const hit=document.elementFromPoint(r.x+r.width/2, r.y+r.height/2);
        return e.contains(hit) ? null : [e.id||e.className, hit?.id||hit?.className,
                                        innerWidth, innerHeight, r.x, r.y, r.width, r.height];
    }""")
    assert result is None, result


def keyboard(browser):
    with page(browser, (1140, 710), touch=False) as t:
        l = t.locator
        l("#username").focus()
        t.keyboard.press("Tab")
        expect(l("#password")).to_be_focused()
        l("#password").fill("fixture-only")
        t.keyboard.press("Enter")
        l(".terminal-card:visible").first.wait_for()
        l("#expand-operations").press("Enter")
        expect(l("#collapse-operations")).to_be_focused()
        tabs = l("#aura-operation-tabs [role=tab]")
        tabs.first.focus()
        t.keyboard.press("End")
        expect(tabs.last).to_be_focused()
        t.keyboard.press("Enter")
        expect(tabs.last).to_have_attribute("aria-selected", "true")
        l(".wb-history-row summary").first.press("Enter")
        expect(l(".wb-history-text").first).to_be_visible()
        l("#collapse-operations").press("Enter")
        expect(l("#expand-operations")).to_be_focused()
        l('[data-view="run-log"]').press("Enter")
        row = l(".run-log-row").first
        row.press("Enter")
        expect(l("#run-detail-title")).to_be_focused()
        l(".run-detail-close").press("Enter")
        expect(row).to_be_focused()
        t.get_by_role("button", name="Sign out").press("Enter")
        l("#login").wait_for()
        signed_out(t)
        expect(l("#username")).to_be_focused()
        for key in ("Tab", "Tab", "Tab", "Tab", "Tab", "Shift+Tab"):
            t.keyboard.press(key)
            assert t.evaluate("""() => !document.activeElement.closest(
                '#workspace, #workbench-navigation, [hidden], [inert]')""")
        print("PASS keyboard: sign-in, tab activation, history, log focus return, sign-out", flush=True)


def orientation(browser):
    with page(browser, (375, 667), touch=True) as t:
        l = t.locator
        l("#password").fill("fixture-only")
        t.get_by_role("button", name="Sign in", exact=True).tap()
        l(".terminal-card:visible").first.wait_for()
        l(".term-context").get_by_text("fixture · /sample").first.wait_for()
        l("#expand-operations").tap()
        tabs = l("#aura-operation-tabs [role=tab]")
        tabs.first.tap()
        l("#sidebar-search").fill("Review")
        sizes = [(375, 667), (667, 375), (568, 320), (375, 445), (375, 375), (375, 667)]
        for w, h in sizes:
            t.set_viewport_size(dict(width=w, height=h))
            t.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            expect(l("#sidebar-search")).to_have_value("Review")
            for control in [tabs.first, tabs.nth(1), tabs.last, l("#sidebar-search"),
                            l("#sidebar-items [data-catalog-entry]").first,
                            l("#collapse-operations")]:
                point(control)
            tabs.nth(1).tap()
            expect(tabs.nth(1)).to_have_attribute("aria-selected", "true")
            tabs.first.tap()
            expect(l("#sidebar-search")).to_have_value("Review")
            screenshot(t, "touch-shortcuts")
            print(f"PASS {w}x{h} touch emulation: shortcuts reachable, search retained",
                  flush=True)
        l("#collapse-operations").tap()
        l('[data-view="run-log"]').tap()
        l(".run-log-row").first.tap()
        point(l(".run-detail-close"))
        l(".run-detail-close").tap()
        t.get_by_role("button", name="Sign out").tap()
        l("#login").wait_for()
        signed_out(t)
        print("PASS touch: log open/close and sign-out", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--require-webkit", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        for engine in (pw.chromium, pw.webkit):
            if engine.name == "webkit" and not Path(engine.executable_path).is_file():
                if args.require_webkit:
                    raise SystemExit("Required Playwright WebKit unavailable")
                print("SKIP WebKit: not installed. Safari and devices unverified.", flush=True)
                continue
            options = dict(executable_path=CHROME, args=["--disable-gpu"]) if engine.name == "chromium" else {}
            browser = engine.launch(**options)
            try:
                print(engine.name, browser.version, flush=True)
                keyboard(browser)
                orientation(browser)
            finally:
                browser.close()
