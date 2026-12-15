"""Normal UI paths against an in-browser fake API. No server, credentials or SSH."""
import base64
import json
import mimetypes
import os
import re
import time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

UI=Path(__file__).resolve().parents[1]/'ui'
CHROME=os.getenv('WORKBENCH_TEST_CHROMIUM') or None
ORIGIN='https://workbench-release.invalid'
OUT=os.getenv('WORKBENCH_TEST_ARTIFACTS')
def screenshot(page, name):
 if not OUT:return
 path=Path(OUT);path.mkdir(parents=True,exist_ok=True)
 page.screenshot(path=path/f'{page.viewport_size["width"]}-{name}.png')
IDS=[f'fixture-terminal-{i:06}' for i in range(1,5)]
CONNECTION={'id':'test-login','name':'Synthetic host','user':'fixture','host':'example.invalid','port':22,'kind':'ssh','server':'test-server'}
SERVER={'id':'test-server','name':'Synthetic host','host':'example.invalid','port':22,'connections':['test-login']}
COMMAND={'id':'test-command','name':'Review readiness','connection':'test-login','user':'fixture','script':'[inert fixture]', 'directory':'/sample','params':{},'type':'ssh','revision':1}
FLOW={'id':'test-flow','name':'Review rollout','connection':'test-login','steps':['test-command'],'stepGroups':['Portal'],'stepWaits':[0],'revision':1}
ASSETS={'/':UI/'ssh.html','/favicon.png':UI/'favicon.png','/vendor/workspace.js':UI/'dist/workspace.js','/vendor/workspace.css':UI/'dist/workspace.css',
        '/vendor/xterm.js':UI/'node_modules/@xterm/xterm/lib/xterm.js','/vendor/xterm.css':UI/'node_modules/@xterm/xterm/css/xterm.css',
        '/vendor/fit.js':UI/'node_modules/@xterm/addon-fit/lib/addon-fit.js',
        **{f'/{name}':UI/name for name in ('style.css','ssh.css','ssh.js','terminal-ui.js','terminal-layout.js')}}
def fake(t, responses=None):
 state={'open':False,'nav':[],'errors':[]}
 def route(r):
  u=urlsplit(r.request.url);p=u.path
  if f'{u.scheme}://{u.netloc}'!=ORIGIN:
   state['errors'].append('unexpected origin')
   return r.abort()
  if p in ASSETS:
   asset=ASSETS[p];return r.fulfill(body=asset.read_bytes(),content_type=mimetypes.guess_type(asset.name)[0])
  if p=='/favicon.ico':return r.fulfill(status=204,body='')
  endpoint=p.removeprefix('/api/')
  state['nav'].append(endpoint)
  if endpoint=='login':state['open']=True;return r.fulfill(json={})
  if endpoint=='logout':state['open']=False;return r.fulfill(json={})
  if not state['open']:return r.fulfill(status=401,json={'error':'Fixture signed out'})
  for key,value in (responses or {}).items():
   if endpoint==key or endpoint.startswith(key+'?'):return r.fulfill(json=value)
  if endpoint=='state':return r.fulfill(json={'connections':[CONNECTION],'servers':[SERVER],'commands':[COMMAND],'flows':[FLOW]})
  if endpoint=='terminals':return r.fulfill(json=[{'id':x,'connection':'test-login','connectionName':'Fixture '+str(i),'closed':False} for i,x in enumerate(IDS,1)])
  if endpoint=='terminal-events':
   data=r.request.post_data_json
   # Throttle the fixture's otherwise immediate long-poll response without
   # re-entering Playwright's event loop from within a route callback.
   time.sleep(0.05)
   packets=[{'id':row['id'],'revision':1,'ready':True,'closed':False,'endpoint':CONNECTION,
       'context':{'user':'fixture','directory':'/sample'},'history':[{'id':'sample','script':'synthetic history line'}],
       'text':base64.b64encode(b'Synthetic output only\r\n').decode() if row['after']<1 else ''} for row in data['terminals']]
   try:return r.fulfill(json={'packets':packets,'missing':[]})
   except Exception:return
  if endpoint.startswith('terminal/') and endpoint.endswith('/size'):return r.fulfill(json={})
  if endpoint=='files':
   assert r.request.post_data_json['mode']=='list'
   return r.fulfill(json={'directory':'/sample','home':'/sample','entries':[{'name':'portal.log','kind':'file','size':95}]})
  if endpoint=='monitor':return r.fulfill(json={'servers':[dict(CONNECTION,status='online',cpuPercent=12)],'refreshing':False})
  if endpoint=='run-log':
   return r.fulfill(json={'runs':[{'id':'demo-log','name':'Synthetic review result','status':'failed','kind':'flow',
       'target':CONNECTION,'user':'fixture','startedAt':1700000000000,'steps':[],'events':[]}],'before':None})
  state['errors'].append('Unexpected fixture endpoint: '+endpoint);return r.fulfill(status=400,json={'error':'Fixture-only endpoint rejected'})
 t.route('**/*',route)
 t.on('pageerror',lambda error:state['errors'].append(str(error)))
 return state
