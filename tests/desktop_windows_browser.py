"""Window and focus regressions against the isolated desktop_browser fixture.

Run after the normal UI build. No live account, backend or terminal input.
"""
import json
from desktop_browser import ASSETS, CHROME, ORIGIN, IDS, fake, sync_playwright

MAIN = '[data-window="terminal"]'
EXTRA = '[data-window="terminal-2"]'
DOCK = '[data-view="terminal"]'
PICKER = '#wb-window-picker'
KEY = 'ssh-workbench.desktop-layout.v1'


def button(t, owner, name):
    return t.locator(owner).get_by_role('button', name=name, exact=True)


def target(t, ordinal, owner, focused=False):
    sid = IDS[ordinal - 1]
    t.wait_for_function('''([id, owner, focus]) => {
       const card = document.querySelector(owner + " .terminal-card.focused");
       return card?.dataset.session === id && window.workbenchControls.desktopSession() === id
         && window.workbenchDesktop.contextVisible(id)
         && (!focus || card.contains(document.activeElement));
    }''', arg=[sid, owner, focused])


def login(t):
    t.goto(ORIGIN)
    t.wait_for_function("document.activeElement.id === 'username'")
    t.locator('.masthead-tools select').select_option('en-US')
    t.locator('#password').fill('fixture-only-not-a-secret')
    t.locator('#login button[type=submit]').click()
    target(t, 1, MAIN)
    t.wait_for_function("document.activeElement.closest('[data-window]')")


def detach(t):
    button(t, MAIN, 'Move selected terminal to new window').click()


def minimize(t, owner):
    button(t, owner, 'Minimize window').click()
    t.locator(owner).wait_for(state='hidden')


def pick(t, owner):
    t.locator(DOCK).click()
    t.locator(PICKER + ' .wb-picker-row').nth(owner - 1).locator('button').first.click()
    assert not t.locator(PICKER).is_visible()


def toggle_full(t, owner, native):
    button(t, owner, 'Full screen window').click()
    mode = 'native' if native else 'page'
    t.locator(f'#workspace[data-fullscreen="{mode}"]').wait_for()
    assert t.evaluate('!!document.fullscreenElement') == native
    assert t.locator('.topbar').evaluate('e => e.inert')


def back_on_desktop(t):
    t.wait_for_function("!document.fullscreenElement && !document.querySelector('#workspace').dataset.fullscreen")
    assert t.locator(DOCK).is_visible()
    assert not t.locator('.topbar').evaluate('e => e.inert')
    assert t.locator(DOCK).evaluate('''e=>{
        const r=e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }''')


def grouped(t, narrow):
    login(t)
    detach(t)
    target(t, 1, EXTRA, True)
    minimize(t, EXTRA)
    target(t, 2, MAIN)
    if t.locator('#expand-operations').is_visible():
        t.locator('#expand-operations').click()
    t.wait_for_function("document.querySelector('#sidebar-target').textContent.includes('2')")
    if t.locator('#collapse-operations').is_visible():
        t.locator('#collapse-operations').click()
    detach(t)
    third = '[data-window="terminal-3"]'
    target(t, 2, third, True)
    t.locator(DOCK).click()
    labels = t.locator(PICKER + ' button').evaluate_all('nodes=>nodes.map(n=>n.ariaLabel)')
    assert len(labels) == len(set(labels)) == 5, labels
    # Picker initially focuses the active window. Home reaches the first
    # preview; reverse Tab from this boundary dismisses the popup.
    t.keyboard.press('Home')
    t.keyboard.press('Shift+Tab')
    t.locator(PICKER).wait_for(state='hidden')
    t.locator(DOCK).click()
    t.locator(PICKER).wait_for()
    t.locator(DOCK).click()
    t.locator(PICKER).wait_for(state='hidden')
    t.reload()
    target(t, 2, third)
    assert not t.locator(EXTRA).is_visible()
    record = t.evaluate('key=>sessionStorage.getItem(key)', KEY)
    layout = json.loads(record)
    assert [r.get('ids') for r in layout['windows']] == [None, [IDS[0]], [IDS[1]]]
    assert not any(x in record for x in ('Synthetic', 'fixture-only', 'example.invalid', '/sample'))
    pick(t, 2)
    target(t, 1, EXTRA, True)
    pick(t, 3)
    target(t, 2, third, True)
    button(t, third, 'Return this window’s sessions').click()
    target(t, 2, MAIN, True)
    pick(t, 2)
    button(t, EXTRA, 'Close window').click()
    target(t, 1, MAIN, True)
    assert t.locator('#terminal-tabs .terminal-tab').count() == 4
    detach(t)
    t.get_by_role('button', name='Sign out', exact=True).click()
    t.wait_for_function("document.activeElement.id === 'username'")
    assert t.evaluate('key=>sessionStorage.getItem(key)', KEY) is None
    assert not t.locator('[data-window^="terminal-"]').count()
    assert not t.locator(DOCK).is_visible()
    print('PASS', 'compact' if narrow else 'desktop', 'session fallback, picker, refresh, merge, sign out', flush=True)


