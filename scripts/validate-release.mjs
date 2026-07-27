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
  '.gitignore',
];
const forbiddenTrackedNames = [
  'presenter-入门精华版-v1.html',
  '马桶上的AI课-59页提词稿.md',
  '马桶上的AI课-59页PPT内容.md',
];
const forbiddenHtmlPatterns = [
  /script\s*:/i,
  /initPresenterMode/i,
  /mode\s*===\s*['"]presenter['"]/i,
  /teleprompter/i,
  /🔹\s*(停顿|强调|语气)/u,
  /\b(R01|R04|R12|B5|C17)\b/,
  /73[,\s]?800/,
  /800万/,
  /8万字/,
  /90%是/,
  /永远拒绝第一轮回复/,
  /真实案例/,
];
const identityStrings = [
  '黄晨征',
  '上海微迪加信息技术有限公司',
  'huangchenzheng@weidijia.cn',
  '坐在马桶仰望AI',
];
const requiredPublicCopy = [
  '重要任务不要直接接受第一轮回复',
  '仅限个人免费学习，禁止商业使用',
];
const followGateStrings = [
  'follow-gate',
  'follow-confirm',
  'wechat-dock',
  'qr-lightbox',
  'matongAiFollowConfirmed',
  '我已关注，开始学习',
  '静态网页无法验证关注状态',
  'assets/wechat-qr.jpg',
];

const errors = [];
for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(root, file))) errors.push(`缺少文件: ${file}`);
}
for (const file of forbiddenTrackedNames) {
  if (fs.existsSync(path.join(root, file))) errors.push(`公开仓库包含私有文件: ${file}`);
}
const qrPath = path.join(root, 'assets', 'wechat-qr.jpg');
if (!fs.existsSync(qrPath)) errors.push('缺少公众号二维码: assets/wechat-qr.jpg');

if (fs.existsSync(path.join(root, 'index.html'))) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/\bid\s*:\s*(\d+)/g)].map((match) => Number(match[1]));
  if (ids.length !== 59) errors.push(`幻灯片数量应为59，实际为${ids.length}`);
  if (ids[0] !== 1 || ids.at(-1) !== 59) errors.push('页码必须从1连续到59');
  for (let index = 0; index < ids.length; index += 1) {
    if (ids[index] !== index + 1) errors.push(`第${index + 1}项的id不是${index + 1}`);
  }
  for (const pattern of forbiddenHtmlPatterns) {
    if (pattern.test(html)) errors.push(`HTML包含禁用内容: ${pattern}`);
  }
  for (const value of identityStrings) {
    if (!html.includes(value)) errors.push(`HTML缺少身份信息: ${value}`);
  }
  for (const value of requiredPublicCopy) {
    if (!html.includes(value)) errors.push(`HTML缺少公开版文案: ${value}`);
  }
  for (const value of followGateStrings) {
    if (!html.includes(value)) errors.push(`HTML缺少公众号入口: ${value}`);
  }
  if (!/\.controls button\{[^}]*white-space:nowrap/.test(html)) {
    errors.push('移动端控制按钮必须禁止文字换行');
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('公开版验证通过：59页、身份信息完整、无提词器或提词稿内容。');
