"""Release-candidate geometry, focus and colour checks; in-browser .invalid data only.

After building ui, run: python tests/desktop_layout_browser.py
Set WORKBENCH_TEST_CHROMIUM and WORKBENCH_TEST_ARTIFACTS as for desktop_browser.
"""
from desktop_browser import CHROME, ORIGIN, fake, screenshot, sync_playwright


def unobscured(node):
    """Visible is not enough: an overlapping drawer can still catch the click."""
    node.wait_for()
    result = node.evaluate("""e=>{
      const r=e.getBoundingClientRect();
      return {width:r.width,height:r.height,visible:
        r.x>=0 && r.y>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 &&
        [0.15,0.5,0.85].every(i =>
          e.contains(document.elementFromPoint(r.left+r.width*i,r.top+r.height/2)))};
    }""")
    assert result['visible'] and min(result['width'], result['height']) > 0, (node, result)


def contrast(node):
    """Check text on the rendered opaque surface beneath it, not just a palette token."""
    result = node.evaluate("""async e=>{
      await Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{})));
      const rgb=s=>s.match(/[0-9.]+/g).map(Number);
      const lum=([r,g,b])=>[r,g,b].map(n=>n/255)
        .map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4)
        .reduce((l,n,i)=>l+n*[.2126,.7152,.0722][i],0);
      const fg=rgb(getComputedStyle(e).color);
      let bg;
      for(let c=e;c;c=c.parentElement){
        bg=rgb(getComputedStyle(c).backgroundColor);
        if(bg[3]!==0)break;
      }
      if((bg[3]??1)!==1 || (fg[3]??1)!==1)throw Error('Unsupported translucent sample');
      const a=lum(fg)+.05,b=lum(bg)+.05;
      return {ratio:Math.max(a,b)/Math.min(a,b),fg,bg};
    }""")
    assert result['ratio'] >= 4.5, (node, result)


def synthetic_logs(page):
    rows = [dict(id=f'fixture-log-{i}', name=f'Synthetic review result {i}',
                 status='failed', kind='flow', target={'name':'Synthetic host',
                 'host':'example.invalid', 'port':22}, user='fixture',
                 startedAt=1700000000000+i, steps=[], events=[]) for i in range(36)]
    page.route(ORIGIN+'/api/run-log*', lambda route: route.fulfill(json={'runs':rows,'before':None}))
    page.route(ORIGIN+'/api/run-log*', lambda route: route.fulfill(
        status=503, json={'error':'Synthetic list unavailable'}), times=1)


def check_logs(page, compact):
    l = page.locator
    synthetic_logs(page)
    l('[data-view="run-log"]').click()
    alert = l('#run-log-notice')
    unobscured(alert)
    contrast(alert)
    l('#refresh-run-log').click()
    last = l('.run-log-row').last
    last.wait_for()
    assert not alert.is_visible()
    last.scroll_into_view_if_needed()
    unobscured(last)
    prior_scroll = l('#view-run-log').evaluate('e=>e.scrollTop')
    last.press('Enter')
    heading = l('#run-detail-title')
    unobscured(heading)
    assert '35' in heading.inner_text()
    assert heading.evaluate('e=>e===document.activeElement')
    if compact:
        assert not l('.run-log-main').is_visible()
    screenshot(page, 'layout-log-detail')
    page.keyboard.press('Escape')
    unobscured(last)
    assert last.evaluate('e=>e===document.activeElement')
    if compact:
        assert abs(l('#view-run-log').evaluate('e=>e.scrollTop') - prior_scroll) < 2
    screenshot(page, 'layout-log-return')


