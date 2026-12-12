// 唯一的站点配置入口。全部内容公开，切勿填写密钥。修改后运行 npm run build。
const site = {
  name: '桃子',
  // New API 主站根地址（不是模板地址）。留空时相对路径入口隐藏。
  mainUrl: 'https://new.lume.qzz.io/',
  apiBase: '', // 使用桃子站点下的 /v1
  parentOrigins: ['https://new.lume.qzz.io'],
  language: 'zh',
  theme: 'auto',
  accent: '#f06d54',
  hero: {
    zh: {title: '让每一次智能调用', accent: '都快人一步', intro: '一个接口连接主流模型与兼容渠道，按需使用模型服务。'},
    en: {title: 'Move every AI call', accent: 'one step faster', intro: 'One interface for mainstream models and compatible channels.'}
  },
  paths: {
    tokens: 'keys', login: 'sign-in', pricing: 'pricing',
    docs: 'pricing', shop: 'console/topup', support: '', status: ''
  },
  show: { catalog: true, tools: true, faq: true },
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
  // 仅用于首页展示，不代表匿名访客对这些模型拥有权限。
  models: [
    { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', provider: 'OpenAI', icon: 'openai' },
    { id: 'claude-opus', name: 'Claude Opus', provider: 'Anthropic', icon: 'anthropic' },
    { id: 'gemini-pro', name: 'Gemini Pro', provider: 'Google', icon: 'gemini' },
    { id: 'deepseek-flash', name: 'DeepSeek Flash', provider: 'DeepSeek', icon: 'deepseek' },
    { id: 'grok-3', name: 'Grok', provider: 'xAI', icon: 'grok' },
    { id: 'kimi-k2', name: 'Kimi', provider: 'Moonshot AI', icon: 'kimi' }
  ],
  catalogUrl: ''
};
