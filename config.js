// 唯一的站点配置入口。全部内容公开，切勿填写密钥。修改后运行 npm run build。
const site = {
  name: 'ModelHub',
  // New API 主站根地址（不是模板地址）。留空时相对路径入口隐藏。
  mainUrl: '',
  apiBase: '', // 留空时使用主站下的 /v1；也可指定独立的 API 地址，包含 /v1
  parentOrigins: [], // 额外允许同步主题和语言的主站 origin，含协议和端口
  language: 'zh', // zh / en
  theme: 'auto', // auto / light / dark
  accent: '#ed592f',
  // 自定义标题、强调文字和副标题。请保留中英文两组字段。
  hero: {
    zh: {title: '一个接口，', accent: '连接多种模型', intro: '沿用现有的 SDK 和开发工具。配置接口地址和密钥，通过模型 ID 切换服务。'},
    en: {title: 'One API, ', accent: 'many models', intro: 'Keep your SDK and tools. Set your endpoint and key, then switch models by ID.'}
  },
  paths: {
    tokens: 'keys', pricing: 'pricing', // 旧版令牌页可换成 'console/token'
    docs: '', shop: '', support: '', status: '' // 可选：主站相对路径或完整 HTTPS 链接
  },
  show: { catalog: true, tools: true, faq: true },
  // 流转图每侧 3 个节点，icon 为 icons.js 中的键。tab 对应示例名称，留空时只展示。
  clients: [
    { name:'Codex', icon:'codex', tab:'Codex' },
    { name:'Claude Code', icon:'claudecode', tab:'Claude Code' },
    { name:'OpenCode', icon:'opencode', tab:'OpenCode' }
  ],
  providers: [
    { name:'OpenAI', icon:'openai', provider:'OpenAI' },
    { name:'Anthropic', icon:'anthropic', provider:'Anthropic' },
    { name:'Gemini', icon:'gemini', provider:'Google' }
  ],
  // 仅展示配置的对话模型，不推断实际权限。请替换为主站分组可用的准确 ID。
  models: [
    { id: 'gpt-5', name: 'GPT-5', provider: 'OpenAI', icon: 'openai' },
    { id: 'claude-opus', name: 'Claude Opus', provider: 'Anthropic', icon: 'anthropic' },
    { id: 'gemini-pro', name: 'Gemini Pro', provider: 'Google', icon: 'gemini' }
  ],
  // 可选：自有公开模型清单（JSON 数组，字段同 models），失败时回退到上面的配置。
  catalogUrl: ''
};
