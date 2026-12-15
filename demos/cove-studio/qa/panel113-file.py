from shots import *
entry=Path('SSH-Workbench-Cove-Studio-1.14.html').resolve().as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(Path(exe).resolve()),args=['--disable-gpu'])
 for width,touch in [(1363,False),(390,True)]:
  t=b.new_page(viewport={'width':width,'height':900},locale='en-US',offline=True,has_touch=touch,is_mobile=touch,reduced_motion='reduce')
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:errors.append(r.url) if r.url!=entry else None)
  t.goto(entry);t.wait_for_timeout(200);t.locator('#demo-enter').click()
  l=t.locator
  l('.masthead-tools .wb-language select').select_option('en-US')
  t.get_by_role('button',name='Switch to dark').click()
  def click(q):
   (q.tap if touch else q.click)()
  click(l('#expand-operations:visible').first)
  shell=l('#terminal-sidebar')
  pre=shell.bounding_box()
  for name in ('Commands','Flows','History'):
   click(l('#aura-operation-tabs').get_by_role('tab',name=name,exact=True));assert shell.bounding_box()==pre
  click(l('#collapse-operations'));assert not shell.is_visible()
  assert t.evaluate("document.activeElement?.closest('.terminal-card')?.dataset.session==='2'")
  print(width,'file, English, dark, '+('touch emulation' if touch else 'mouse')+' PASS',flush=True)
  t.close()
 b.close()
assert not errors,errors
