import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
let html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
let css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
function replace(oldText, newText) {
  assert.ok(html.includes(oldText), `Missing source marker: ${oldText}`);
  html = html.replaceAll(oldText, newText);
}
replace('桃子', '枫叶');
replace('https://new.lume.qzz.io/v1', 'https://ai.katioai.com/v1');
replace('href="/register"', 'href="/sign-up"');
replace('href="/login"', 'href="/sign-in"');
replace('href="/models"', 'href="https://docs.katioai.com"');
replace('GPT-5', 'GPT 系列');
replace('Claude Opus', 'Claude 系列');
replace('Gemini Pro', 'Gemini 系列');
replace('<span><i class="chip-logo deepseek">D</i> DeepSeek</span>', '<span><i class="chip-logo deepseek">x</i> xAI 系列</span>');
replace('aria-label="热门模型"', 'aria-label="模型生态示意，实际可用模型以模型广场为准"');
replace('api.gateway / live', 'api.gateway / 示意');
replace('SECURE', '接入流程');
replace('<span class="load">24%</span>', '');
replace('<span class="load">41%</span>', '');
replace('<span class="load">18%</span>', '');
replace('POST /v1/responses', 'POST /v1/chat/completions');
replace('<span>示例响应</span>', '<span>流程示意 · 非实时监控</span>');
replace('其余的路由、容灾和性能优化，全部自动完成。', '按模型广场中的可用模型与接口说明完成接入，余额与调用记录在控制台查看。');
replace('一次配置，全模型可用', '统一入口，按需选用模型');
replace('兼容 OpenAI 标准协议，不需要重写业务代码。一个 API Key 即可按需调用不同厂商的前沿模型。', '采用 OpenAI 兼容调用方式。不同模型的参数、接口与可用性，请以枫叶模型广场和文档为准。');
replace('<span class="copy-code">复制</span>', '<span class="copy-code">代码示例</span>');
const codeStart = html.indexOf('<pre><code>');
const codeEnd = html.indexOf('</code></pre>', codeStart);
assert.ok(codeStart > 0 && codeEnd > codeStart);
html = html.slice(0, codeStart) + `<pre><code><em>import</em> OpenAI <em>from</em> <b>"openai"</b>;

<em>const</em> client = <em>new</em> OpenAI({
  baseURL: <b>"https://ai.katioai.com/v1"</b>,
  apiKey: process.env.MAPLE_API_KEY
});

<em>const</em> result = <em>await</em> client.chat.completions.create({
  model: process.env.MAPLE_MODEL,
  messages: [{ role: <b>"user"</b>, content: <b>"你好"</b> }]
});</code></pre>` + html.slice(codeEnd + '</code></pre>'.length);
replace('CONNECTED · 200 OK', '示例代码 · 请设置密钥和可用模型');
replace('<span>LIVE</span><small> STATUS</small>', '<span>用量</span><small> 控制台查询</small>');
replace('三分钟，完成第一次调用', '三个步骤，开始接入');
replace('选择你需要的模型，即刻投入生产使用。', '选择已开放的模型，先完成一次测试调用。');
const pricingStart = html.indexOf('      <section class="pricing-section');
const pricingEnd = html.indexOf('      <section class="final-cta', pricingStart);
assert.ok(pricingStart > 0 && pricingEnd > pricingStart);
html = html.slice(0, pricingStart) + `      <section class="pricing-section section-wrap" id="pricing">
        <div class="pricing-heading"><div><p class="overline">模型与用量</p><h2>先了解模型，再开始使用</h2></div></div>
        <div class="pricing-grid">
          <article class="price-card">
            <div class="plan-line"><span class="plan-icon">◇</span><span>模型广场</span></div>
            <p>查看当前开放的模型、分组与计费信息</p>
            <div class="price custom"><strong>按需选择</strong></div>
            <ul><li>可用模型以站点实时展示为准</li><li>查看模型价格与接口说明</li><li>不同分组和模型可能有不同规则</li><li>调用前确认余额与模型权限</li></ul>
            <a class="button button-outline full" href="/pricing" target="_top">查看模型与价格</a>
          </article>
          <article class="price-card">
            <div class="plan-line"><span class="plan-icon">▱</span><span>账户控制台</span></div>
            <p>在自己的账户中管理密钥与使用记录</p>
            <div class="price custom"><strong>清晰可查</strong></div>
            <ul><li>管理账户访问密钥</li><li>查看账户余额与使用记录</li><li>按控制台实际规则管理额度</li><li>请勿在公开页面提交密钥</li></ul>
            <a class="button button-outline full" href="/dashboard" target="_top">进入控制台</a>
          </article>
        </div>
        <p class="pricing-note">此页为产品介绍，非实时监控。模型、价格、余额与用量以枫叶站模型广场及控制台显示为准。</p>
      </section>

` + html.slice(pricingEnd);
// No executable scripts, external font dependencies, fake controls or runtime data calls.
html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<link\b[^>]*>/gi, '');
css += `
/* Maple native HTML: self-contained and usable without scripts. */
:host { display:block; width:100%; color:var(--text); font-family:var(--sans); }
.maple-home { color:var(--text); background:var(--bg); font-family:var(--sans); -webkit-font-smoothing:antialiased; overflow-x:clip; }
.maple-home .hero-spacer { height:150px; }
.maple-home .gateway-grid { grid-template-columns:minmax(0,230px) minmax(30px,1fr) minmax(150px,210px) minmax(30px,1fr) minmax(0,230px); }
.maple-home .flow-card { min-width:0; }
.maple-home .flow-card small { white-space:normal; }
.maple-home .code-demo { min-width:0; max-width:100%; }
.maple-home .code-demo pre { white-space:pre-wrap; overflow-wrap:anywhere; }
.maple-home .availability span { font-size:60px; }
.maple-home .copy-code { cursor:default; }
.maple-home .terminal-strip { height:auto; min-height:46px; flex-wrap:wrap; padding-block:10px; }
.maple-home .ping { display:none; }
.maple-home .hero-copy,.maple-home .pricing-note { text-wrap:pretty; }
@media(max-width:960px) { .maple-home .gateway-grid { grid-template-columns:minmax(0,1fr) 30px 150px 30px minmax(0,1fr); padding-inline:20px; } }
@media(max-width:760px) { .maple-home .gateway-grid { grid-template-columns:minmax(0,1fr); padding:28px 18px; } .maple-home .hero-spacer { height:80px; } .maple-home .feature-wide { min-width:0; } }
@media(max-width:420px) { .maple-home .hero-spacer { height:48px; } .maple-home .hero-title { font-size:clamp(30px,9.4vw,41px); letter-spacing:-.06em; } .maple-home .section-heading h2,.maple-home .pricing-heading h2 { font-size:34px; } .maple-home .price.custom strong { font-size:34px; } }
`;
const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1];
assert.ok(body);
const payload = `<style>\n${css}\n</style>\n<div class="maple-home" lang="zh-CN" data-homepage="indexvip-maple-v1">${body}</div>`;
assert.ok(!/桃子|new\.lume|example\.com|proces\.\.\.pan|\bSLA\b|客户成功|<script|<link|<button/i.test(payload), 'Forbidden content: ' + payload.match(/桃子|new\.lume|example\.com|proces\.\.\.pan|\bSLA\b|客户成功|<script|<link|<button/i)?.[0]);
assert.ok(!/<span class="load">/.test(body));
assert.ok(payload.includes('process.env.MAPLE_API_KEY') && payload.includes('process.env.MAPLE_MODEL'));
assert.ok(payload.includes('href="/sign-up"') && payload.includes('href="/pricing"'));
const out = path.join(root, 'maple-dist');
fs.mkdirSync(out, {recursive:true});
fs.writeFileSync(path.join(out, 'homepage.html'), payload);
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>枫叶首页 · 隔离预览</title></head><body style="margin:0">${payload}</body></html>`);
console.log(JSON.stringify({site:'枫叶站', mode:'inline', bytes:Buffer.byteLength(payload), output:'maple-dist/homepage.html', assertions:'passed'}));
