"""Seal a verified Workbench release and check an immutable copy before starting.

Do not seal a tree of unknown provenance. Build and verify against the chosen
source receipt first, then keep the printed manifest SHA in release records.
No app import, login, credentials, config/data reads, external network, or
changes to the checked release. Optional HTTP reads only exact loopback assets.
"""
import argparse
import ast
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, build_opener

DIGEST=re.compile(r'[0-9a-f]{64}\Z')
REVISION=re.compile(r'(?:[0-9a-f]{40}|[0-9a-f]{64})\Z')
PATH=re.compile(r'(?:[a-zA-Z0-9_.@+-]+/)*[a-zA-Z0-9_.@+-]+\Z')
MIME=re.compile(r'[a-z0-9.+-]+/[a-z0-9.+-]+\Z')
ROUTE=re.compile(r'/(?:[a-zA-Z0-9_.-]+/)*[a-zA-Z0-9_.-]*\Z')
RUNTIME_NAMES=('shell-integration.sh','LICENSE','requirements.txt',
               'requirements.release-linux-x86_64-py312.txt')

def ensure(ok,message):
    if not ok:
        raise ValueError(message)

def normalized(name,pattern):
    return isinstance(name,str) and pattern.fullmatch(name) and all(
        part not in ('.','..') for part in name.split('/'))

def path_of(root,name):
    ensure(normalized(name,PATH), 'unsafe file name in release manifest')
    path=root
    for part in name.split('/'):
        path=path/part
        ensure(not path.is_symlink(), f'expected a standalone package file, not symlink: {name}')
    ensure(path.is_file(),f'expected a regular file: {name}')
    return path

def measure(stream,max_bytes=None):
    h=hashlib.sha256()
    total=0
    for block in iter(lambda:stream.read(1024*1024),b''):
        total+=len(block)
        ensure(max_bytes is None or total<=max_bytes,'actual HTTP response exceeds sealed size')
        h.update(block)
    return {'bytes':total,'sha256':h.hexdigest()}

def file_stats(root,name):
    with path_of(root,name).open('rb') as stream:
        stat=measure(stream)
    ensure(stat['bytes']>0,f'empty release file: {name}')
    return stat

class Entry(HTMLParser):
    def __init__(self):
        super().__init__()
        self.routes={'/'}

    def handle_starttag(self, tag, attrs):
        if tag in ('script','link'):
            spec=dict(attrs)
            route=spec.get('src') or spec.get('href')
            ensure(normalized(route,ROUTE),'an entry script/link does not refer to a safe local runtime route')
            self.routes.add(route)

def routes(root):
    source=path_of(root,'workbench.py')
    tree=ast.parse(source.read_text())
    entries=[ast.literal_eval(node.value) for node in tree.body
             if isinstance(node,ast.Assign) and any(
                 isinstance(key,ast.Name) and key.id=='ASSETS' for key in node.targets)]
    ensure(len(entries)==1 and isinstance(entries[0],dict),'expected one literal static route map')
    routes={}
    for route,entry in entries[0].items():
        ensure(normalized(route,ROUTE) and isinstance(entry,tuple) and len(entry)==2,
               'malformed static route record')
        path,mime=entry
        ensure(normalized(path,PATH) and isinstance(mime,str) and MIME.fullmatch(mime.split(';')[0]),
               'invalid static route file or content-type')
        routes[route]={'path':'ui/'+path,'mime':mime.split(';')[0]}
    ensure('/' in routes,'missing home entry')
    scanner=Entry()
    scanner.feed(path_of(root,routes['/']['path']).read_text())
    difference=set(routes)^scanner.routes
    ensure(not difference,f'entry references do not match static route map: {sorted(difference)}')
    return routes

def files(root,links):
    own_files={path.name for path in root.glob('*.py')}|set(RUNTIME_NAMES)
    ensure('workbench.py' in own_files,'workbench.py missing from runtime')
    ensure(path_of(root,'ssh-askpass.py').stat().st_mode&0o111,'ssh-askpass.py must be executable')
    return own_files|{item['path'] for item in links.values()}