def check_shortcuts(page, narrow):
    l = page.locator
    opener = l('#expand-operations')
    left = l('#expand-connections')
    drawer = l('#terminal-sidebar')
    if narrow:
        left.wait_for()
        left.click()
        unobscured(l('#collapse-connections'))
        screenshot(page, 'layout-connections')
    unobscured(opener)
    opener.click()
    drawer.wait_for()
    if narrow:
        assert not l('#aura-connections').is_visible()
        assert l('.aura-terminals').evaluate('e=>e.inert')
    else:
        assert l('#aura-connections').is_visible()
        assert not l('.aura-terminals').evaluate('e=>e.inert')
    for selector in ('#sidebar-title','#sidebar-endpoint','#sidebar-target'):
        unobscured(l(selector))
        contrast(l(selector))
    assert 'fixture' in l('#sidebar-target').inner_text()
    tabs = l('#aura-operation-tabs [role=tab]')
    box = drawer.bounding_box()
    for i in (0, 1, 2):
        tab = tabs.nth(i)
        unobscured(tab)
        tab.click()
        page.wait_for_function("""n=>document.querySelectorAll('#aura-operation-tabs [role=tab]')[n]
             .getAttribute('aria-selected')==='true'""", arg=i)
        contrast(tab)
        assert drawer.bounding_box() == box
        if i < 2:
            search = l('#sidebar-search')
            unobscured(search)
            search.fill('NoSuchFixtureEntry')
            unobscured(l('#sidebar-empty'))
            search.fill('')
            row = l('#sidebar-items li').first
            unobscured(row)
            unobscured(row.locator('button').last)
            assert search.bounding_box()['y']+search.bounding_box()['height'] <= row.bounding_box()['y']
        else:
            assert not l('#sidebar-search').is_visible()
            summary = l('.wb-history-row summary').first
            unobscured(summary)
            summary.press('Enter')
            assert l('.wb-history-text').is_visible()
        screenshot(page, f'layout-quick-{i}')
    if narrow:
        unobscured(left)
        left.press('Enter')
        assert not drawer.is_visible()
        l('#collapse-connections').press('Enter')
        assert left.evaluate('e=>e===document.activeElement')
        opener.press('Enter')
    closer = l('#collapse-operations')
    closer.press('Enter')
    assert opener.evaluate("""e=>e===document.activeElement && e.matches(':focus-visible') &&
        getComputedStyle(e).outlineStyle!=='none'""")
    assert not drawer.is_visible()


def run(browser, width, height, theme):
    page = browser.new_page(viewport={'width':width,'height':height},
                            locale='en-US', reduced_motion='reduce')
    page.set_default_timeout(4000)
    state = fake(page)
    l = page.locator
    try:
        page.add_init_script("localStorage.setItem('ssh-workbench.appearance.v1',"
                             "JSON.stringify({workspace:'"+theme+"'}))")
        page.goto(ORIGIN)
        l('#login').wait_for()
        l('.masthead-tools select').select_option('en-US')
        l('#password').fill('fixture-only-not-a-secret')
        l('#login button[type=submit]').click()
        l('.term-context').get_by_text('fixture · /sample').first.wait_for()
        assert l('html').get_attribute('data-workspace-theme') == theme
        unobscured(l('.masthead-tools select'))
        unobscured(l('#aura-tools button').last)
        if width >= 1100:
            main = l('[data-window="terminal"]')
            main.get_by_role('button',name='Move selected terminal to new window').click()
            l('[data-window="terminal-2"]').wait_for()
            l('#expand-connections').wait_for()
            for item in (main,l('[data-window="terminal-2"]')):
                unobscured(item.locator('.terminal-card:visible .term-context').first)
        check_shortcuts(page, narrow=width<820 or width>=1100)
        check_logs(page, compact=width<820)
        assert not state['errors'], state['errors']
        assert not any(p in ('run','terminal') or p.endswith(('/input','/control')) for p in state['nav'])
        print(f'{width}x{height} {theme} fixture layout PASS',flush=True)
    except Exception:
        screenshot(page, 'layout-error')
        raise
    finally:
        page.unroute_all(behavior='ignoreErrors')
        page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=CHROME, args=['--disable-gpu'])
        for spec in ((320,568,'blue'),(390,844,'graphite'),(1024,768,'neutral'),
                     (1120,740,'blue'),(1440,900,'graphite')):
            run(browser, *spec)
        browser.close()
