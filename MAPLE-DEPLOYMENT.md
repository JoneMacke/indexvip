# 枫叶原生首页适配

## 范围

- 目标：`https://ai.katioai.com`，系统名枫叶站。
- 使用 NewAPI 原生 `HomePageContent` 内嵌 HTML；不升级 NewAPI、不改数据库业务数据、不替换反代，不更改桃子页面。
- 本分支保留原始 index.html/styles.css/script.js，单独使用 `build-maple.mjs` 生成站点版本。

## 构建

```sh
npm run build
node build-maple.mjs
```

产物：
- `maple-dist/homepage.html`：可设置为 HomePageContent 的完整内容。
- `maple-dist/preview.html`：独立离线预览，不用于直接替换 NewAPI 入口。

## 内容规则

- 创建账号：`/sign-up`；模型广场：`/pricing`；控制台：`/dashboard`。
- 接入说明：`https://docs.katioai.com`。
- API 基址：`https://ai.katioai.com/v1`。
- 代码使用环境变量 MAPLE_API_KEY 和 MAPLE_MODEL，不包含真实密钥。
- 移除演示购买链接、未验证企业承诺、固定负载、伪实时状态和无功能的切换/复制按钮。
- 使用 Chat Completions 示例，不声称 Responses 支持。
- 图标内嵌，无外部字体及脚本依赖。

## 发布门禁

1. 使用有权限的管理账号，重新读取 `/api/status` 与 `/api/home_page_content`，核对域名和系统名称。
2. 保存原 HomePageContent 及必要配置到受限备份目录，校验可读。预检时原值是 `https://index.katioai.com`；它不是永久常量，发布前必须重新读取，若变更则暂停。
3. 仅更新 `HomePageContent`，不修改 Footer/About 等相邻字段。
4. 保存后从公开接口读回，与 `homepage.html` 对比。
5. 在实际 NewAPI Shadow DOM 中验收桌面、平板、手机、明暗主题；独立预览通过不代表生产验收。
6. 验证注册、登录、模型广场、控制台及 API 鉴权行为，检查容器未重启且无新异常；有批准的凭据时另行验证付费调用及流式请求。
7. 若失败，通过管理配置恢复发布前的原值并重新验证。

## 当前交付状态

仅完成源码适配与离线预览测试，未上线。预检 SSH 连接超时且浏览器没有管理员登录；不可据此声称完成生产发布或实际 API 调用验收。
