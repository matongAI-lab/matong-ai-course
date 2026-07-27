# 微信公众号关注入口 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为59页公开课程增加首次访问关注遮罩、每页固定二维码、二维码放大层和结束页关注入口，并重新发布到 GitHub Pages。

**Architecture:** 二维码以本地静态资源保存。`index.html` 内包含两个相互独立的对话层：不可跳过的首次关注确认层和可关闭的二维码放大层；`sessionStorage` 只记录当前会话的自我确认，不收集或上传用户信息。现有验证器增加资源、DOM标记和关键逻辑检查，浏览器测试覆盖桌面与移动端。

**Tech Stack:** HTML5、CSS3、原生 JavaScript、sessionStorage、Node.js验证脚本、GitHub Pages。

## Global Constraints

- 二维码原图必须保持像素内容不变，不重新生成或重绘。
- 公众号名称固定为“坐在马桶仰望AI”。
- 首次关注遮罩不得通过关闭按钮、背景点击或 Escape 跳过。
- 页面不得宣称能够真实验证微信关注状态。
- 不采集微信号、手机号、Cookie或其他个人信息。
- 不引入统计、追踪、第三方二维码或外部JavaScript。
- 59页课件、非商业声明、键盘和按钮翻页必须继续有效。
- 不得引入提词稿、Presenter或Teleprompter内容。

---

### Task 1: 加入二维码资产与失败验证

**Files:**
- Create: `assets/wechat-qr.jpg`
- Modify: `scripts/validate-release.mjs`

**Interfaces:**
- Consumes: `C:\Users\huang\AppData\Local\Temp\codex-clipboard-9ff8751b-99ba-4239-8844-0d3700b3fa10.jpg`
- Produces: `assets/wechat-qr.jpg` 及针对二维码入口的静态验证。

- [ ] **Step 1: 扩展验证器并确认失败**

验证器新增断言：

```js
const qrPath = path.join(root, 'assets', 'wechat-qr.jpg');
if (!fs.existsSync(qrPath)) errors.push('缺少公众号二维码: assets/wechat-qr.jpg');

const followGateStrings = [
  'follow-gate',
  'follow-confirm',
  'wechat-dock',
  'qr-lightbox',
  'matongAiFollowConfirmed',
  '我已关注，开始学习',
  '静态网页无法验证关注状态',
  'assets/wechat-qr.jpg'
];
for (const value of followGateStrings) {
  if (!html.includes(value)) errors.push(`HTML缺少公众号入口: ${value}`);
}
```

Run:

```powershell
node scripts/validate-release.mjs
```

Expected: FAIL，报告缺少二维码资产和公众号入口标记。

- [ ] **Step 2: 复制二维码原图**

```powershell
New-Item -ItemType Directory -Force assets
Copy-Item -LiteralPath 'C:\Users\huang\AppData\Local\Temp\codex-clipboard-9ff8751b-99ba-4239-8844-0d3700b3fa10.jpg' -Destination 'assets\wechat-qr.jpg'
```

复制后用 SHA-256 确认源文件与目标文件一致：

```powershell
Get-FileHash -Algorithm SHA256 <源文件>,<目标文件>
```

- [ ] **Step 3: 提交资产和失败测试**

```powershell
git add assets/wechat-qr.jpg scripts/validate-release.mjs
git commit -m "test: require WeChat follow entry"
```

---

### Task 2: 实现首次关注遮罩与会话确认

**Files:**
- Modify: `index.html`
- Modify: `scripts/validate-release.mjs`

**Interfaces:**
- Produces: `openFollowGate()`、`confirmFollow()`；使用键 `matongAiFollowConfirmed`。

- [ ] **Step 1: 添加遮罩DOM**

在课程控制条之前加入：

```html
<div id="follow-gate" class="modal follow-gate" role="dialog" aria-modal="true" aria-label="关注公众号后开始学习">
  <div class="modal-card">
    <p class="eyebrow">免费公开课程</p>
    <h1>这是一套免费公开课程</h1>
    <p>关注公众号「坐在马桶仰望AI」，持续获取AI实战方法、Prompt模板和课程更新。</p>
    <img src="assets/wechat-qr.jpg" alt="坐在马桶仰望AI公众号二维码">
    <p>扫码关注后，点击下方按钮开始学习。</p>
    <button id="follow-confirm" type="button">我已关注，开始学习</button>
    <small>静态网页无法验证关注状态，本按钮采用用户自我确认。</small>
  </div>
</div>
```

- [ ] **Step 2: 实现遮罩逻辑**

```js
const followGate = document.getElementById('follow-gate');
const followConfirm = document.getElementById('follow-confirm');
let followConfirmed = sessionStorage.getItem('matongAiFollowConfirmed') === '1';

function openFollowGate() {
  followGate.hidden = false;
  document.body.classList.add('modal-open');
  followConfirm.focus();
}

function confirmFollow() {
  followConfirmed = true;
  try { sessionStorage.setItem('matongAiFollowConfirmed', '1'); } catch {}
  followGate.hidden = true;
  document.body.classList.remove('modal-open');
}
```

`go()`、键盘翻页、控制按钮和触摸翻页在 `followConfirmed === false` 时直接返回。页面初始化时，如果没有会话确认，调用 `openFollowGate()`。

