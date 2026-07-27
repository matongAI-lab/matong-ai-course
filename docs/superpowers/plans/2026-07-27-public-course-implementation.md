# 《马桶上的AI课》公开学习版 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从私有 Presenter 课件派生一个不含提词稿、可离线放映、可直接发布到 GitHub Pages 的 59 页公开学习版仓库。

**Architecture:** 私有源文件只作为只读输入，公开仓库不复制源文件。公开版使用单文件 `index.html` 保存经过清理的幻灯片数据与观众模式代码，项目规则和来源分别由 README、许可、免责声明和贡献说明承载；一个本地验证脚本检查页数、私有关键词、身份信息与文件边界。

**Tech Stack:** HTML5、CSS3、原生 JavaScript、Node.js 24（仅用于本地验证）、Git。

## Global Constraints

- 公开课程名称固定为《马桶上的AI课：职场AI协作入门精华版》。
- 作者固定为“黄晨征”。
- 公司固定为“上海微迪加信息技术有限公司”。
- 联系邮箱固定为 `huangchenzheng@weidijia.cn`。
- 公众号固定为“坐在马桶仰望AI”。
- 仅允许个人免费学习；禁止收费培训、企业内训、商业项目、打包销售、付费分发、公开修改版和去除署名。
- 私有源文件 `../presenter-入门精华版-v1.html` 只能读取，不能修改或复制进公开仓库。
- `../马桶上的AI课-59页提词稿.md` 与 `../马桶上的AI课-59页PPT内容.md` 不得进入公开仓库。
- 公开 HTML 不得包含逐页 `script` 讲稿字段、Presenter/Teleprompter 模式、讲课停顿、语气或转场说明。
- 公开 HTML 必须为无外部依赖的单文件，可离线直接打开。
- 本阶段不创建远程 GitHub 仓库、不推送、不启用 GitHub Pages。

---

### Task 1: 建立公开仓库保护边界与验证器

**Files:**
- Create: `.gitignore`
- Create: `scripts/validate-release.mjs`

**Interfaces:**
- Consumes: 公开仓库根目录中的文件列表和 `index.html`。
- Produces: `node scripts/validate-release.mjs`，成功时退出码为 0；任何私有资产、缺失身份信息、错误页数或禁用关键词出现时退出码为 1。

- [ ] **Step 1: 写入会失败的验证脚本**

创建 `scripts/validate-release.mjs`，实现以下确定性断言：

```js
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'index.html',
  'README.md',
  'LICENSE.md',
  'DISCLAIMER.md',
  'CONTRIBUTING.md',
  'CHANGELOG.md',
  '.gitignore'
];
const forbiddenTrackedNames = [
  'presenter-入门精华版-v1.html',
  '马桶上的AI课-59页提词稿.md',
  '马桶上的AI课-59页PPT内容.md'
];
const forbiddenHtmlPatterns = [
  /script\s*:/i,
  /initPresenterMode/i,
  /mode\s*===\s*['"]presenter['"]/i,
  /teleprompter/i,
  /🔹\s*(停顿|强调|语气)/u
];
const identityStrings = [
  '黄晨征',
  '上海微迪加信息技术有限公司',
  'huangchenzheng@weidijia.cn',
  '坐在马桶仰望AI'
];

const errors = [];
for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(root, file))) errors.push(`缺少文件: ${file}`);
}
for (const file of forbiddenTrackedNames) {
  if (fs.existsSync(path.join(root, file))) errors.push(`公开仓库包含私有文件: ${file}`);
}

if (fs.existsSync(path.join(root, 'index.html'))) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/\bid\s*:\s*(\d+)/g)].map((m) => Number(m[1]));
  if (ids.length !== 59) errors.push(`幻灯片数量应为59，实际为${ids.length}`);
  if (ids[0] !== 1 || ids.at(-1) !== 59) errors.push('页码必须从1连续到59');
  for (let i = 0; i < ids.length; i += 1) {
    if (ids[i] !== i + 1) errors.push(`第${i + 1}项的id不是${i + 1}`);
  }
  for (const pattern of forbiddenHtmlPatterns) {
    if (pattern.test(html)) errors.push(`HTML包含禁用内容: ${pattern}`);
  }
  for (const value of identityStrings) {
    if (!html.includes(value)) errors.push(`HTML缺少身份信息: ${value}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('公开版验证通过：59页、身份信息完整、无提词器或提词稿内容。');
