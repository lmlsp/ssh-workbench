"""End-user checks against synthetic, fully intercepted Workbench assets.

Use the same Chromium and Vite build as desktop_browser.py. No live application,
SSH session, shell input, data edits, or action submission is needed.
"""
import re
from contextlib import contextmanager
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from desktop_browser import CHROME, COMMAND, CONNECTION, FLOW, IDS, ORIGIN, SERVER, fake, screenshot


@contextmanager
def page(browser, width, height, *, empty=False, touch=False, scoped=False):
    tab = browser.new_page(
        viewport={'width': width, 'height': height}, locale='zh-CN',
        reduced_motion='reduce', has_touch=touch, service_workers='block',
    )
    tab.set_default_timeout(3500)
    state = fake(tab)
    if scoped:
        scoped_fixtures(tab, state)
    if empty:
        def empty_state(route):
            if not state['open']:
                return route.fallback()
            return route.fulfill(json=dict(commands=[], flows=[], servers=[], connections=[]))
        tab.route(ORIGIN+'/api/state', empty_state)
        tab.route(ORIGIN+'/api/terminals', lambda r: r.fulfill(json=[]))
    try:
        tab.goto(ORIGIN)
        tab.locator('#login').wait_for()
        assert tab.locator('#workspace').evaluate('e => e.hidden && e.inert')
        assert not tab.locator('#workbench-navigation').is_visible()
        tab.locator('.masthead-tools select').select_option('en-US')
        tab.get_by_role('heading', name='Sign in to Workbench').wait_for()
        tab.locator('#password').fill('fixture-only-not-a-secret')
        tab.get_by_role('button', name='Sign in', exact=True).click()
        tab.locator('#workspace').wait_for()
        if not empty:
            label = 'reader1 · /example1' if scoped else 'fixture · /sample'
            tab.locator('.term-context').get_by_text(label).first.wait_for()
        yield tab
    finally:
        tab.unroute_all(behavior='ignoreErrors')
        tab.close()
        assert not state['errors'], state['errors']
        assert not any(x in ('run', 'terminal') or x.endswith(('/input', '/control'))
                       for x in state['nav']), state['nav']


def reachable(tab, selector):
    """Do not let Playwright scroll a visible-but-obscured target into view."""
    tab.wait_for_function("""selector => {
        const node = document.querySelector(selector);
        if (!node) return false;
        const r = node.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && node.contains(
            document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
    }""", arg=selector)


def empty_to_entry(browser):
    with page(browser, 320, 480, empty=True, touch=True) as t:
        l = t.locator
        reachable(t, '#add-server')
        assert l('#servers-empty').is_visible()
        l('[data-view="terminal"]').tap()
        l('#no-terminal-windows').wait_for()
        screenshot(t, 'empty-workbench')
        detach = l('[data-window="terminal"] .wb-window-title [data-en="Move selected terminal to new window"]')
        assert not detach.is_visible() or not detach.is_enabled()
        t.get_by_role('button', name='Sign out', exact=True).tap()
        l('#username:focus').wait_for()
        assert not l('#workbench-navigation').is_visible()
        assert not l('#workspace').is_visible()
        assert not l('#wb-window-picker').is_visible()
        assert not l('dialog[open], [role=dialog]:visible').count()
        t.reload()
        t.get_by_role('heading', name='Sign in to Workbench').wait_for()
        l('.masthead-tools select').select_option('zh-CN')
        t.get_by_role('heading', name='登录工作台').wait_for()


