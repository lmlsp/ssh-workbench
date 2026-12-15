# SSH Workbench · Cove Studio 1.13

这是隔离的离线 UI review，不是正式 SSH Workbench 的替代入口。静态目录不连接真实主机，不认证、不运行命令、不读写用户文件；连接、终端、日志、监控和传输都是示例。界面与会话偏好的本地保存不包含凭据。正式后端、正式前端和依赖配置均没有修改。

## 打开

在本目录执行 `python build-single.py`，用浏览器打开生成的 `SSH-Workbench-Cove-Studio-1.13.html`，或以 `preview/` 作为静态预览目录。单文件使用内容安全策略限制连接，样例无需账号。生成的 HTML、包和截图不纳入 Git。

- 底部 Dock 切换终端、指令库、执行日志和服务器；多个终端窗可从一个图标的缩略预览中选定。
- 快捷操作的指令、流程、历史共用同一外框。终端窗达到 1100 CSS px 时，右栏与终端正文对齐，不覆盖输出；较窄时是同高底部抽屉，不挤分屏。关闭会回到原输入目标。指令和流程按置顶优先、未置顶累计受理次数排序；模拟次数只记录在本浏览器。
- 复查用 Chromium 与 Python Playwright，设置 `STUDIO_CHROME` 为 Chromium 可执行文件的路径后运行 `python qa/panel113.py` 和 `python qa/panel113-file.py`。前者测试静态预览、窗宽与真实鼠标缩放，后者在生成的 HTML 检查英语、深色与触控模拟。