```

- [ ] **Step 2: 运行验证器并确认失败**

Run:

```powershell
& 'C:\Users\huang\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' scripts/validate-release.mjs
```

Expected: FAIL，至少报告缺少 `index.html`、`README.md`、`LICENSE.md`、`DISCLAIMER.md`、`CONTRIBUTING.md`、`CHANGELOG.md`。

- [ ] **Step 3: 写入私有资产忽略规则**

`.gitignore` 使用以下规则：

```gitignore
# Private course sources and presenter assets
presenter-*.html
*提词稿*
*讲稿*
*speaker-notes*
*teleprompter*

# Local and editor files
.DS_Store
Thumbs.db
.idea/
.vscode/
*.tmp
```

- [ ] **Step 4: 验证 Git 边界**

Run:

```powershell
git status --short
git ls-files
```

Expected: 公开仓库中不存在三个私有文件名；新出现的只有 `.gitignore`、验证脚本和设计/计划文档。

- [ ] **Step 5: 提交保护边界**

```powershell
git add .gitignore scripts/validate-release.mjs
git commit -m "chore: protect private course assets"
```

---

### Task 2: 创建不含提词稿的 59 页观众版 HTML

**Files:**
- Create: `index.html`
- Read only: `../presenter-入门精华版-v1.html`
- Modify: `scripts/validate-release.mjs`

**Interfaces:**
- Consumes: 私有 HTML 中每个对象的 `id`、`type`、`ch` 和 `html` 字段。
- Produces: `index.html` 中的 `const slides = [...]`，每个对象仅含 `id`、`type`、`ch`、`html`；观众放映控制器提供 `renderSlide(index)`、`go(delta)`、`toggleFullscreen()`。

- [ ] **Step 1: 建立只包含展示字段的幻灯片数据**

从私有 HTML 的 `const S` 数组逐页复制以下字段：

```js
{
  id: 1,
  type: 'cover',
  ch: '封面',
  html: `<div class="cover-title">……</div>`
}
```

明确不复制 `script` 字段，也不复制 `PRESENTER / TELEPROMPTER MODE` 之后的任何提词器样式或逻辑。

- [ ] **Step 2: 完成高风险内容清理**

对公开版幻灯片执行以下精确改写：

```text
“真实案例 R01/R04/R12” → “脱敏案例”
“案例 B5/C17” → “公开案例提醒”或“教学示例”
删除所有 R01、R04、R12、B5、C17 内部编号
“永远拒绝第一轮回复” → “重要任务不要直接接受第一轮回复”
“90%是一个人加一台电脑” → 删除
“800万项目、8万字、两天完成” → “大型项目报告在较短周期内完成初稿与多轮打磨”
“19条、73,800元” → “部分记录被静默遗漏，造成明显金额差异”
“超过600起、到2025年底几乎每天发生” → 改为不含数量的公开案例提醒，并在免责声明中说明
“真实案例：Deep Research翻车” → “脱敏案例：调研报告溯源检查”
“30分钟扫描上百信息源” → “短时间汇总大量公开信息”
```

- [ ] **Step 3: 加入公开身份与许可提示**

首页元信息改为：

```html
<div class="cover-meta">
  6节 · 59页 · 约100分钟<br>
  黄晨征 · 上海微迪加信息技术有限公司
</div>
```

第 59 页加入：

```html
<div class="cover-meta">
  作者：黄晨征 · 上海微迪加信息技术有限公司<br>
  公众号：坐在马桶仰望AI · huangchenzheng@weidijia.cn<br>
  仅限个人免费学习，禁止商业使用