def fullscreen_menus(browser):
    with page(browser, 1440, 900) as t:
        l = t.locator
        window = l('[data-window="terminal"]')
        window.get_by_role('button', name='Full screen window', exact=True).click()
        t.wait_for_function("""() => document.fullscreenElement ||
            (!document.fullscreenEnabled && document.querySelector('#workspace').dataset.fullscreen)""")
        mode = 'native' if t.evaluate('Boolean(document.fullscreenElement)') else 'page'
        menus = l('.aura-terminal-toolbar [aria-haspopup=dialog]')
        menus.first.click()
        reachable(t, '.split-peer-actions button')
        t.wait_for_function("""() => {
            const el = document.querySelector('.split-peer-menu');
            return el && Number(getComputedStyle(el).opacity) === 1;
        }""")
        screenshot(t, 'fullscreen-split')
        menus.first.click()
        menus.last.click()
        reachable(t, '.split-layout-menu button')
        menus.last.click()
        l('#terminal-tabs .terminal-tab-label').first.press('F2')
        reachable(t, '#terminal-name')
        l('#terminal-name:focus').wait_for()
        t.keyboard.press('Escape')
        l('#terminal-name').wait_for(state='hidden')
        window.get_by_role('button', name='Exit full screen', exact=True).click()
        l('#workspace:not([data-fullscreen])').wait_for()
        print('Fullscreen menu layer:', mode)


def run_history(browser):
    with page(browser, 390, 844) as t:
        l = t.locator
        rows = [dict(id='sample-'+str(i), name='Sample result '+str(i),
                     status='failed', kind='flow', target=CONNECTION, user='fixture',
                     startedAt=1700000000000, steps=[], events=[]) for i in range(20)]
        def history(route):
            if 'q=retry' in urlsplit(route.request.url).query:
                return route.fulfill(status=503, json={'error': 'Synthetic retry message'})
            return route.fulfill(json={'runs': rows, 'before': None})
        t.route(ORIGIN+'/api/run-log*', history)
        l('[data-view="run-log"]').click()
        l('.run-log-row').first.click()
        reachable(t, '.run-detail-close')
        assert 'Sample result 0' in l('#run-log-detail').inner_text()
        screenshot(t, 'history-detail')
        l('.run-detail-close').click()
        l('.run-log-row:focus').wait_for()
        assert l('.run-log-row').first.evaluate('e => e === document.activeElement')
        reachable(t, '.run-log-row')
        t.set_viewport_size({'width': 1440, 'height': 900})
        l('#run-log-search').fill('retry')
        t.get_by_text('Synthetic retry message', exact=True).first.wait_for()
        reachable(t, '#run-log-notice')
        screenshot(t, 'history-error')
        l('#reset-run-log').click()
        l('#run-log-notice').wait_for(state='hidden')
        l('.run-log-row').first.wait_for()


def scoped_fixtures(tab, state):
    """Separate synthetic users/hosts catch mismatches hidden by one shared alias."""
    accounts = [dict(CONNECTION, id=f'account-{i}', name=f'Node {i}',
                     host=f'node{i}.invalid', user=f'reader{i}', server=f'node-{i}')
                for i in (1, 2)]
    servers = [dict(SERVER, id=a['server'], name=a['name'], host=a['host'],
                    connections=[a['id']]) for a in accounts]
    terminals = [dict(id=IDS[i], connection=a['id'], connectionName=a['name'], closed=False)
                 for i, a in enumerate(accounts)]

    def model(r):
        if not state['open']:
            return r.fallback()
        commands = [dict(COMMAND, id=f'item-{i}', connection=a['id'], name=f'Item {i}',
                         user=a['user']) for i, a in enumerate(accounts, 1)]
        flows = [dict(FLOW, id=f'flow-{i}', connection=a['id'], name=f'Scenario {i}',
                      steps=[f'item-{i}']) for i, a in enumerate(accounts, 1)]
        r.fulfill(json=dict(connections=accounts, servers=servers, commands=commands, flows=flows))

    def events(r):
        packets = []
        for row in r.request.post_data_json['terminals']:
            i = IDS.index(row['id'])
            account = accounts[i]
            packets.append(dict(id=row['id'], revision=1, ready=True, closed=False,
                                endpoint=account, text='', history=[],
                                context=dict(user=account['user'], directory=f'/example{i+1}')))
        tab.wait_for_timeout(100)
        r.fulfill(json=dict(packets=packets, missing=[]))

    def files(r):
        body = r.request.post_data_json
        assert body['mode'] == 'list'
        i = IDS.index(body['terminal'])
        assert (body['connection'], body['user']) == (accounts[i]['id'], accounts[i]['user'])
        directory = f'/example{i+1}'
        r.fulfill(json=dict(directory=directory, home=directory,
                            entries=[dict(name=f'file{i+1}.log', kind='file', size=95)]))

    tab.route(ORIGIN+'/api/state', model)
    tab.route(ORIGIN+'/api/terminals', lambda r: r.fulfill(json=terminals))
    tab.route(ORIGIN+'/api/terminal-events', events)
    tab.route(ORIGIN+'/api/files', files)


