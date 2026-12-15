from shots import *
def verify(t,wide,tag):
 l=t.locator
 s=l('#terminal-sidebar');term=l('.aura-terminals');panes=l('.terminal-panes:visible').first
 op=l('#expand-operations:visible').first
 g=lambda x:tuple(round(x.bounding_box()[k],1) for k in ('x','y','width','height'))
 pre=g(term)
 op.click();s.wait_for()
 tabs=lambda n:l('#aura-operation-tabs').get_by_role('tab',name=n,exact=True)
 coords=[]
 for n in ('指令','流程','终端历史'):
  tabs(n).click();t.wait_for_timeout(200)
  coords.append(g(s))
  capture(t,'113-'+tag+'-'+str(len(coords)))
 assert len(set(coords))==1,coords
 sg=g(s); tg=g(term)
 if wide:
  assert tg[2]>=510 and tg[2]<pre[2] and tg[0]+tg[2]<=sg[0],(tg,sg,pre)
  assert abs(sg[1]-tg[1])<=2 and abs((sg[1]+sg[3])-(tg[1]+tg[3]))<=2,(sg,tg)
  assert panes.bounding_box()['width']>=505
 else:
  assert tg==pre,(tg,pre)
 t.evaluate("""()=>{const a=workspace.active();a.packet.history.unshift({...a.packet.history[0],script:'Synthetic text: offline visual sample only. '.repeat(35)});renderSidebar()}""")
 l('.quick-history-row summary').first.click()
 code=l('.quick-history-row code').first
 assert code.evaluate('e=>e.scrollHeight===e.clientHeight && e.scrollWidth===e.clientWidth')
 assert g(s)==sg
 t.evaluate("""()=>{const x=byId('commands','c1-0');model.commands.push(...Array.from({length:30},(_,i)=>({...x,id:'check-'+i,name:'UX test '+i})));renderSidebar()}""")
 tabs('指令').click()
 q=l('#sidebar-search');q.fill('UX test')
 body=l('#sidebar-content');pinned=g(q)
 body.hover();t.mouse.wheel(0,550);t.wait_for_timeout(200)
 scroll=body.evaluate('e=>e.scrollTop')
 assert scroll>100 and abs(g(q)[1]-pinned[1])<=1 and g(s)==sg,(scroll,g(q),pinned,g(s))
 tabs('流程').click();tabs('指令').click()
 assert q.input_value()=='UX test' and abs(body.evaluate('e=>e.scrollTop')-scroll)<=2
 t.keyboard.press('Escape');s.wait_for(state='hidden')
 assert g(term)==pre and t.evaluate("document.activeElement?.closest('.terminal-card')?.dataset.session==='2'")
 print(tag,'pre',pre,'open terminal',tg,'all tabs',sg,'restored',g(term),flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(Path(exe).resolve()),args=['--disable-gpu'])
 for w,h,wide in [(1363,936,True),(1440,900,True),(1180,850,False),(390,844,False),(320,655,False)]:
  t=page(b,w,h);verify(t,wide,str(w));t.close()
 t=page(b,1440,900)
 handle=t.locator('[data-frame=terminal] .desk-resize')
 r=handle.bounding_box();x,y=r['x']+5,r['y']+5
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x-560,y,steps=18);t.mouse.up();t.wait_for_timeout(190)
 verify(t,False,'drag-narrow');t.close()
 t=page(b,1440,900);l=t.locator
 main=l('[data-frame=terminal]')
 main.locator('[data-desk-action=new-window]').click()
 extra=l('[data-frame=terminal-2]')
 extra.locator('.desk-new-controls button').click()
 extra.locator('.desk-new-controls button').click()
 extra.locator('[data-desk-action=split-window]').click()
 extra.locator('[data-desk-action=pair-terminals]').click()
 main.locator(".desk-title-name").click()
 assert main.bounding_box()['width']<1100 and extra.is_visible()
 verify(t,False,'paired');t.close()
 t=page(b,1440,900);l=t.locator
 l('#expand-operations:visible').first.click()
 tabs=l('#aura-operation-tabs').get_by_role('tab',name='指令',exact=True)
 tabs.click();l('#sidebar-search').fill('读取')
 r=l('[data-frame=terminal] .desk-resize').bounding_box();x,y=r['x']+5,r['y']+5
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x-570,y,steps=18);t.mouse.up();t.wait_for_timeout(200)
 assert l('#terminal-sidebar').is_visible() and l('#sidebar-search').input_value()=='读取'
 assert l('#terminal-sidebar').bounding_box()['y']>l('.aura-terminals').bounding_box()['y']+150
 r=l('[data-frame=terminal] .desk-resize').bounding_box();x,y=r['x']+5,r['y']+5
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+570,y,steps=18);t.mouse.up();t.wait_for_timeout(200)
 assert l('#terminal-sidebar').is_visible() and l('#sidebar-search').input_value()=='读取'
 assert l('#terminal-sidebar').bounding_box()['y']<=l('.aura-terminals').bounding_box()['y']+2
 t.keyboard.press('Escape'); assert t.evaluate("document.activeElement?.closest('.terminal-card')?.dataset.session==='2'")
 print('open rail → actual mouse resize into drawer → right rail again; query and source session retained',flush=True)
 t.close();b.close()
assert not errors,errors