</div>
```

放映界面右下角加入不遮挡正文的简短标识：

```html
<div class="copyright">© 黄晨征 · 仅限个人学习</div>
```

- [ ] **Step 4: 实现观众放映控制**

实现并绑定：

```js
function renderSlide(index) { /* 将 slides[index].html 渲染到 .slide-inner */ }
function go(delta) { /* 限制在 0..58 并调用 renderSlide */ }
function toggleFullscreen() { /* 使用 requestFullscreen/exitFullscreen */ }

document.addEventListener('keydown', (event) => {
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(event.key)) go(1);
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) go(-1);
  if (event.key.toLowerCase() === 'f') toggleFullscreen();
});
```

保留上一页、下一页、全屏按钮和 `当前页 / 59` 页码；加入触屏左右滑动，滑动阈值为 50px。

- [ ] **Step 5: 扩展验证器检查清理结果**

在 `forbiddenHtmlPatterns` 中加入：

```js
/\b(R01|R04|R12|B5|C17)\b/,
/73[,\s]?800/,
/800万/,
/8万字/,
/90%是/,
/永远拒绝第一轮回复/,
/真实案例/
```

同时断言 HTML 包含：

```js
['重要任务不要直接接受第一轮回复', '仅限个人免费学习，禁止商业使用']
```

- [ ] **Step 6: 运行静态验证**

Run:

```powershell
& 'C:\Users\huang\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' scripts/validate-release.mjs
```

Expected: 仍然只因文档文件尚未创建而失败；不得报告页数、身份信息、提词稿或高风险内容错误。

- [ ] **Step 7: 提交观众版 HTML**

```powershell
git add index.html scripts/validate-release.mjs
git commit -m "feat: add sanitized 59-slide audience course"
```

---

### Task 3: 编写公开入口、许可和免责声明

**Files:**
- Create: `README.md`
- Create: `LICENSE.md`
- Create: `DISCLAIMER.md`
- Create: `CONTRIBUTING.md`
- Create: `CHANGELOG.md`

**Interfaces:**
- Consumes: 设计说明中的作者信息、公开边界和许可策略。
- Produces: 对外一致的项目介绍、个人学习许可、事实与案例说明、反馈规则和版本记录。

- [ ] **Step 1: 编写 README**

README 必须按以下顺序包含：

```markdown
# 马桶上的AI课：职场AI协作入门精华版

> 59页免费公开学习课件。作者：黄晨征，上海微迪加信息技术有限公司。
> 仅限个人免费学习，禁止商业使用。

[开始学习](./index.html)

## 你会学到什么
## 课程结构
## 如何使用
## 作者与来源
## 数据和案例说明
## 使用许可
## 反馈与咨询
```

“作者与来源”写明公众号“坐在马桶仰望AI”和邮箱 `huangchenzheng@weidijia.cn`；“使用许可”链接 `LICENSE.md`；“数据和案例说明”链接 `DISCLAIMER.md`。

- [ ] **Step 2: 编写个人学习许可**

`LICENSE.md` 明确列出：

```text
版权所有 © 2026 黄晨征、上海微迪加信息技术有限公司。
允许个人免费下载、离线浏览和制作非公开学习笔记。
未经书面授权禁止收费培训、企业内训、咨询交付、商业项目、打包销售、
付费分发、公开发布修改版、镜像仓库、移除署名和以自己的课程名义授课。
允许分享原始 GitHub 项目链接，但不得重新上传项目文件。
商业授权联系：huangchenzheng@weidijia.cn。
```

文件开头注明“本项目为源码公开的个人学习资料，不属于 OSI 定义下的开源软件许可”。

- [ ] **Step 3: 编写免责声明**

`DISCLAIMER.md` 包含四部分：

```markdown
## 教学用途
## 数据与时效性
## 脱敏案例
## AI输出责任
```

明确说明课程中的脱敏案例可能对金额、时间、行业和角色进行合并或调整；公开事实会尽力核验但不保证持续有效；学习者应对数据、法律、财务、合同和对外材料进行独立验证；课程不构成法律、财务或其他专业意见。

- [ ] **Step 4: 编写贡献说明**

`CONTRIBUTING.md` 只接受：

- 错别字与排版问题。
- 可复现的浏览器兼容问题。
- 数据来源补充与事实纠错。
- 更清晰但不改变方法论归属的表达建议。

要求通过 GitHub Issue 或邮件联系，不接受加入提词稿、商业素材或第三方客户案例。

- [ ] **Step 5: 编写版本记录**

`CHANGELOG.md` 以以下内容开始：

```markdown
# 版本记录