def fullscreen(t, native):
    if not native:
        t.add_init_script("Element.prototype.requestFullscreen=() => Promise.reject(new Error('Fixture: page-only display'))")
    login(t)
    detach(t)
    toggle_full(t, EXTRA, native)
    minimize(t, EXTRA)
    back_on_desktop(t)
    target(t, 2, MAIN)
    pick(t, 2)
    target(t, 1, EXTRA, True)
    toggle_full(t, EXTRA, native)
    button(t, EXTRA, 'Return this window’s sessions').click()
    back_on_desktop(t)
    target(t, 1, MAIN)
    toggle_full(t, MAIN, native)
    detach(t)
    back_on_desktop(t)
    third = '[data-window="terminal-3"]'
    target(t, 1, third)
    toggle_full(t, third, native)
    button(t, third, 'Close window').click()
    back_on_desktop(t)
    target(t, 1, MAIN)
    toggle_full(t, MAIN, native)
    minimize(t, MAIN)
    back_on_desktop(t)
    t.locator(DOCK).click()
    target(t, 1, MAIN)
    if not native:
        toggle_full(t, MAIN, False)
        t.keyboard.press('Escape')
        back_on_desktop(t)
    print('PASS', 'native' if native else 'page', 'fullscreen -> minimize, merge, detach, close, Dock', flush=True)


def geometry(t):
    login(t)
    detach(t)
    frame = t.locator(MAIN)
    before = frame.bounding_box()
    title=frame.locator('.wb-window-title > strong').bounding_box()
    start_x=title['x']+title['width']/2
    start_y=title['y']+title['height']/2
    t.mouse.move(start_x,start_y)
    t.mouse.down()
    t.mouse.move(start_x+560,start_y+45,steps=8)
    t.mouse.up()
    after = frame.bounding_box()
    assert abs(before['width'] - after['width']) <= 1 and after['x'] > before['x'] + 480, (before, after)
    t.set_viewport_size({'width': 1024, 'height': 720})
    t.wait_for_function('''()=> {
        const r=document.querySelector('[data-window="terminal"]').getBoundingClientRect();
        return r.right<=innerWidth && r.width>450 && r.bottom<=innerHeight-70;
    }''')
    shrunk = frame.bounding_box()
    t.set_viewport_size({'width': 1440, 'height': 900})
    t.reload()
    target(t, 2, MAIN)
    renewed = frame.bounding_box()
    assert abs(after['x'] - renewed['x']) <= 1 and abs(after['y'] - renewed['y']) <= 1, (after, renewed)
    assert t.locator(EXTRA).is_visible()
    print('PASS main drag -> resize -> reload widths:', *(round(x['width']) for x in [before, after, shrunk, renewed]), flush=True)