def local_revision(root,revision):
    ensure(not (root/'.git').exists() and not (root/'.git').is_symlink(), 'verify a standalone release, not a mutable working checkout')
    if root.parent.name=='releases':
        ensure(root.name==revision,'the release folder would expose the wrong revision')
    else:
        ensure(path_of(root,'revision.txt').read_text().strip()==revision,
               'revision.txt does not match this release')
    return revision

def pin(args):
    ensure(REVISION.fullmatch(args.revision),'expected full 40- or 64-hex release revision')
    ensure(DIGEST.fullmatch(args.source_sha256),'expected the full trusted source SHA-256')
    revision=local_revision(args.root,args.revision)
    links=routes(args.root)
    record={'format':1,'revision':revision,'source_sha256':args.source_sha256,'routes':links,
            'files':{name:file_stats(args.root,name) for name in sorted(files(args.root,links))}}
    payload=(json.dumps(record,sort_keys=True,indent=2)+'\n').encode()
    with args.manifest.open('xb') as output:
        output.write(payload)
    print(hashlib.sha256(payload).hexdigest())

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

def http_check(origin,links,manifest):
    url=urlsplit(origin)
    ensure(url.scheme=='http' and url.hostname=='127.0.0.1' and url.port and
           url.netloc==f'127.0.0.1:{url.port}' and url.path in ('','/') and
           not url.query and not url.fragment,
           'HTTP option is only for direct http://127.0.0.1:<explicit-port>')
    opener=build_opener(ProxyHandler({}),NoRedirect())
    address=f'http://127.0.0.1:{url.port}'
    for route,entry in sorted(links.items()):
        expected=manifest[entry['path']]
        with opener.open(address+route,timeout=5) as response:
            ensure(response.status==200 and response.headers.get_content_type()==entry['mime'],
                   f'wrong HTTP status or content type: {route}')
            ensure(measure(response,expected['bytes'])==expected,f'HTTP bytes differ: {route}')

def check(args):
    ensure(DIGEST.fullmatch(args.expect_manifest_sha256),'expected a full manifest pin from the release record')
    raw=args.manifest.read_bytes()
    ensure(hashlib.sha256(raw).hexdigest()==args.expect_manifest_sha256,
           'manifest is not the pinned release manifest')
    record=json.loads(raw)
    ensure(isinstance(record,dict) and record.get('format')==1 and
           DIGEST.fullmatch(record['source_sha256']) and REVISION.fullmatch(record['revision']),
           'invalid manifest format')
    local_revision(args.root,record['revision'])
    links=routes(args.root)
    ensure(links==record['routes'],'runtime route map has changed')
    desired=files(args.root,links)
    ensure(desired==record['files'].keys(),'unexpected, missing or extra runtime files')
    for name in sorted(desired):
        ensure(file_stats(args.root,name)==record['files'][name],f'app release bytes differ: {name}')
    if args.loopback_url:
        http_check(args.loopback_url,links,record['files'])
    suffix=f'; {len(links)} served assets exactly match' if args.loopback_url else ''
    print(f'PASS release {record["revision"]}: {len(desired)} runtime files match{suffix}')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    cmds=parser.add_subparsers(dest='operation',required=True)
    def common(operation):
        cmd=cmds.add_parser(operation)
        cmd.add_argument('--root',type=lambda s:Path(s).resolve(strict=True),required=True)
        cmd.add_argument('--manifest',type=Path,required=True)
        return cmd
    mag=common('seal')
    mag.add_argument('--revision',required=True)
    mag.add_argument('--source-sha256',required=True)
    verify=common('check')
    verify.add_argument('--expect-manifest-sha256',required=True)
    verify.add_argument('--loopback-url')
    parsed=parser.parse_args()
    try:
        (pin if parsed.operation=='seal' else check)(parsed)
    except (ValueError, OSError, TypeError, KeyError, SyntaxError) as exc:
        print(f'Release preflight failed: {exc}',file=sys.stderr)
        return 1
    return 0

if __name__=='__main__':
    raise SystemExit(main())