def visible_session_scope(browser):
    with page(browser, 1440, 900, scoped=True) as t:
        l = t.locator
        primary = l('[data-window="terminal"]')
        l('#aura-connections').get_by_role('tab', name='Files').click()
        l('#aura-connections').get_by_text('file1.log', exact=True).wait_for()
        l('#expand-operations').click()
        primary.get_by_role('button', name='Move selected terminal to new window').click()
        l('[data-window="terminal-2"]').get_by_role('button', name='Minimize window').click()
        primary.locator('.term-context').get_by_text('reader2 · /example2').first.wait_for()
        l('#aura-connections').get_by_text('file2.log', exact=True).wait_for()
        assert 'reader2' in l('.aura-status').inner_text()
        if not l('#terminal-sidebar').is_visible():
            l('#expand-operations').click()
        assert 'reader2' in l('#sidebar-target').inner_text()
        assert 'Node 2' in l('#sidebar-title').inner_text()
        l('#sidebar-items [data-catalog-entry="flow-2"]').wait_for()
        assert not l('#sidebar-items [data-catalog-entry="flow-1"]').count()
        screenshot(t, 'restored-scope')
        l('[data-view="terminal"]').click()
        l('.wb-picker-row').last.locator('button').first.click()
        other = l('[data-window="terminal-2"]')
        other.locator('.xterm-helper-textarea:focus').wait_for(state='attached')
        other.get_by_text('reader1 · /example1').first.wait_for()
        if not l('#aura-connections').is_visible():
            l('#expand-connections').click()
        l('#aura-connections').get_by_text('file1.log', exact=True).wait_for()
        assert 'reader1' in l('.aura-status').inner_text()
        assert not l('#sidebar-items [data-run-launch]:enabled').count()
        screenshot(t, 'secondary-scope')
        l('[data-view="terminal"]').click()
        l('.wb-picker-row').first.locator('button').first.click()
        primary.locator('.xterm-helper-textarea:focus').wait_for(state='attached')
        primary.locator('.term-context').get_by_text('reader2 · /example2').first.wait_for()
        if not l('#aura-connections').is_visible():
            l('#expand-connections').click()
        l('#aura-connections').get_by_text('file2.log', exact=True).wait_for()
        assert 'reader2' in l('.aura-status').inner_text()


def picker_keys(browser):
    with page(browser, 1440, 900) as t:
        l = t.locator
        primary = l('[data-window="terminal"]')
        primary.get_by_role('button', name='Move selected terminal to new window').click()
        other = l('[data-window="terminal-2"]')
        other.wait_for()
        other.get_by_role('button', name='Minimize window').click()
        dock = l('[data-view="terminal"]')
        dock.press('Enter')
        picker = l('#wb-window-picker')
        picker.wait_for()
        rows = picker.locator('.wb-picker-row')
        assert rows.count() == 2
        expect(rows.last.locator('button').first).to_have_accessible_name(re.compile(r'\b2\b'))
        t.keyboard.press('Escape')
        assert dock.evaluate('e => e === document.activeElement')
        dock.press('Enter')
        rows.last.locator('button').first.press('Enter')
        other.locator('.xterm-helper-textarea:focus').wait_for(state='attached')
        assert not picker.is_visible()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=CHROME, args=['--disable-gpu'])
        try:
            for test in (empty_to_entry, fullscreen_menus, run_history, visible_session_scope, picker_keys):
                test(browser)
                print(test.__name__, 'PASS')
        finally:
            browser.close()
