// Only public, validated model identifiers and the configured endpoint are interpolated.
function makeExample(tab, base, model, lang) {
  const zh = lang === 'zh';
  const url = JSON.stringify(base);
  const shellUrl = base.replaceAll("'", "'\\''");
  switch (tab) {
    case 'Python':
      return {file:'quickstart.py', hint:zh ? '安装依赖：pip install openai' : 'Install with pip install openai', code:`import os
from openai import OpenAI

client = OpenAI(
    base_url=${url},
    api_key=os.environ["API_KEY"],
)
response = client.chat.completions.create(
    model="${model}",
    messages=[{"role": "user", "content": "Hello!"}],
)
print(response.choices[0].message.content)`};
    case 'JavaScript':
      return {file:'quickstart.mjs', hint:zh ? '在 Node.js 服务端运行。安装依赖：npm install openai' : 'Run on Node.js only. Install with npm install openai', code:`import OpenAI from "openai";

const client = new OpenAI({
  baseURL: ${url},
  apiKey: process.env.API_KEY,
});
const response = await client.chat.completions.create({
  model: "${model}",
  messages: [{ role: "user", content: "Hello!" }],
});
console.log(response.choices[0].message.content);`};
    case 'Codex':
      return {file:'~/.codex/config.toml', hint:zh ? '合并到已有配置，使用支持 Responses API 的模型和渠道。' : 'Merge into your config. Requires a Responses-compatible model and channel.', code:`model_provider = "gateway"
model = "${model}"

[model_providers.gateway]
name = "Gateway"
base_url = ${url}
env_key = "API_KEY"
wire_api = "responses"`};
    case 'Claude Code':
      return {file:'Bash · Claude Code', hint:zh ? '选择支持 Anthropic Messages 的 Claude 模型，地址不含 /v1。' : 'Use a Claude model with Anthropic Messages support. Omit /v1.', code:`export ANTHROPIC_BASE_URL='${shellUrl}'
export ANTHROPIC_AUTH_TOKEN="$API_KEY"
export ANTHROPIC_MODEL='${model}'

claude`};
    case 'OpenCode':
      return {file:'opencode.jsonc · v2', hint:zh ? `合并到 OpenCode v2 配置，选择 gateway/${model}。` : `Merge into OpenCode v2 config and select gateway/${model}.`, code:`{
  "providers": {
    "gateway": {
      "name": "Gateway",
      "env": ["API_KEY"],
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": { "baseURL": ${url} },
      "models": { "${model}": { "name": "${model}" } }
    }
  }
}`};
    default:
      return {file:'Bash · cURL', hint:zh ? '在本地终端执行，确认已设置 API_KEY 环境变量。' : 'Run in a local shell with API_KEY set.', code:`curl '${shellUrl}/chat/completions' \\
  -H "Authorization: Bearer $API_KEY" \\
  -H 'Content-Type: application/json' \\
  -d '{
    "model": "${model}",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`};
  }
}
