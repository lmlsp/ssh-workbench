"""Release acceptance: actual server, TLS proxy and SSH protocol, only loopback.

Run with a built UI, Chromium and test-only AsyncSSH installed separately.
No credentials, profiles, app data or SSH configuration from the host are used.
"""
import asyncio
import base64
import fcntl
import http.client
import json
import os
from pathlib import Path
import pty
import re
import secrets
import shutil
import shlex
import signal
import socket
import ssl
import struct
import subprocess
import sys
import tempfile
import termios
import threading
import time
from urllib.request import urlopen

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
PY=sys.executable
APP_PY=os.environ.get('WORKBENCH_RELEASE_PYTHON',PY)
LOOP='127.0.0.1'
FIXTURE_USER='release-fixture'
BASELINE='cd20fb1bc7a3e1a1fb8abb459ec691525ffdcb7d'
SMALL=b'Workbench release verification fixture.\n'

def cli(args,env=None,cwd=None,**options):
    return subprocess.run(args,check=True,cwd=cwd,env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,**options)

def port():
    with socket.socket() as s:
        s.bind((LOOP,0))
        return s.getsockname()[1]

def assets(source):
    for p in ('workspace.js','workspace.css'):
        assert (source/'ui/dist'/p).is_file(), 'Build the app UI first'
    assert (source/'ui/node_modules/@xterm/xterm/lib/xterm.js').is_file()

def wait_port(number,proc,seconds=9):
    for _ in range(int(seconds*20)):
        if proc.poll() is not None:raise RuntimeError('Local service stopped prior to readiness')
        with socket.socket() as s:
            if not s.connect_ex((LOOP,number)):return
        time.sleep(.05)
    raise TimeoutError('Local listener not ready')

def stop(proc):
    if proc.poll() is None:
        os.killpg(proc.pid,signal.SIGTERM)
        try:proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid,signal.SIGKILL)
            proc.wait(timeout=5)

def serverenv(home,data,backend,public):
    return dict(PATH=str(home/'bin')+':/usr/bin:/bin', HOME=str(home), LANG='C.UTF-8',
                WORKBENCH_DATA_DIR=str(data), WORKBENCH_PORT=str(backend),
                WORKBENCH_BIND_ADDRESS=LOOP, WORKBENCH_PUBLIC_ORIGIN=public,
                PYTHONDONTWRITEBYTECODE='1')

def crypto_lab(lab):
    cmd=lambda *args:cli([str(a) for a in ('openssl',*args)])
    cert=lab/'site.pem';key=lab/'site-key.pem'
    ca=lab/'root.pem';cakey=lab/'root-key.pem';csr=lab/'site.csr'
    cmd('req','-x509','-newkey','rsa:2048','-noenc','-days','1','-keyout',cakey,'-out',ca,
        '-subj','/CN=Isolated Workbench Test Root','-addext','basicConstraints=critical,CA:TRUE')
    cmd('req','-new','-newkey','rsa:2048','-noenc','-keyout',key,'-out',csr,'-subj','/CN=127.0.0.1')
    ext=lab/'site.ext';ext.write_text('basicConstraints=critical,CA:FALSE\nsubjectAltName=IP:127.0.0.1\nextendedKeyUsage=serverAuth\n')
    cmd('x509','-req','-in',csr,'-CA',ca,'-CAkey',cakey,'-CAcreateserial','-days','1','-out',cert,'-extfile',ext)
    browser_home=lab/'browser';nss=browser_home/'.pki/nssdb';nss.mkdir(parents=True)
    cli(['certutil','-N','--empty-password','-d',f'sql:{nss}'])
    cli(['certutil','-A','-d',f'sql:{nss}','-n','Workbench fixture trust anchor','-t','C,,','-i',str(ca)])
    return cert,key,ca,browser_home

