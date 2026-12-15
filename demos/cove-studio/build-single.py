from pathlib import Path
import base64, hashlib, re
root=Path('preview')
def content(name):return (root/name).read_text()
text=content('index.html').replace('href="./" class="brand"','href="#workspace" class="brand"')
scripts=[];allow=[]
def js(match):
 s=content(match[2])
 s=re.sub('</script',lambda _:r'<\/script',s,flags=re.I)
 if match[2]=='presentation.js':s=s.replace("sessionStorage.setItem('workbenchView',view);","")
 sha=base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
 allow.append("'sha256-"+sha+"'")
 scripts.append('<script'+(' type="module"' if match[1]=='type="module"' else '')+'>'+s+'</script>')
 return ''
def css(match):
 data=content(match[1]);assert '</style' not in data.lower()
 return '<style>'+data+'</style>'
text=re.sub('<link rel="stylesheet" href="[.]/([^"]+)">',css,text)
text=re.sub('<script (defer|type="module") src="[.]/([^"]+)"></script>',js,text)
assert len(scripts)==8
text=text.replace("script-src 'self';",'script-src '+' '.join(allow)+';').replace('</body>', '\n'.join(scripts)+'\n</body>')
text=text.replace('<title>', '<!-- SSH Workbench • offline fixture\n'+Path('LICENSE').read_text()+'\n'+Path('THIRD-PARTY.txt').read_text()+'\n-->\n  <title>')
Path('SSH-Workbench-Cove-Studio-1.13.html').write_text(text)