def reconciliation(t, responses, state):
    login(t)
    detach(t)
    pick(t, 1)
    button(t, EXTRA, 'Move selected session to this window').click()
    button(t, EXTRA, 'Toggle window split').click()
    t.locator(EXTRA + ' .terminal-card:visible').nth(1).wait_for()
    t.locator('#terminal-tabs .terminal-tab-label').last.click()
    target(t, 4, MAIN)
    pick(t, 2)
    # Delay only the local desktop asset until the normal session response
    # has been rendered, exercising both halves of restoration deterministically.
    held=[]
    t.route(ORIGIN+'/vendor/workspace.js',lambda route: held.append(route),times=1)
    t.reload(wait_until='commit')
    t.wait_for_function("window.workbenchControls?.desktopSession() && !document.querySelector('#workspace').hidden")
    assert held
    held[0].fulfill(body=ASSETS['/vendor/workspace.js'].read_bytes(),content_type='text/javascript')
    target(t, 2, EXTRA)
    assert t.locator(EXTRA + ' .terminal-card:visible').count() == 2
    assert t.locator(MAIN + ' .terminal-card:visible').get_attribute('data-session') == IDS[3]
    # Simulate the server reporting only one remaining, different session.
    responses['terminals'] = [{'id': IDS[3], 'connection':'test-login', 'connectionName':'Fixture 4', 'closed':False}]
    t.reload()
    target(t, 4, MAIN)
    assert not t.locator(EXTRA).count()
    detach(t)
    minimize(t, EXTRA)
    assert button(t, MAIN, 'Move selected terminal to new window').is_disabled()
    assert not t.evaluate('''()=>window.workbenchDesktop.contextAvailable(window.workbenchControls.desktopSession())''')
    assert not t.locator('#sidebar-target').is_visible()
    minimize(t, MAIN)
    t.reload()
    t.locator(DOCK).wait_for()
    assert not t.locator('.wb-app-window:visible').count()
    pick(t, 2)
    target(t, 4, EXTRA)
    # A settled unauthenticated response on reload clears the window layout.
    state['open'] = False
    t.reload()
    t.wait_for_function("document.activeElement.id === 'username'")
    assert t.evaluate('key=>sessionStorage.getItem(key)', KEY) is None
    print('PASS split restore, remembered main tab, missing sessions pruned, no hidden target, session expiry', flush=True)


def check(browser, task, width, *args):
    t=browser.new_page(viewport={'width':width,'height':900},locale='zh-CN',reduced_motion='reduce')
    t.set_default_timeout(4500)
    responses={}
    state=fake(t,responses)
    try:
        if task is reconciliation:
            task(t,responses,state)
        else:
            task(t,*args)
        assert not state['errors'],state['errors']
        assert not set(state['nav']).intersection(('run','terminal'))
        assert not any(x.endswith('/input') or x.endswith('/control') for x in state['nav'])
    finally:
        t.unroute_all(behavior='ignoreErrors')
        t.close()


def grouped_keyboard(t):
    login(t)
    detach(t)
    minimize(t, EXTRA)
    target(t, 2, MAIN)
    third='[data-window="terminal-3"]'
    detach(t)
    minimize(t, third)
    target(t, 3, MAIN)
    minimize(t, MAIN)
    assert not t.locator('#workbench-navigation [aria-current]').count()
    t.locator(DOCK).focus()
    t.keyboard.press('Enter')
    t.keyboard.press('End')
    t.wait_for_function('document.activeElement.closest(".wb-picker-row")?.dataset.windowChoice==="terminal-3"')
    t.keyboard.press('Enter')
    target(t, 2, third, True)
    t.locator(DOCK).click()
    t.wait_for_function('document.activeElement.closest(".wb-picker-row")?.dataset.windowChoice==="terminal-3"')
    t.keyboard.press('Tab')
    t.keyboard.press('Enter')
    t.locator(third).wait_for(state='detached')
    assert t.locator(PICKER).is_visible()
    assert t.evaluate("document.activeElement.matches('.wb-picker-select')")
    t.keyboard.press('Escape')
    assert t.locator(DOCK).evaluate('e=>e===document.activeElement')
    pick(t, 1)
    menu=button(t, MAIN, 'Window display options')
    if t.viewport_size['width']>500:menu.hover()
    menu.click()
    button(t, MAIN, 'Fill workspace').click()
    assert not t.evaluate('Boolean(document.fullscreenElement)') and t.locator(DOCK).is_visible()
    print('PASS all minimized, keyboard End, select, close, and explicit Fill',t.viewport_size['width'],flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=CHROME,args=['--disable-gpu'])
        check(browser,grouped,1440,False)
        check(browser,grouped,390,True)
        check(browser,fullscreen,1440,True)
        check(browser,fullscreen,1440,False)
        check(browser,geometry,1440)
        check(browser,reconciliation,1440)
        for width in (1363,390,320):check(browser,grouped_keyboard,width)
        browser.close()