def proxy(lab,backend):
    cert,key,ca,browser_home=crypto_lab(lab)
    served=[]
    class Proxy(BaseHTTPRequestHandler):
        def log_message(self,*_):pass
        def relay(self):
            if self.path.startswith('/api/'):
                name=self.path.split('?',1)[0]
                served.append((self.command,name))
            length=int(self.headers.get('Content-Length','0'))
            if length>65536:
                self.send_error(413);return
            req=self.rfile.read(length) if length else None
            conn=http.client.HTTPConnection(LOOP,backend,timeout=30)
            try:
                conn.request(self.command,self.path,body=req,headers={
                    k:v for k,v in self.headers.items() if k.lower() not in ('connection','transfer-encoding')})
                response=conn.getresponse();body=response.read()
                self.send_response(response.status)
                for k,v in response.getheaders():
                    if k.lower() not in ('server','date','connection','transfer-encoding','content-length'):
                        self.send_header(k,v)
                self.send_header('Content-Length',str(len(body)));self.end_headers()
                if body:self.wfile.write(body)
            except (BrokenPipeError,ConnectionResetError):pass
            finally:conn.close()
        do_GET=do_POST=do_HEAD=relay
    s=ThreadingHTTPServer((LOOP,0),Proxy)
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.minimum_version=ssl.TLSVersion.TLSv1_2
    tls.load_cert_chain(cert,key);s.socket=tls.wrap_socket(s.socket,server_side=True)
    threading.Thread(target=s.serve_forever,daemon=True).start()
    origin=f'https://{LOOP}:{s.server_port}'
    return s,origin,ca,browser_home,served

def seed(source,env,password,ssh_port):
    helper="""
import sys, time
from settings import setup_data, DATA
from auth import set_password
from catalog import Store
from run_log import RunLog
from workbench_usage import UsageCounts
setup_data()
set_password(sys.stdin.read())
store=Store()
c=store.save('connections',{'name':'Release fixture','host':'127.0.0.1','port':int(sys.argv[1]),'user':'release-fixture'})
entry=store.save('commands',{'name':'Receipt verification fixture','connection':c['id'],'user':'release-fixture','script':'true','directory':'/release-fixture','type':'check'})
uses=UsageCounts(DATA/'usage.sqlite3')
# Explicit synthetic receipt, not a command submitted to the running server.
assert uses.accepted('synthetic-release-receipt','command',c['id'],entry['id'])==1
assert uses.accepted('synthetic-release-receipt','command',c['id'],entry['id'])==1
record={'id':'synthetic-release-summary','kind':'flow','name':'Offline release review record','phase':'succeeded','user':'release-fixture',
 'startedAt':int(time.time()*1000),'target':{'host':'127.0.0.1','port':int(sys.argv[1]),'name':'Release fixture'},
 'steps':[{'name':'Seeded release check','status':'succeeded','durationMs':12}],'events':[]}
RunLog(DATA/'run-log.sqlite3').save(record)
"""
    cli([APP_PY,'-c',helper,str(ssh_port)],env=env,cwd=source,input=password.encode())

def sshd(port_number,fixture,home,source):
    import asyncssh
    hostkey=asyncssh.read_private_key(fixture/'host-key')
    allowed=asyncssh.read_public_key(fixture/'local-key.pub')
    boot=base64.b64encode((source/'shell-integration.sh').read_bytes()).decode()
    file_boot=base64.b64encode((source/'remote-files.py').read_bytes()).decode()
    prefix=f'OW_ROUTE= OW_HOP_HOST= OW_BOOT={boot} OW_FILE_BOOT={file_boot} OW_NONCE='
    suffix=' exec /bin/bash -c '+shlex.quote('exec /bin/bash --rcfile <(printf %s "$OW_BOOT" | base64 -d) -i')
    allowed_command=re.compile(re.escape(prefix)+r'[0-9a-f]{36}'+re.escape(suffix))
    class FixtureSSH(asyncssh.SSHServer):
        def begin_auth(self,username):return True
        def public_key_auth_supported(self):return True
        def validate_public_key(self,username,key):return username==FIXTURE_USER and key==allowed
    async def bridge(peer):
        # Only Workbench's exact existing interactive bootstrap is accepted;
        # this isn't a publicly bound or general-purpose test sshd.
        if not peer.command or not allowed_command.fullmatch(peer.command) or not peer.get_terminal_type():
            peer.exit(126);return
        m,s=pty.openpty()
        def size(cols,rows):
            fcntl.ioctl(m,termios.TIOCSWINSZ,struct.pack('HHHH',max(2,rows),max(2,cols),0,0))
        cols,rows,*_=peer.get_terminal_size();size(cols,rows)
        env=dict(HOME=str(home),PATH='/usr/bin:/bin',SHELL='/bin/bash',TERM='xterm-256color',
                 LANG='C.UTF-8',USER=FIXTURE_USER,LOGNAME=FIXTURE_USER)
        child=subprocess.Popen([PY,str(source/'pty-child.py'),'/bin/bash','-c',peer.command],
                               stdin=s,stdout=s,stderr=s,env=env,cwd=home,start_new_session=True)
        os.close(s)
        loop=asyncio.get_running_loop();done=asyncio.Event()
        def output():
            try:b=os.read(m,65536)
            except OSError:b=b''
            if b:
                if not peer.is_closing():peer.stdout.write(b)
                else:done.set()
            else:done.set();loop.remove_reader(m)
        loop.add_reader(m,output)
        async def input_buffer():
            while True:
                try:data=await peer.stdin.read(16384)
                except asyncssh.TerminalSizeChanged as e:size(e.width,e.height);continue
                if not data:break
                os.write(m,data)
        feed=asyncio.create_task(input_buffer());out=asyncio.create_task(done.wait())
        try:await asyncio.wait([feed,out],return_when=asyncio.FIRST_COMPLETED)
        finally:
            for task in (feed,out):task.cancel()
            loop.remove_reader(m);os.close(m)
            stop(child)
            peer.exit(0)
    async def run():
        async with await asyncssh.listen(LOOP,port_number,server_factory=FixtureSSH,
                server_host_keys=[hostkey],encoding=None,process_factory=bridge,
                allow_pty=True):
            await asyncio.Future()
    asyncio.run(run())