## 1.0.0 - 2026-07-27

- 发布59页观众版课件。
- 删除提词稿、Presenter模式及授课辅助信息。
- 对个人经历、案例编号和无法公开核实的精确数据进行脱敏。
- 增加作者来源、个人学习许可和免责声明。
```

- [ ] **Step 6: 运行完整静态验证**

Run:

```powershell
& 'C:\Users\huang\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' scripts/validate-release.mjs
```

Expected: PASS，输出“公开版验证通过：59页、身份信息完整、无提词器或提词稿内容。”

- [ ] **Step 7: 提交公开文档**

```powershell
git add README.md LICENSE.md DISCLAIMER.md CONTRIBUTING.md CHANGELOG.md
git commit -m "docs: add public learning license and release guide"
```

---

### Task 4: 浏览器放映验证与最终审计

**Files:**
- Modify if needed: `index.html`
- Modify if needed: `README.md`
- Modify if needed: `scripts/validate-release.mjs`

**Interfaces:**
- Consumes: Task 1–3 的完整公开仓库。
- Produces: 经静态检查、浏览器交互检查和 Git 边界审计的 GitHub 就绪本地仓库。

- [ ] **Step 1: 启动本地静态服务器**

Run:

```powershell
& 'C:\Users\huang\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' -e "require('http').createServer((q,s)=>require('fs').createReadStream('index.html').pipe(s)).listen(4173)"
```

Expected: 本地 `http://127.0.0.1:4173` 可打开课件。

- [ ] **Step 2: 验证首尾页和导航**

在桌面浏览器中检查：

- 首屏显示课程名、作者与公司。
- 右键/查看源代码搜索不到提词稿和 Presenter 关键词。
- 右箭头、空格和“下一页”按钮可翻页。
- 左箭头和“上一页”按钮可返回。
- 连续翻到第 59 页，页码显示 `59 / 59`。
- 第 59 页显示作者、公司、公众号、邮箱和非商业声明。
- `F` 键和全屏按钮可以进入/退出全屏。

- [ ] **Step 3: 验证移动端布局与滑动**

使用浏览器移动设备视图检查 390×844：

- 标题、表格、提示词代码块不横向溢出视口。
- 左右滑动超过 50px 可以翻页。
- 控制按钮可点击且不遮挡正文。
- 版权标识不覆盖课程主要内容。

- [ ] **Step 4: 运行隐私与内容扫描**

Run:

```powershell
$terms = 'script:`','presenter','teleprompter','initPresenterMode','R01','R04','R12','B5','C17','73,800','800万','8万字','90%是','永远拒绝第一轮回复','真实案例'
Select-String -Path index.html,README.md,LICENSE.md,DISCLAIMER.md,CONTRIBUTING.md,CHANGELOG.md -SimpleMatch -Pattern $terms
```

Expected: 无匹配结果。

- [ ] **Step 5: 审计 Git 跟踪文件**

Run:

```powershell
git status --short
git ls-files
```

Expected:

- 工作区无未提交修改。
- 跟踪列表只包含公开仓库文件和 `docs/superpowers` 设计/计划文档。
- 不包含父目录中的原始 HTML、PPT Markdown 或提词稿 Markdown。

- [ ] **Step 6: 运行最终验证器**

Run:

```powershell
& 'C:\Users\huang\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' scripts/validate-release.mjs
```

Expected: PASS，退出码 0。

- [ ] **Step 7: 提交必要的验证修正**

如果浏览器验证产生修正：

```powershell
git add index.html README.md scripts/validate-release.mjs
git commit -m "fix: finalize public course release"
```

如果没有修正，不创建空提交。
