import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root = new URL('./', import.meta.url);
const read = file => fs.readFileSync(new URL(file, root), 'utf8').replaceAll('\r\n','\n');
const load = (file, name) => vm.runInNewContext(`${read(file)}\n${name}`);
const config = load('config.js','site');
const icons = load('icons.js','icons');
for (const [name, file] of Object.entries(icons)) {
  const mime = file.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
  icons[name] = `data:${mime};base64,${fs.readFileSync(new URL(file,root)).toString('base64')}`;
}
for (const key of ['mainUrl','apiBase', ...Object.keys(config.paths), 'catalogUrl']) {
  const value = config.paths[key] ?? config[key];
  if (!value) continue;
  const absolute = ['mainUrl','apiBase'].includes(key);
  const url = new URL(value, absolute ? undefined : 'https://localhost/');
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || (absolute && (url.search || url.hash))) {
    throw Error(`Invalid URL: ${key}`);
  }
}
const html = read('index.html')
  .replace('<link rel="stylesheet" href="./styles.css">', () => `<style>\n${read('styles.css')}</style>`)
  .replace(/<script src="\.\/(\w+)\.js"><\/script>/g, (_,name) => {
    const js = name === 'icons' ? `const icons = ${JSON.stringify(icons)};` : read(`${name}.js`);
    new vm.Script(js, {filename:`${name}.js`});
    return `<script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`;
  });
const dist = new URL('dist/',root);
fs.mkdirSync(dist, {recursive:true});
fs.writeFileSync(new URL('index.html',dist),html);
console.log(`Built ${fileURLToPath(dist)}index.html (${Buffer.byteLength(html)} bytes)`);
if (!config.mainUrl) console.log('Demo mode: set mainUrl in config.js before publishing.');
