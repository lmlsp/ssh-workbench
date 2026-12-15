"""Per-window presentation regression using only reserved fixture responses."""
from desktop_browser import *


def context_tests(t,width):
 l=t.locator;t.goto(ORIGIN);l('#login').wait_for();l('#password').fill('fixture-only');l('#login button').click()
 l('.terminal-card:visible').first.wait_for()
 if l('[data-view="terminal"]').get_attribute('aria-current')!='page':l('[data-view="terminal"]').click()
 l('#expand-operations').click()
 content=l('#sidebar-list-scroll');l('#aura-operation-tabs [role=tab]').first.click()
 l('#sidebar-search').fill('needle')
 content.hover();t.mouse.wheel(0,350)
 t.wait_for_function("document.querySelector('#sidebar-list-scroll').scrollTop>100")
 old=content.evaluate('e=>e.scrollTop')
 assert old>100,old
 tab=l('#terminal-tabs .terminal-tab-label')
 if width<820:l('#collapse-operations').click()
 tab.nth(1).click()
 if not l('#terminal-sidebar').is_visible():l('#expand-operations').click()
 assert l('#sidebar-search').input_value()==''
 assert content.evaluate('e=>e.scrollTop')==0
 l('#sidebar-search').fill('other')
 if width<820:l('#collapse-operations').click()
 tab.first.click()
 if not l('#terminal-sidebar').is_visible():l('#expand-operations').click()
 assert l('#sidebar-search').input_value()=='needle'
 t.wait_for_function("expected=>Math.abs(document.querySelector('#sidebar-list-scroll').scrollTop-expected)<3",arg=old)
 l('#aura-operation-tabs [role=tab]').nth(1).click()
 l('#aura-operation-tabs [role=tab]').first.click()
 assert l('#sidebar-search').input_value()=='needle'
 t.wait_for_function("expected=>Math.abs(document.querySelector('#sidebar-list-scroll').scrollTop-expected)<3",arg=old)
 l('#sidebar-search').fill('')
 first=l('#sidebar-items [data-catalog-entry]').first
 assert first.get_attribute('data-catalog-entry')=='id-39'
 pin=l('#sidebar-items [data-catalog-entry="id-01"] .pin-item')
 pin.click()
 assert first.get_attribute('data-catalog-entry')=='id-01'
 l('[data-view="run-log"]').click()
 record=l('.run-log-row').nth(26)
 record.click()
 close=l('.run-detail-close');close.wait_for()
 assert t.evaluate("""()=>{const b=document.querySelector('#run-detail-title').getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight}""")
 assert t.evaluate("document.activeElement.id==='run-detail-title'")
 close.click()
 t.wait_for_function("document.activeElement.dataset.runId==='synthetic-26'")
 assert record.is_visible()
 l('.masthead-tools select').select_option('en-US')
 assert l('#run-log-search').get_attribute('placeholder')=='Search by task name or operator'
 record.click()
 assert l('.run-detail-close').get_attribute('aria-label')=='Close run details'
 close.click()
 t.get_by_role('button',name='Sign out').click();l('#login').wait_for()
 assert not l('#workbench-navigation').is_visible()
 print(width,'isolated shortcut search/scroll; backend-supplied counts; long log responsive focus/return; chrome and details translation PASS',flush=True)


if __name__=='__main__':
 commands=[dict(COMMAND,id=f'id-{i:02}',name=('needle' if i<31 else 'other')+f' fixture {i}',acceptedCount=i) for i in range(40)]
 runs=[{'id':f'synthetic-{i:02}','name':f'Synthetic review {i}','status':'failed','kind':'flow','target':CONNECTION,
        'user':'fixture','startedAt':1700000000000+i,'steps':[],'events':[]} for i in range(36)]
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--disable-gpu'])
  for width in [390,1440]:
   t=b.new_page(viewport={'width':width,'height':844},locale='zh-CN',reduced_motion='reduce');t.set_default_timeout(5000)
   state=fake(t,{'state':{'servers':[SERVER],'connections':[CONNECTION],'commands':commands,'flows':[]},'run-log':{'runs':runs,'before':None}})
   context_tests(t,width)
   assert not state['errors'],state['errors']
   assert not any(x=='run' or x=='terminal' or x.endswith(('/input','/control')) for x in state['nav'])
   t.unroute_all(behavior='ignoreErrors');t.close()
  b.close()
