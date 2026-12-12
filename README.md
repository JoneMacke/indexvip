# indexvip 2.0 · New API 通用首页

独立的静态页面，面向 New API **自定义首页 URL（iframe）**。无前端框架、无 npm 依赖、无外部字体。独立打开有导航和语言/主题按钮，嵌入时隐藏顶栏，避免和主站导航重复。不接收密钥，不读取主站登录状态，不实际调用计费接口。

## 发布一个站点

1. 在 `config.js` 修改 `name`、`mainUrl`、`models`，核对主站令牌和价格页路由。不要在任何配置或 URL 中写令牌、密码等私密信息。全部内容都是公开的。
2. 用 Node.js 22 或 24 运行 `npm test`（含构建），或直接 `npm run build`。不需要安装任何包。
3. **只发布 `dist/index.html`** 到支持 HTTPS 的静态站。CSS、图标和脚本已内嵌。不要单独发布根目录的 `index.html`，也不要手改 `dist`。每次修改后重新构建。
4. 在 New API 的站点设置中把自定义首页内容设为这个文件的**完整 HTTPS URL**，不是 HTML 源码。保存后，在主站检查主题、语言、令牌页、价格页和手机端布局。真实模型和计费以你的后台为准。

### 配置示例

以下为 `config.js` 中要替换的字段，保留未列出的字段。域名和模型名均为占位示例。

```js
name: '我的站点',
mainUrl: 'https://panel.example.org',
apiBase: '',
paths: {
  tokens: 'keys', pricing: 'pricing',
  docs: 'https://docs.example.org', shop: '', support: '', status: ''
},
models: [
  {id: 'your-model-id', name: '显示名称', provider: 'OpenAI', icon: 'openai'}
],
```

- `mainUrl` 是 **New API 主站** 而不是模板托管站。支持子目录，如 `https://panel.example.org/portal/`。末尾不要加查询串或片段。留空时不猜测域名，相对链接自动隐藏。若 `apiBase` 也为空，示例使用保留的 `.invalid` 地址。主站和模板同域也需要配置。
- `paths` 支持主站相对路径或完整 URL。路径 `keys` 保留主站子目录，`/keys` 从域名根开始。按实际版本将令牌页改为 `console/token` 等；价格页默认 `pricing`。同主站链接由用户点击后跳出 iframe，其他站点开新窗口。空链接不显示。
- `apiBase` 为空时自动使用主站下的 `v1`；网关独立部署时请提供完整 URL（含 `/v1`）。Claude Code 使用去掉末尾 `/v1` 的地址。示例要求在本机设置 `API_KEY`；工具示例需要相应客户端版本、模型和上游协议支持，不是对兼容性或可用性的承诺。
- `hero` 为中英文首屏标题和说明，`accent` 为强调色。`language` 可选 `zh` / `en`，`theme` 可选 `auto` / `dark` / `light`。`show` 可关闭目录、工具示例或 FAQ。中英文其他文案和问答在 `script.js` 的 `text` 中。
- `clients`、`providers` 为网关示意图左右各三个节点，不是实时监控。`tab` 与内置工具示例名一致时可点击。右侧 `provider` 与模型清单中的厂商匹配时跳到对应的第一个模型。`icons.js` 注册图标；新增本地 SVG / PNG 后在其中登记即可。
- `models` 使用有权限的对话模型 ID，不要直接使用占位值。支持英文、数字、下划线及 `.:/@+-`，以字母、数字或下划线开头，最多 160 字符。仅使用前 100 个有效、不重复的条目。
- `catalogUrl` 可选，指向**你自己发布的公开 JSON 数组**，结构同 `models`，不是需要鉴权的 `/v1/models`。每次加载读取一次，不带凭据，5 秒超时或无有效数据则使用本地清单。沙箱请求可能来自不透明来源，只有本来就允许任意人读取的清单才适合公开跨域。切勿为此放开主站私有接口。

## 本地检查

```powershell
npm test          # 构建并检查链接、来源、模型清单、代码示例、单文件发布包
npm run dev       # 开发目录 http://127.0.0.1:4173/
# 使用 Ctrl+C 停止后可切到发布目录
npm run preview   # 仅预览 dist
```

开发服务下访问 `http://127.0.0.1:4173/iframe-preview.html` 可在模拟主站里检查 `dist/index.html`。先构建，再刷新。配置了实际主站后，联调期间需将 `http://127.0.0.1:4173` 临时加入 `parentOrigins`，生产构建前移除。联调页不包含真实后台。

## iframe 排查

- 消息仅接受直接父窗口，来源取 `mainUrl` 和 `parentOrigins`（协议、域名和端口）。都未设置时仅用浏览器提供的 referrer 来源同步偏好；不会用它拼接接口或令牌链接。父页可分别发 `{themeMode:'dark'}` 和 `{lang:'en-US'}`。中文语言代码显示简体中文，其余回退英文。
- iframe 空白时确认静态服务器允许主站嵌入，检查 `X-Frame-Options` 和 CSP `frame-ancestors`，并允许本文件的内联脚本、样式及 `data:` 图片。优先按具体主站设置允许范围，不要关闭整个主站的安全策略。
- 若旧版主站沙箱禁止用户点击跳转顶层页面，需要主站允许 `allow-top-navigation-by-user-activation`。剪贴板受限时页面尝试兼容复制，仍失败则选中文本供手动复制。iframe 高度由主站控制，本页不会强行修改父页或发送私有高度协议。
- 更新后仍看到旧版本，请检查静态托管或 CDN 的 HTML 缓存。源码与发布版均应一起更新。
