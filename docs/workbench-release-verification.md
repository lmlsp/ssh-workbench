# SSH Workbench · 构建、验收与回退

这里验证的是正式应用，不是离线演示。目标范围是 **Linux 上的单管理员、单进程、单实例**，默认仅回环地址；多副本、高可用、公开托管及多租户不在本轮范围内。构建成功只说明制品可生成，不能替代目标环境验收。界面变化及浏览器模拟用例见 [候选说明](workbench-release-candidate.md)。

## 一、从确定的提交构建

构建与运行分开。用完整 Git SHA 标识制品，不打包当前工作目录。下面在仓库根目录执行，要求 Bash、Git、tar、Node/npm、Python 和已按目标平台准备的 npm 缓存。没有缓存时在获准的构建环境中先按锁文件准备，不能用不明来源的 `node_modules` 代替。

```bash
set -euo pipefail
REV=$(git rev-parse --verify 'HEAD^{commit}')
BUILD=$(mktemp -d /tmp/workbench-build.XXXXXXXXXX)
export WORKBENCH_DATA_DIR="$BUILD/test-state"
mkdir -m 700 "$WORKBENCH_DATA_DIR"
unset WORKBENCH_KEY_FILE
mkdir "$BUILD/source"
git archive "$REV" | tar -x -C "$BUILD/source"
cd "$BUILD/source"
printf '%s\n' "$REV" > revision.txt
node --version; npm --version; python3 --version
npm ci --offline --include=dev --ignore-scripts --no-fund --no-audit --prefix ui
npm ls --prefix ui --depth=0
npm run build --offline --prefix ui
sha256sum ui/package-lock.json ui/dist/workspace.{js,css}
node --check ui/ssh.js
node --check ui/terminal-ui.js
node --check ui/terminal-layout.js
bash -n shell-integration.sh
python3 -m compileall -q ./*.py
```

不要省略开发依赖，Vite 和 Vue 插件仅在构建时需要。此处关闭依赖安装脚本的路径已在 Linux x86-64 上验证；其他架构须另验本机依赖及其缓存。修改任何源码或锁文件后，都要对待发布的最终提交重新构建、测试和记录哈希。

**Python 环境也要可重建。** `requirements.txt` 给出兼容下限而不是完整锁定。发行前应在受控构建环境为目标 Python、ABI 和平台准备经过批准的完整依赖锁和带哈希的 wheel 集；锁中必须包含直接及传递依赖。Linux x86-64、CPython 3.12、glibc 2.34+ 使用仓库的 requirements.release-linux-x86_64-py312.txt；WHEELHOUSE 指向独立下载且通过哈希校验的 wheel 目录。其他目标须准备并验自己的锁与 wheel 集。若选择经过验证的不可变运行镜像，记录镜像摘要，保留旧镜像并单独验证重建。

```bash
python3 -m venv "$BUILD/venv"
PY="$BUILD/venv/bin/python"
PYTHON_LOCK="$PWD/requirements.release-linux-x86_64-py312.txt"
"$PY" -m pip install --no-index --only-binary=:all: --require-hashes \
  --find-links "$WHEELHOUSE" -r "$PYTHON_LOCK"
"$PY" -m pip check
"$PY" -m pip install --no-index --dry-run -r requirements.txt
"$PY" -m unittest discover -s tests -v
```

Python 单元测试使用隔离测试账号与临时空数据目录，浏览器测试另配 Playwright 和可启动的 Chromium。不要向浏览器夹具提供实际账号、主机或工作台地址；夹具不等于真正的应用登录、传输或断线恢复。

## 二、检查运行包，避免“能启动却是空页面”

只发布 `ui/dist` 不够。入口由 Python 服务提供，除 HTML、网站图标和 5 个原生 JS/CSS 文件外，还读取 `dist/workspace.{js,css}`、`@xterm/xterm` 的 JS 与 CSS、`@xterm/addon-fit` 的 JS。启动检查未遍历全部资源。下面在刚才的源码目录用隔离环境执行，按 `workbench.ASSETS` 验证当前 12 个资源和首页引用一致，保留目录结构及可执行位：