- [ ] **Step 3: 添加遮罩样式**

遮罩使用固定全屏深色背景和居中卡片；桌面二维码宽度不超过260px，移动端不超过220px。确认按钮使用现有黄色强调色；卡片高度超出视口时自身滚动。

- [ ] **Step 4: 运行验证**

```powershell
node scripts/validate-release.mjs
```

Expected: 仅因每页入口和放大层尚未实现而失败。

---

### Task 3: 实现每页二维码、放大层和结束页

**Files:**
- Modify: `index.html`
- Modify: `scripts/validate-release.mjs`

**Interfaces:**
- Produces: `openQrLightbox()`、`closeQrLightbox()`，固定按钮 `#wechat-dock` 和对话层 `#qr-lightbox`。

- [ ] **Step 1: 添加固定入口和放大层**

```html
<button id="wechat-dock" class="wechat-dock" type="button" aria-label="放大公众号二维码">
  <span class="qr-crop"><img src="assets/wechat-qr.jpg" alt=""></span>
  <span>坐在马桶仰望AI</span>
</button>

<div id="qr-lightbox" class="modal qr-lightbox" role="dialog" aria-modal="true" aria-label="公众号二维码" hidden>
  <div class="modal-card">
    <button id="qr-close" type="button">关闭</button>
    <img src="assets/wechat-qr.jpg" alt="坐在马桶仰望AI公众号二维码">
    <strong>坐在马桶仰望AI</strong>
  </div>
</div>
```

- [ ] **Step 2: 实现放大层交互**

- 点击固定入口打开。
- 点击“关闭”、背景或 Escape 关闭。
- 关闭后焦点返回固定入口。
- Escape 不得关闭首次关注遮罩。

- [ ] **Step 3: 完成响应式布局**

- 桌面端固定入口位于右上角，显示二维码与名称。
- 720px以下只显示56px二维码按钮。
- 使用 `.qr-crop` 裁切外围留白，不修改图片文件。
- 入口不得与控制条或幻灯片正文发生横向溢出。

- [ ] **Step 4: 修改第59页**

第59页加入：

```html
<img class="final-qr" src="assets/wechat-qr.jpg" alt="坐在马桶仰望AI公众号二维码">
<div class="final-cta">关注公众号「坐在马桶仰望AI」<br>获取AI实战方法、Prompt模板和课程更新</div>
```

保留原有作者、公司、邮箱和许可信息。

- [ ] **Step 5: 完整静态验证**

```powershell
node scripts/validate-release.mjs
```

Expected: PASS。

- [ ] **Step 6: 提交功能**

```powershell
git add index.html scripts/validate-release.mjs
git commit -m "feat: add WeChat follow gate"
```

---

### Task 4: 更新说明并完成浏览器QA

**Files:**
- Modify: `README.md`
- Modify: `CHANGELOG.md`
- Modify if needed: `index.html`
- Modify if needed: `scripts/validate-release.mjs`

**Interfaces:**
- Produces: 对关注入口行为的公开说明和经浏览器验证的发布版本。

- [ ] **Step 1: 更新README和版本记录**

README增加“关注与隐私”：

- 关注按钮是用户自我确认，不代表技术验证。
- 使用 `sessionStorage` 只记住当前会话。
- 不上传或收集微信身份及个人数据。

CHANGELOG增加 `1.1.0 - 2026-07-27`，记录关注遮罩、每页二维码、放大层和移动端入口。

- [ ] **Step 2: 桌面端浏览器检查**

清除当前站点会话存储后验证：

1. 首次加载显示遮罩。
2. 未确认时按钮、键盘和滑动不能翻页。
3. 点击确认后显示第1页。
4. 刷新后遮罩不再出现。
5. 每页固定二维码可打开/关闭放大层。
6. 第59页显示大二维码和完整身份信息。
7. 控制台无错误和资源404。

- [ ] **Step 3: 移动端检查**

在390×844视口验证：

- 遮罩卡片可滚动且确认按钮可见。
- 固定二维码为56px，不遮挡标题。
- 放大层二维码完整。
- 第59页无横向溢出。

- [ ] **Step 4: 最终静态审计**

```powershell
node scripts/validate-release.mjs
git status --short
```

Expected: 验证器PASS；提交后工作区干净。

- [ ] **Step 5: 提交文档修正**

```powershell
git add README.md CHANGELOG.md index.html scripts/validate-release.mjs
git commit -m "docs: explain WeChat follow entry"
```

没有HTML或验证器修正时只提交实际变更文件。

---

### Task 5: 发布到GitHub Pages

**Files:**
- No local file changes expected.

**Interfaces:**
- Consumes: 本地 `main` 最新提交。
- Produces: GitHub `matongAI-lab/matong-ai-course` 的 `main` 更新和重新部署的 Pages。

- [ ] **Step 1: 推送main**

```powershell
git push origin main
```

- [ ] **Step 2: 远程核验**

从GitHub读取 `README.md` 和 `index.html`，确认最新内容包含 `wechat-dock`、`follow-gate` 和 `assets/wechat-qr.jpg`。

- [ ] **Step 3: 等待Pages部署**

访问：

```text
https://matongai-lab.github.io/matong-ai-course/
```

确认线上首次访问出现关注遮罩、二维码资源可加载、确认后课程可翻页。