def run(t,w):
 l=t.locator
 t.goto(ORIGIN)
 l('#login').wait_for();assert not l('#workbench-navigation').is_visible()
 icon=t.evaluate('''async()=>{const link=document.querySelector('link[rel="icon"]');
   const image=new Image();image.src=link.href;await image.decode();
   return [new URL(link.href).pathname,image.naturalWidth,image.naturalHeight];
 }''')
 assert icon==['/favicon.png',32,32],icon
 lang=l('.masthead-tools select')
 lang.select_option('en-US');t.get_by_role('heading',name='Sign in to Workbench').wait_for();screenshot(t,'sign-in')
 assert l('#workspace').evaluate('e=>e.hidden&&e.inert')
 l('#password').fill('fixture-only-not-a-secret');t.get_by_role('button',name='Sign in',exact=True).click()
 l('.terminal-card:visible').first.wait_for();l('.term-context').get_by_text('fixture · /sample').first.wait_for()
 assert l('#workbench-navigation').is_visible()
 l('#expand-operations').click();l('#terminal-sidebar').wait_for()
 g=lambda: l('#terminal-sidebar').bounding_box()
 box=g()
 for n in ['Commands','Workflows','Terminal history']:
  l('#aura-operation-tabs').get_by_role('tab',name=n,exact=True).click()
  assert g()==box,(n,g(),box)
 l('.wb-history-row summary').first.click();assert l('.wb-history-text').is_visible();screenshot(t,'quick-history')
 l('#collapse-operations').click()
 assert not l('#terminal-sidebar').is_visible()
 l('[data-view="servers"]').click();l('#view-servers').get_by_text('Synthetic host').first.wait_for()
 l('[data-view="terminal"]').click()
 if w>=1000:
  l('[data-window="terminal"]').get_by_role('button',name='Move selected terminal to new window').click()
  ext=l('[data-window="terminal-2"]');ext.wait_for()
  l('[data-view="terminal"]').click();l('#wb-window-picker').wait_for()
  l('#wb-window-picker').get_by_text('Terminal',exact=True).click()
  l(f'#terminal-tabs .terminal-tab-label').first.click()
  ext.get_by_role('button',name='Move selected session to this window').click()
  ext.get_by_role('button',name='Toggle window split').click()
  assert ext.locator('.terminal-card:visible').count()==2;screenshot(t,'multi-window')
  moving=l('#terminal-tabs .terminal-tab-label').first
  moving.drag_to(ext.locator('.wb-window-title'),target_position={'x':12,'y':13})
  assert ext.locator('.terminal-tab').count()==3
  moved=ext.locator('.terminal-tab-label').last
  moved.drag_to(l('[data-window="terminal"] .wb-window-title'),target_position={'x':12,'y':13})
  assert ext.locator('.terminal-tab').count()==2
  ext.get_by_role('button',name='Minimize window').click()
  l('[data-view="terminal"]').click()
  l('#wb-window-picker').get_by_role('button',name=re.compile(r'^Terminal window 2')).click()
  assert ext.is_visible()
  ext.get_by_role('button',name='Full screen window').click()
  t.wait_for_timeout(150)
  assert l('#workspace').get_attribute('data-fullscreen') in ('native','page')
  ext.get_by_role('button',name='Exit full screen').click()
  l('#workspace:not([data-fullscreen])').wait_for()
  ext.get_by_role('button',name='Return this window’s sessions').click()
  assert not ext.count()
 t.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
 if not l('#aura-connections').is_visible():l('#expand-connections').click()
 l('#aura-connections').get_by_role('tab',name='Files').click()
 l('#aura-connections').get_by_text('portal.log',exact=True).wait_for()
 l('#aura-connections').get_by_role('tab',name='Monitor').click()
 l('#aura-connections').get_by_text('12%',exact=True).wait_for()
 l('[data-view="run-log"]').click();l('.run-log-row').get_by_text('Synthetic review result').click()
 l('[data-view="library"]').click();l('#library-server').select_option('test-server')
 l('#flow-list [data-catalog-entry="test-flow"] [data-run-launch]').click()
 l('#parameters').wait_for()
 l('#run-group-options input[value="Portal"]').check()
 l('#parameters select').select_option('zh-CN')
 assert l('#run-group-options input[value="Portal"]').is_checked()
 l('#cancel-run').click()
 t.wait_for_function("document.activeElement.closest('[data-catalog-entry]')?.dataset.catalogEntry==='test-flow'")
 t.get_by_role('button',name='退出登录',exact=True).click()
 l('#login').wait_for()
 assert not l('#workbench-navigation').is_visible() and not l('#wb-window-picker').is_visible()
 assert not l('#workspace').is_visible()
 print(w,'formal build, fixture-only views/checks PASS',flush=True)
if __name__=='__main__':
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--disable-gpu'])
  for w,h in ((1440,900),(390,844)):
   t=b.new_page(viewport={'width':w,'height':h},locale='zh-CN',reduced_motion='reduce')
   t.set_default_timeout(4500)
   state=fake(t);run(t,w)
   assert not state['errors'],state['errors']
   assert not set(state['nav']).intersection(('run','terminal'))
   assert not any(x.endswith('/input') or x.endswith('/control') for x in state['nav'])
   t.unroute_all(behavior="wait");t.close()
  b.close()