def begin_ssh(lab,home,data,source):
    bind=port();fixture=lab/'ssh';fixture.mkdir()
    for name in ('host-key','local-key'):
        cli(['/usr/bin/ssh-keygen','-q','-t','ed25519','-N','','-f',str(fixture/name)])
    hostpub=' '.join((fixture/'host-key.pub').read_text().split()[:2])
    (data/'known_hosts').write_text(f'[{LOOP}]:{bind} {hostpub}\n')
    config=fixture/'client.conf'
    config.write_text(f'Host *\n  IdentityFile {fixture/"local-key"}\n  IdentitiesOnly yes\n  IdentityAgent none\n  BatchMode yes\n  GlobalKnownHostsFile /dev/null\n')
    entry=home/'bin/ssh';entry.parent.mkdir()
    entry.write_text('#!/bin/sh\nexec /usr/bin/ssh -F '+shlex.quote(str(config))+' "$@"\n');entry.chmod(0o700)
    remote=lab/'remote';remote.mkdir();(remote/'fixture-start.txt').write_bytes(SMALL)
    journal=(lab/'ssh-fixture.log').open('wb')
    child=subprocess.Popen([PY,__file__,'--fixture',str(bind),str(fixture),str(remote),str(source)],
        stdout=journal,stderr=journal,start_new_session=True,env={**os.environ,'HOME':str(remote)})
    journal.close();wait_port(bind,child)
    return child,bind,remote

def start(source,env,backend):
    assets(source)
    proc=subprocess.Popen([APP_PY,'workbench.py','serve'],cwd=source,env=env,stdout=subprocess.DEVNULL,
                          stderr=subprocess.PIPE,start_new_session=True)
    try:wait_port(backend,proc)
    except Exception:
        if proc.poll() is not None:print(proc.stderr.read().decode()[-500:],file=sys.stderr)
        stop(proc);raise
    return proc

def sign_in(page,password):
    page.locator('#login').wait_for()
    assert not page.locator('#workbench-navigation').is_visible()
    page.locator('#password').fill(password)
    page.locator('#login button[type=submit]').click()
    page.locator('#workbench-navigation').wait_for()
    assert not page.locator('#login').is_visible()

