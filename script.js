// Runs as a classic script so New API's opaque-origin iframe needs no module CORS.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const root = document.documentElement;
  const embedded = window.parent !== window;
  root.classList.toggle('embedded', embedded);
  root.style.setProperty('--accent', site.accent);
  all('svg:not([viewBox])').forEach(svg => svg.setAttribute('viewBox', '0 0 24 24'));
  all('[data-brand]').forEach(el => el.textContent = site.name);

  const text = {
    zh: {
      ...site.hero.zh,
      start:'快速接入', browse:'浏览模型', catalog:'模型目录', guide:'接入指南', faq:'常见问题', console:'获取密钥',
      pricing:'查看模型价格', docs:'接入文档', shop:'商城', support:'联系支持', status:'服务状态', top:'返回顶部 ↑',
      note:'选择模型，查看对应的调用示例。可用范围和价格以主站分组为准。',
      demo:'以下为示例模型。选择一张卡片，即可预览对应的接入代码。',
      step1:'创建 API 密钥', keyHelp:'在主站控制台创建令牌，将它保存到本地环境变量 API_KEY。请勿在网页中填写密钥。',
      create:'前往令牌管理', step2:'确认接口地址', step3:'选择模型 ID', copy:'复制', copied:'已复制',
      manual:'内容已选中，请手动复制', unavailable:'请长按或选中内容复制', placeholder:'示例地址，使用前请替换为你的 API 地址。',
      theme:'切换明暗主题', language:'Switch to English', copyBase:'复制接口地址',
      questions:[
        ['在哪里获取 API 密钥？','登录主站，进入控制台的令牌管理，按需要选择分组并创建令牌。请将密钥保存在安全的位置，不要发到聊天群或提交到代码仓库。'],
        ['为什么提示模型不可用？','请核对模型 ID、令牌所属分组和接口类型。相同模型在不同分组的权限可能不同，示例名称不代表账号已经开通。'],
        ['接口地址需要加 /v1 吗？','使用本页的 OpenAI 兼容示例时，基础地址包含 /v1。若客户端会自动添加版本路径，请勿重复填写。Claude Code 示例使用不含 /v1 的网关地址。'],
        ['如何查询费用和用量？','模型定价以主站价格页为准。登录后可在控制台查看余额和调用记录，按模型或时间核对实际消耗。']
      ]
    },
    en: {
      ...site.hero.en,
      start:'Quickstart', browse:'Models', catalog:'Model catalog', guide:'Setup guide', faq:'FAQ', console:'Get API key',
      pricing:'Model pricing', docs:'Documentation', shop:'Shop', support:'Support', status:'Service status', top:'Back to top ↑',
      note:'Select a model to generate an example. Access and pricing depend on your account group.',
      demo:'These are example models. Select a card to preview the setup code.',
      step1:'Create an API key',keyHelp:'Create a token in the dashboard and save it locally as API_KEY. Never paste your key into this page.',
      create:'Manage tokens',step2:'Check your endpoint',step3:'Choose a model ID',copy:'Copy',copied:'Copied',
      manual:'Text selected. Copy it manually.',unavailable:'Select or long-press the text to copy it.',placeholder:'Replace the example URL with your API endpoint.',
      theme:'Toggle color theme',language:'切换到中文',copyBase:'Copy endpoint',
      questions:[
        ['Where do I get an API key?','Sign in to the dashboard and create a token for your group. Keep it private and out of chat messages and source control.'],
        ['Why is a model unavailable?','Check the exact model ID, token group and API protocol. A sample model may not be enabled for your account.'],
        ['Should I include /v1?','The OpenAI-compatible examples include /v1. Omit it if your client appends the version automatically. The Claude Code example uses the gateway root instead.'],
        ['How do I check usage and costs?','See pricing on the main site. Sign in to review your balance and request history by model and date.']
      ]
    }
  };
  let lang = site.language === 'en' ? 'en' : 'zh';
  const t = key => text[lang][key];
  const element = (tag, label, className) => {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (className) node.className = className;
    return node;
  };
  const {endpoint, origins, feed, link} = resolveSite(site, document.referrer);
  const api = endpoint || 'https://api.example.invalid/v1';
  const dark = matchMedia('(prefers-color-scheme: dark)');
  let theme = site.theme;
  function applyTheme() {
    const isDark = theme === 'dark' || (theme === 'auto' && dark.matches);
    root.dataset.theme = isDark ? 'dark' : 'light';
    $('#theme use').setAttribute('href', isDark ? '#sun' : '#moon');
  }
  dark.addEventListener('change', applyTheme);
  $('#theme').onclick = () => {
    theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  };
  $('#language').onclick = () => translate(lang === 'zh' ? 'en' : 'zh');
  window.addEventListener('message', ({source, origin, data}) => {
    if (!embedded || source !== window.parent || !origins.has(origin) || !data) return;
    if (['light','dark','auto'].includes(data.themeMode)) {
      theme = data.themeMode;
      applyTheme();
    }
    if (typeof data.lang === 'string') {
      const locale = data.lang.toLowerCase().split(/[-_]/)[0];
      translate(locale === 'zh' ? 'zh' : 'en');
    }
  });

  for (const id of ['models','faq']) {
    const hidden = !(id === 'models' ? site.show.catalog : site.show.faq);
    $(`#${id}`).hidden = hidden;
    $(`nav a[href="#${id}"]`).hidden = hidden;
  }
  if (!site.show.catalog) {
    $('#secondary').dataset.path = 'docs';
    $('#secondary span').dataset.text = 'docs';
  }
  for (const key of ['pricing','docs','shop','status','support']) {
    const a = element('a');
    a.dataset.text = key;
    a.dataset.path = key;
    $('#links').append(a);
  }
  all('[data-path]').forEach(a => {
    const url = link(a.dataset.path);
    if (!url) {
      a.hidden = true;
      return;
    }
    a.href = url.href;
    a.target = url.target;
    a.rel = 'noopener noreferrer';
  });

  function logo(icon) {
    const img = element('img');
    img.alt = '';
    img.dataset.icon = icon;
    img.src = icons[icon];
    return img;
  }
  let models = cleanModels(site.models);
  let tab = 'cURL';
  const modelSelect = $('#model');
  const tools = site.show.tools ? site.clients.filter(item => ['Codex','Claude Code','OpenCode'].includes(item.tab)) : [];
  const tabs = ['cURL','Python','JavaScript', ...new Set(tools.map(item => item.tab))];
  function chooseTab(name) {
    tab = name;
    if (tab === 'Claude Code' || tab === 'Codex') {
      const provider = tab === 'Claude Code' ? 'Anthropic' : 'OpenAI';
      const match = models.find(item => item.provider === provider);
      if (match && !models.some(item => item.id === modelSelect.value && item.provider === provider)) modelSelect.value = match.id;
    }
    renderSample();
  }
  function chooseModel(id) {
    modelSelect.value = id;
    if (tools.some(item => item.tab === tab)) tab = 'cURL';
    renderSample();
  }
  function renderDiagram() {
    for (const [selector, entries] of [['#clients', site.clients], ['#providers', site.providers]]) {
      $(selector).replaceChildren();
      for (const item of entries) {
        const match = item.provider && models.find(model => model.provider === item.provider);
        const active = match || tabs.includes(item.tab);
        const node = element(active ? 'a' : 'div', '', 'node');
        if (active) {
          node.href = '#quickstart';
          node.onclick = () => match ? chooseModel(match.id) : chooseTab(item.tab);
        }
        if (Object.hasOwn(icons,item.icon)) node.append(logo(item.icon));
        node.append(element('span',item.name));
        $(selector).append(node);
      }
    }
  }
  for (const name of tabs) {
    const button = element('button');
    const tool = tools.find(item => item.tab === name);
    if (tool && Object.hasOwn(icons,tool.icon)) button.append(logo(tool.icon));
    button.append(name);
    button.onclick = () => chooseTab(name);
    $('#tabs').append(button);
  }
  function renderCatalog() {
    renderDiagram();
    const selected = modelSelect.value;
    $('#model-list').replaceChildren();
    modelSelect.replaceChildren();
    for (const {id, name, provider, icon} of models) {
      const card = element('a','','model-card');
      card.href = '#quickstart';
      const info = element('span','','model-info');
      if (Object.hasOwn(icons, icon)) info.append(logo(icon));
      const title = element('strong',String(name || id));
      if (provider) title.append(element('small',String(provider)));
      info.append(title);
      const code = element('code',id);
      code.append($('.primary svg').cloneNode(true));
      card.append(info,code);
      card.onclick = () => chooseModel(id);
      $('#model-list').append(card);
      modelSelect.add(new Option(id,id));
    }
    if (!models.length) modelSelect.add(new Option('MODEL_ID','MODEL_ID'));
    if (models.some(item => item.id === selected)) modelSelect.value = selected;
    chooseTab(tab);
  }
  modelSelect.onchange = renderSample;
  function renderSample() {
    const model = modelSelect.value;
    const base = tab === 'Claude Code' ? api.replace(/\/v1$/, '') : api;
    const example = makeExample(tab,base,model,lang);
    $('#base').textContent = base;
    $('#filename').textContent = example.file;
    $('#sample').textContent = example.code;
    $('#hint').textContent = (endpoint ? '' : t('placeholder') + ' ') + example.hint;
    all('#tabs button').forEach((button,index) => button.setAttribute('aria-pressed', String(tabs[index] === tab)));
  }
  function translate(locale) {
    lang = locale;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = `${site.name} · ${t('title')}${t('accent')}`;
    $('#model-note').dataset.text = endpoint ? 'note' : 'demo';
    all('[data-text]').forEach(el => el.textContent = t(el.dataset.text));
    $('#language span').textContent = lang === 'zh' ? 'EN' : '中文';
    $('#language').setAttribute('aria-label',t('language'));
    $('#theme').setAttribute('aria-label',t('theme'));
    $('[data-copy="base"]').setAttribute('aria-label',t('copyBase'));
    const questions = $('#questions');
    const open = [...questions.children].map(item => item.open);
    questions.replaceChildren();
    t('questions').forEach(([question,answer],i) => {
      const details = element('details');
      details.open = open[i] || false;
      details.append(element('summary',question),element('p',answer));
      questions.append(details);
    });
    renderSample();
  }
  let timeout;
  function notice(message) {
    clearTimeout(timeout);
    $('#notice').textContent = message;
    timeout = setTimeout(() => $('#notice').textContent = '', 2800);
  }
  all('[data-copy]').forEach(button => button.onclick = async () => {
    const target = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(target.textContent);
      notice(t('copied'));
    } catch {
      // New API may not delegate clipboard-write to its iframe.
      const selection = window.getSelection();
      if (!selection) return notice(t('unavailable'));
      selection.selectAllChildren(target);
      try {
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          return notice(t('copied'));
        }
      } catch { /* Keep the text selected for manual copy. */ }
      notice(t('manual'));
    }
  });
  applyTheme();
  renderCatalog();
  translate(lang);
  if (feed) {
    fetch(feed, {credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(5000)})
      .then(response => response.ok ? response.json() : [])
      .then(rows => {
        const items = cleanModels(rows);
        if (items.length) {
          models = items;
          renderCatalog();
        }
      }).catch(() => console.warn('Model catalog unavailable; using configured list.'));
  }
})();