```bash
export PACKAGE="$BUILD/releases/$REV"
"$PY" -B - <<'PY'
import os, shutil
from html.parser import HTMLParser
from pathlib import Path
from workbench import ASSETS

class Entry(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = {'/'}
    def handle_starttag(self, tag, attrs):
        if tag in {'script', 'link'}:
            values = dict(attrs)
            self.urls.add(values.get('src') or values.get('href'))

page = Entry()
page.feed(Path('ui/ssh.html').read_text())
if page.urls != set(ASSETS):
    raise SystemExit(f'首页资源清单不一致：{page.urls ^ set(ASSETS)}')
out = Path(os.environ['PACKAGE'])
out.mkdir(parents=True, exist_ok=False)
files = [*Path('.').glob('*.py'), Path('shell-integration.sh'), Path('LICENSE'),
         Path('requirements.txt'), Path('requirements.release-linux-x86_64-py312.txt'), Path('revision.txt')]
files.extend(Path('ui') / path for path, _ in ASSETS.values())
modules = Path('ui/node_modules')
for path in files:
    if path.is_symlink() or not path.is_file() or not path.stat().st_size:
        raise SystemExit(f'资源缺失或无效：{path}')
    (out / path).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(path, out / path)
if not os.access(out / 'ssh-askpass.py', os.X_OK):
    raise SystemExit('ssh-askpass.py 缺少可执行位')
for path in modules.rglob('LICENSE*'):
    if path.is_file():
        dest = out / 'third-party' / path.relative_to(modules)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, dest)
PY
(cd "$PACKAGE" && find . -type f -print0 | sort -z | xargs -0 sha256sum) > "$BUILD/manifest.sha256"
(cd "$PACKAGE" && sha256sum --check --quiet "$BUILD/manifest.sha256" && "$PY" -B workbench.py --help)
```

检查包内文件和第三方声明，另存清单、工具版本、运行环境摘要及对应完整源码。包内不含账号、密钥、配置、数据库、测试夹具或虚拟环境。不要在这种精简运行目录里重跑 `npm ci`。实际部署时切换为目标环境专属数据目录，**不能沿用上面的临时测试目录**。放在 `releases/<完整 SHA>` 下时应用优先取目录名作为版本；普通归档目录则读取 `revision.txt`。

### 已封存运行包：避免「关于」显示新版本但服务器仍发旧页面

启动程序只做基础文件检查，不能把能启动或「关于」当作产物一致的证据。
在从可信源码完成锁定构建并验收后，使用 `tools/release_preflight.py` 创建清单。
它覆盖首页所引用的实际静态资产和 Python 运行文件；保存输出的清单 SHA-256 到独立发布记录。**核验时使用该固定哈希，不要临时重做清单。**
随运行包附带的 `release-manifest.json` 已由交付方封存，不需要 `seal` 重建：

```bash
python3 tools/release_preflight.py check \
  --root "$RELEASE" --manifest "$RELEASE/release-manifest.json" \
  --expect-manifest-sha256 "$RECORDED_MANIFEST_SHA256"
# 启动待核应用后，用与预启动相同的固定哈希，再对回环实际响应确认：
python3 tools/release_preflight.py check \
  --root "$RELEASE" --manifest "$RELEASE/release-manifest.json" \
  --expect-manifest-sha256 "$RECORDED_MANIFEST_SHA256" \
  --loopback-url http://127.0.0.1:14441
```

任何一步失败，不切入口；核对实际启动目录和清单，不关闭门槛。HTTP 核验仅适合直接回环，既不请求公网也不登录；目标反向代理、证书和访问控制仍需在批准环境分别验收。正式服务器的数据、密钥、旧进程不由这条只读检查改动。

## 三、在获批的独立环境验收

