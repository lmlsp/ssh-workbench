from shots import *
entry=Path('SSH-Workbench-Cove-Studio-1.14.html').resolve().as_uri()
def box(p,s):return p.locator(s).bounding_box()
def assert_welcome(t):
 l=t.locator
 assert l('#login').is_visible() and not l('#workspace').is_visible()
 for selector in ('#workbench-navigation','#desk-menu','#aura-tools','#desk-popup','#terminal-window-picker'):
  assert not l(selector).is_visible(),selector
 assert not l('dialog[open],.p-dialog:visible,.p-popover:visible').count()
 assert not l('#login input').count()
 assert l('#workspace').evaluate('e=>e.hidden&&e.inert')
 assert l('#workbench-navigation').evaluate('e=>e.hidden&&e.inert')
 assert t.evaluate("document.documentElement.scrollWidth===innerWidth")
 button=l('#demo-enter')
 assert button.is_visible()
 t.keyboard.press('Control+k');assert not l('.p-dialog:visible,.p-popover:visible').count()
 for _ in range(5):
  t.keyboard.press('Tab')
  assert t.evaluate("document.activeElement===document.body || Boolean(document.activeElement.closest('#login,#topbar-language,.wb-language-slot'))")
def assert_app(t):
 l=t.locator
 l('[data-frame=terminal]').wait_for()
 assert not l('#login').is_visible() and l('#workbench-navigation').is_visible()
 assert l('[data-view=terminal]').count()==1
 assert l('#workspace').evaluate('e=>!e.hidden&&!e.inert')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(Path(exe).resolve()),args=['--disable-gpu'])
 for w,h,en,touch,file in [(1363,936,False,False,False),(390,844,True,True,True),(320,480,False,False,False)]:
  t=b.new_page(viewport={'width':w,'height':h},locale='en-US' if en else 'zh-CN',has_touch=touch,is_mobile=touch,offline=file,reduced_motion='reduce')
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' else None)
  if file:t.on('request',lambda r:errors.append(r.url) if r.url!=entry else None)
  else:t.route('**/*',route)
  t.set_default_timeout(3200);t.goto(entry if file else 'https://workbench.invalid/');t.wait_for_timeout(330);l=t.locator
  en and l('.masthead-tools .wb-language select').select_option('en-US')
  assert l('#demo-enter').inner_text()==('Enter demo' if en else '进入演示')
  assert_welcome(t);capture(t,'114-entry')
  btn=l('#demo-enter')
  btn.tap() if touch else btn.press('Enter')
  assert_app(t)
  if not touch:t.wait_for_function("!!document.activeElement.closest('.terminal-card')")
  l('[data-frame=terminal] [data-desk-action=new-window]').click()
  l('#workbench-navigation [data-view=terminal]').click()
  l('#terminal-window-picker').wait_for()
  exitbtn=t.get_by_role('button',name='Exit demo' if en else '退出演示',exact=True)
  exitbtn.click()
  assert l('#demo-enter').evaluate('e=>e===document.activeElement')
  assert_welcome(t)
  btn.click();assert_app(t)
  l('[data-view=library]').click();l('#library-server').select_option('logs')
  l('#flow-list .read-entry').first.click();l('#parameters').wait_for()
  # Exercise the same exposed UI exit handler while the modal holds focus;
  # HTML top-layer modality deliberately prevents normal outside clicks.
  exitbtn.evaluate('e=>e.click()')
  assert_welcome(t);assert not l('#parameters').is_visible()
  btn.click();assert_app(t)
  t.reload();assert_welcome(t)
  print(w,'entry/shortcuts/tab order/re-entry/menu/modal/reload PASS',flush=True)
  t.close()
 b.close()
assert not errors,errors
