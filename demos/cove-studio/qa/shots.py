from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import mimetypes,os,sys
root=Path("preview").resolve()
art=Path("qa")
exe=os.getenv('STUDIO_CHROME','../yi-glass-test/chromium')
errors=[]
def route(r):
 base='https://workbench.invalid/'
 suff=r.request.url.removeprefix(base)
 if not suff:suff='index.html'
 file=(root/suff).resolve()
 if r.request.url.startswith(base) and file.parent==root and file.is_file():
  return r.fulfill(status=200,body=file.read_bytes(),content_type=mimetypes.guess_type(str(file))[0] or 'text/plain')
 errors.append('blocked '+suff);r.abort()
def capture(t,title):
 name=str(t.viewport_size['width'])+'-'+title+'.png'
 t.screenshot(path=art/name)
 img=Image.open(art/name);img.thumbnail((1050,690));img.save(art/('mini-'+name))
def page(b,w,h):
 t=b.new_page(viewport={'width':w,'height':h},locale='zh-CN',reduced_motion='reduce' if w<=400 else 'no-preference')
 t.on('pageerror',lambda e:errors.append(str(e)[:140]))
 t.on('console',lambda m:errors.append(m.text[:100]) if m.type=='error' else None)
 t.route("**/*",route);t.set_default_timeout(2100)
 t.goto("https://workbench.invalid/");t.wait_for_timeout(300)
 t.locator("#demo-enter").click()
 t.locator("[data-frame=terminal]").wait_for()
 return t
if __name__=='__main__':
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=str(Path(exe).resolve()),args=['--disable-gpu'])
  for w,h in [(1280,740),(1440,860),(390,844),(1024,700)]:
   t=page(b,w,h);capture(t,'terminal');print(w,t.evaluate("Array.from(document.querySelectorAll('.terminal-card,.xterm-host,.aura-status,.run-info,.aura-terminal-body,.aura-terminal-toolbar,body')).map(x=>[x.className,x.offsetWidth,x.offsetHeight,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight,x.offsetTop])"),flush=True)
   t.close()
  b.close()
 print(errors[:6]);assert not errors