- **运行身份与持久化**：使用专用非 root 用户。默认监听 `127.0.0.1:14441`，本机终端默认关闭。设置独立于版本目录的绝对路径 `WORKBENCH_DATA_DIR`，属主为运行用户、目录权限 0700；否则每个版本默认使用自己目录下的 `.data`。首次安装才按 README 交互设置管理员密码，升级不要重设。密钥默认位于数据目录；若指定 `WORKBENCH_KEY_FILE`，必须另行备份和恢复匹配密钥，权限 0600。
- **入口**：从约定的 URL 根路径打开而不是子路径，核对全部 12 个静态响应、首次登录、刷新、登出、到期、再次登录和“关于”中的完整 SHA。单个进程维护登录会话和终端对象，不能把请求轮询分发到多个独立后端。
- **反向代理场景**：HTTPS 入口使用对应的 `WORKBENCH_PUBLIC_ORIGIN`（只含协议和主机、必要时带端口），保留请求 Host 与 Origin；核对证书链和登录 Cookie，避免缓存页面或 API。代理需支持至少 18 秒的终端长轮询并留余量，按实际传输大小验收超时、上传长度和下载流。直连非回环地址的场景另需指定 IPv4、允许网段、TLS 证书及密钥；本方案不采用明文内网模式。
- **应用链路**：用隔离账号确认本地受控 SSH 连接、断开与重连，双窗切换后输入和操作目标一致；验证文件传输的内容校验、取消及错误反馈，日志持久化、监控、窄屏和键盘。记录浏览器、系统、耗时与未覆盖项，不能把桌面模拟当成 Safari 或实体触屏设备。

## 四、切换、回退与恢复

1. 保留已验证的旧制品、依赖环境、配置版本与清单。先停止新的工作，等执行和文件传输结束，通知用户关闭终端；重启会失去内存中的会话，不保证远端任务跟随终止或可恢复。
2. 停止旧进程，备份整个持久化目录（含 SQLite 及相关 WAL 文件）、独立密钥和必要的受保护运行配置。备份加密限权，在另一隔离目录试恢复；不要将数据、密钥或备份放入 Git 或分发包。
3. 在同一文件系统通过临时链接和原子替换将 `current` 指向新版本；用匹配的 Python 环境和之前的持久化路径启动单实例。校验清单、提交号、正常登录、持久化条目和业务抽检后才恢复流量。
4. 如版本不符、缺资源、登录失败、数据异常或会话目标错位，立即停用新版本，先保存失败状态。确认数据格式兼容后切回旧版本和旧环境；若不兼容，将备份及匹配密钥先恢复到**新目录**，核对新增数据损失范围后再切换，禁止直接覆盖唯一副本。复查版本、权限、登录、连接配置、历史记录和重新连接，记录耗时与损失范围。


## 五、隔离的真实链路复验

Linux x86-64 上可先执行现有 Chromium 夹具，再用临时可信 CA、环回 HTTPS 反代和一次性 SSH 协议测试端验证正式应用本身。测试端只接受本仓库原有的交互启动序列；测试不会连接用户的实际服务器，也不通过工作台提交命令或流程。下载的合成文件必须与上传字节完全一致。日志用持久化的合成记录验证，受理累计另外由隔离 SQLite 单测验证；这不等同于执行了远程变更。

准备已构建的 UI、可启动的 Chromium、Playwright 和**只为验收安装**的 AsyncSSH 2.24.2。运行方需有 openssl、SSH 客户端、ssh-keygen 和 NSS certutil。默认不采用浏览器忽略证书模式。已有发行 Python 环境可通过 WORKBENCH_RELEASE_PYTHON 测试，不把 Playwright 或 AsyncSSH 混进发行依赖。

```bash
WORKBENCH_RELEASE_PYTHON="$BUILD/venv/bin/python" WORKBENCH_TEST_CHROMIUM="$CHROMIUM" python3 tests/release_loopback.py
python3 tests/test_workbench_usage.py -v
WORKBENCH_TEST_CHROMIUM="$CHROMIUM" python3 tests/release_webkit_browser.py
```

计数随专用数据目录备份与恢复，不含命令正文、参数、服务器地址或认证资料；上线前已有执行日志不倒推次数。验证后的范围应精确写为 Linux 单实例和受测 Chromium；Chromium 触控旋转是模拟，不可写成 Safari、iOS 或 Android 真机通过。真实入口、证书或运维目标变更需在获批环境复核。