def browser_run(origin,ca,browser_home,env,password,remote,served,revision):
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('WORKBENCH_TEST_CHROMIUM'),
            args=['--disable-gpu','--no-proxy-server'],env={**env,'HOME':str(browser_home)})
        c=b.new_context(viewport={'width':1440,'height':900},locale='en-US',accept_downloads=True)
        t=c.new_page();errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
        c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
        t.set_default_timeout(18000);t.goto(origin)
        sign_in(t,password)
        cookies=c.cookies();assert len(cookies)==1 and cookies[0]['secure'] and cookies[0]['httpOnly'] and cookies[0]['sameSite']=='Strict'
        info=t.evaluate("()=>fetch('/api/about').then(r=>r.json())")
        assert info['revision']==revision,info
        model=t.evaluate("()=>fetch('/api/state').then(r=>r.json())")
        assert model['commands'][0]['acceptedCount']==1 and model['usageAvailable']
        print('Browser trusted the ephemeral CA without certificate bypass; normal authentication and secure cookie passed',flush=True)
        t.locator('.masthead-tools select').select_option('en-US')
        l=t.locator
        if not l('#aura-connections').is_visible():l('#expand-connections').click()
        l('#aura-connections .aura-connection').first.get_by_role('button',name='Connect to Release fixture').click()
        card=l('.terminal-card.focused');card.wait_for();t.get_by_text('Ready',exact=True).wait_for()
        assert str(remote) in card.locator('.term-context').inner_text()
        first=card.get_attribute('data-session')
        print('Existing OpenSSH client connected and received actual PTY prompt from the local test service',flush=True)
        l('#aura-connections').get_by_role('tab',name='Files',exact=True).click()
        l('.file-list .file-item').filter(has_text='fixture-start.txt').wait_for()
        with t.expect_file_chooser() as chosen:l('.file-actions').get_by_role('button',name='Upload file').click()
        chosen.value.set_files({'name':'release-check.txt','mimeType':'text/plain','buffer':SMALL})
        item=l('.file-list .file-item').filter(has_text='release-check.txt')
        try:item.wait_for(timeout=24000)
        except Exception:
            print('File panel alerts:',l('.aura-files [role=alert], .file-job .file-error').all_inner_texts(),flush=True)
            print('File route activity:',[(method,path.rsplit('/',1)[-1]) for method,path in served if path.startswith('/api/files')],flush=True)
            raise
        assert (remote/'release-check.txt').read_bytes()==SMALL
        with t.expect_download() as event:item.get_by_role('button',name='Download release-check.txt').click()
        assert Path(event.value.path()).read_bytes()==SMALL
        print('Existing upload and download transported exact bytes through the TLS proxy and SSH PTY',flush=True)
        l('#aura-connections').get_by_role('tab',name='Monitor',exact=True).click()
        l('.aura-monitor-metrics').first.wait_for(timeout=22000)
        assert 'CPU' in l('.aura-monitor-metrics').first.inner_text()
        l('[data-view=run-log]').click()
        l('.run-log-row').get_by_text('Offline release review record').click()
        l('#run-log-detail').get_by_text('Seeded release check').wait_for()
        print('Actual monitor returned metrics; persisted synthetic log read in normal UI',flush=True)
        t.set_viewport_size({'width':390,'height':844})
        l('#run-log-detail h2').get_by_text('Offline release review record').wait_for()
        l('.run-detail-close').click()
        assert l('.run-log-row').evaluate('e=>e===document.activeElement')
        l('[data-view=terminal]').click()
        if l('#collapse-connections').is_visible():l('#collapse-connections').click()
        l('#terminal-tabs .tab-close').first.click()
        l('.terminal-card').wait_for(state='detached')
        if not l('#aura-connections').is_visible():l('#expand-connections').click()
        l('#aura-connections').get_by_role('tab',name='Servers',exact=True).click()
        l('#aura-connections .aura-connection').first.get_by_role('button',name='Connect to Release fixture').click()
        l('.terminal-card.focused').wait_for()
        t.get_by_text('Ready',exact=True).wait_for()
        assert l('.terminal-card.focused').get_attribute('data-session')!=first
        t.get_by_role('button',name='Sign out',exact=True).click();l('#login').wait_for()
        assert not l('#workbench-navigation').is_visible()
        assert t.evaluate("()=>fetch('/api/state').then(r=>r.status)")==401
        assert not [x for x in served if x[0]=='POST' and (x[1]=='/api/run' or x[1].endswith('/input'))]
        assert not errors,errors
        print('390 px drill-down focus, normal disconnect and fresh connection, logout, and post-logout rejection passed',flush=True)
        b.close()

def exported(rev,into,base_ui):
    into.mkdir()
    data=cli(['git','-C',str(ROOT),'archive',rev]).stdout
    cli(['tar','-x','-C',str(into)],input=data)
    (into/'revision.txt').write_text(rev+'\n')
    os.symlink(base_ui/'node_modules',into/'ui/node_modules')
    # No dependency changes between these two candidate revisions.
    assert (base_ui/'package-lock.json').read_bytes()==(into/'ui/package-lock.json').read_bytes()
    build_home=into/'.release-build-home';build_home.mkdir()
    cli(['npm','run','build','--prefix','ui'],cwd=into,env={
        'HOME':str(build_home),'PATH':os.environ['PATH'],'LANG':'C.UTF-8','npm_config_offline':'true'})

