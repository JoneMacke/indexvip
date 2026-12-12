import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = name => fs.readFileSync(new URL(name, import.meta.url),'utf8');
const {resolveSite, cleanModels, makeExample} = vm.runInNewContext(
  `${read('settings.js')}\n${read('examples.js')}\n({resolveSite, cleanModels, makeExample})`, {URL});
const base = {mainUrl:'', apiBase:'', parentOrigins:[], paths:{tokens:'keys', docs:'https://docs.example.org/start'}};

test('demo hides relative links and uses only the iframe referrer for preferences', () => {
  const s = resolveSite(base, 'https://main.example.org/');
  assert.equal(s.link('tokens'), undefined);
  assert.equal(s.endpoint, undefined);
  assert.equal(s.link('docs').target, '_blank');
  assert.deepEqual([...s.origins], ['https://main.example.org']);
});

test('main site can live under a prefix; explicit origins override the referrer', () => {
  const s = resolveSite({...base, mainUrl:'https://main.example.org/portal', parentOrigins:['https://alias.example.org:8443']}, 'https://unknown.example.org');
  assert.equal(s.link('tokens').href, 'https://main.example.org/portal/keys');
  assert.equal(s.link('tokens').target, '_top');
  assert.equal(s.endpoint, 'https://main.example.org/portal/v1');
  assert.deepEqual([...s.origins].sort(), ['https://alias.example.org:8443','https://main.example.org']);
});

test('separate API, legacy key route, no credentials or non-web links', () => {
  const s = resolveSite({...base, mainUrl:'https://main.example.org/', apiBase:'https://gateway.example.org/v1/', paths:{tokens:'console/token', docs:'javascript:void(0)', shop:'https://user:pass@example.org/'}});
  assert.equal(s.endpoint,'https://gateway.example.org/v1');
  assert.equal(s.link('tokens').href,'https://main.example.org/console/token');
  assert.equal(s.link('docs'),undefined);
  assert.equal(s.link('shop'),undefined);
});

test('catalog ignores invalid, duplicate and non-text fields', () => {
  const rows = cleanModels([null, {id:'a/b-v1:0'}, {id:'a/b-v1:0'}, {id:'bad\ninput'}, {id:'x', icon:{}}, {id:'"'}]);
  assert.deepEqual(rows.map(row => row.id),['a/b-v1:0']);
  assert.equal(cleanModels({data:[]}).length,0);
});

test('every example follows the selected model and uses an environment key', () => {
  for (const tab of ['cURL','Python','JavaScript','Codex','Claude Code','OpenCode']) {
    const {code} = makeExample(tab,'https://api.example.invalid/v1','custom-model','zh');
    assert.match(code,/custom-model/);
    assert.match(code,/API_KEY/);
    if (tab === 'OpenCode') JSON.parse(code);
    if (tab === 'cURL') JSON.parse(code.split("-d '")[1].slice(0,-1));
  }
});

test('peach site accepts the New API parent origin and resolves host links safely', () => {
  const peach = {
    ...base,
    mainUrl:'https://new.lume.qzz.io/',
    parentOrigins:['https://new.lume.qzz.io'],
    apiBase:'',
    paths:{tokens:'keys', login:'sign-in', pricing:'pricing', docs:'pricing', shop:'console/topup'}
  };
  const s = resolveSite(peach, '');
  assert.equal(s.endpoint, 'https://new.lume.qzz.io/v1');
  assert.deepEqual([...s.origins], ['https://new.lume.qzz.io']);
  assert.equal(s.link('tokens').href, 'https://new.lume.qzz.io/keys');
  assert.equal(s.link('tokens').target, '_top');
  assert.equal(s.link('pricing').href, 'https://new.lume.qzz.io/pricing');
  assert.equal(s.link('pricing').target, '_top');
  assert.equal(s.link('login').href, 'https://new.lume.qzz.io/sign-in');
  assert.equal(s.link('login').target, '_top');
  assert.equal(s.link('shop').href, 'https://new.lume.qzz.io/console/topup');
  assert.equal(s.link('shop').target, '_top');
  assert.equal(s.link('docs').href, 'https://new.lume.qzz.io/pricing');
  assert.equal(s.link('docs').target, '_top');
});

test('embedded documents use one Chinese language and hide duplicate site navigation', () => {
  const source = read('script.js');
  const styles = read('styles.css');
  const html = read('index.html');
  assert.match(source, /window\.parent !== window/);
  assert.match(source, /root\.classList\.add\('iframe-embed'\)/);
  assert.match(source, /const lang = 'zh'/);
  assert.doesNotMatch(source, /data\.lang/);
  assert.doesNotMatch(html, /id="language"/);
  assert.match(styles, /\.embedded header \{display:none\}/);
  assert.match(styles, /\.iframe-embed body \{overflow-x:hidden\}/);
});

test('featured model cards resolve bundled provider logos', () => {
  const site = vm.runInNewContext(`${read('config.js')}\nsite`);
  const icons = vm.runInNewContext(`${read('icons.js')}\nicons`);
  for (const [id, icon] of [['deepseek-flash','deepseek'], ['grok-3','grok'], ['kimi-k2','kimi']]) {
    const model = site.models.find(item => item.id === id);
    assert.equal(model?.icon, icon);
    assert.ok(icons[icon]);
    assert.ok(fs.existsSync(new URL(icons[icon], import.meta.url)));
  }
});

test('release is one self-contained HTML file with valid scripts', () => {
  const html = read('dist/index.html');
  assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"|assets\/icons\/|example\.com\/shop/);
  assert.match(html,/new\.lume\.qzz\.io/);
  assert.match(html,/data:image\/svg\+xml;base64,/);
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);
  assert.ok(scripts.length > 0);
  new vm.Script(scripts.join('\n'));
});