def web_json(origin,ca,route):
    context=ssl.create_default_context(cafile=str(ca))
    with urlopen(origin+route,context=context,timeout=4) as response:return response.read()

def restart_gate(app,baseline,env,backend,origin,ca,data,lab,password):
    live=lab/'current'
    live.symlink_to(app,target_is_directory=True)
    def from_current(path):
        pending=lab/'next';pending.symlink_to(path,target_is_directory=True);pending.replace(live)
    def verify(rev):
        assert b'<title>' in web_json(origin,ca,'/')
        assert len(web_json(origin,ca,'/vendor/workspace.js'))>100000
        ctx=ssl.create_default_context(cafile=str(ca))
        conn=http.client.HTTPSConnection(LOOP,int(origin.rsplit(':',1)[1]),context=ctx,timeout=8)
        try:
            conn.request('POST','/api/login',json.dumps({'username':'admin','password':password}),
                         headers={'Origin':origin,'Content-Type':'application/json'})
            response=conn.getresponse();assert response.status==200
            token=response.getheader('Set-Cookie').split(';',1)[0];response.read()
            for endpoint in ['/api/about','/api/state','/api/run-log']:
                conn.request('GET',endpoint,headers={'Cookie':token})
                response=conn.getresponse();assert response.status==200
                payload=json.loads(response.read())
                if endpoint.endswith('/about'):assert payload['revision']==rev,payload
                elif endpoint.endswith('/state'):
                    assert payload['connections'][0]['name']=='Release fixture'
                    assert payload['commands'][0].get('acceptedCount')==(None if rev==BASELINE else 1)
                else:assert payload['runs'][0]['name']=='Offline release review record'
        finally:conn.close()
    backup=lab/'fixture-backup';shutil.copytree(data,backup)
    apprev=cli(['git','-C',str(ROOT),'rev-parse','HEAD'],text=True).stdout.strip()
    for path,rev in [(baseline,BASELINE),(app,apprev),(baseline,BASELINE)]:
        from_current(path)
        proc=start(live,env,backend)
        try:verify(rev)
        finally:stop(proc);proc.stderr.close()
    # Restore into a fresh path; never overwrite an active store.
    recovered=lab/'recovered';shutil.copytree(backup,recovered)
    recover={**env,'WORKBENCH_DATA_DIR':str(recovered)}
    from_current(app)
    p=start(live,recover,backend)
    try:verify(apprev)
    finally:stop(p);p.stderr.close()
    print('Stopped fixture upgrade/rollback and separate backup restore: source SHA, asset, credential verifier, catalog, persisted log and accepted count preserved',flush=True)

def main(smoke_only=False):
    assets(ROOT)
    rev=cli(['git','-C',str(ROOT),'rev-parse','HEAD'],text=True).stdout.strip()
    os.umask(0o077)
    with tempfile.TemporaryDirectory(prefix='workbench-loopback-') as td:
        lab=Path(td);home=lab/'client';home.mkdir();data=lab/'data';data.mkdir()
        backend=port();p,origin,ca,bhome,served=proxy(lab,backend)
        password=secrets.token_urlsafe(24)
        env=serverenv(home,data,backend,origin)
        ssh=None;app=None
        try:
            ssh,ssh_port,remote=begin_ssh(lab,home,data,ROOT)
            seed(ROOT,env,password,ssh_port)
            app=start(ROOT,env,backend)
            browser_run(origin,ca,bhome,env,password,remote,served,rev)
            stop(app);app.stderr.close();app=None
            if smoke_only:return
            # Restart old and new releases from source archives; use their actual
            # source-specific Vite outputs rather than reusing a dist bundle.
            current=lab/'new-release';prior=lab/'old-release'
            exported(rev,current,ROOT/'ui');exported(BASELINE,prior,ROOT/'ui')
            restart_gate(current,prior,env,backend,origin,ca,data,lab,password)
        finally:
            if app:stop(app);app.stderr.close()
            if ssh:stop(ssh)
            p.shutdown();p.server_close()

if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='--fixture':
        sshd(int(sys.argv[2]),*(Path(a) for a in sys.argv[3:6]))
    else:main(smoke_only=sys.argv[1:]==['--smoke'])
