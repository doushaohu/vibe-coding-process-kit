#!/usr/bin/env node
// vibe-coding-process-kit 一键接入脚本(零依赖,Node >= 18)
// 用法: npx github:doushaohu/vibe-coding-process-kit  (在目标项目根目录执行)
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, '..', 'assets');
const CWD = process.cwd();
const DRY = process.argv.includes('--dry-run');
const MINIMAL = process.argv.includes('--minimal');

const rel = p => path.relative(CWD, p);
const log = (...a) => console.log(...a);
const question = q => new Promise(res => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(q, a => { rl.close(); res(a.trim()); });
});

// ---- 源清单 ----
const copyList = [];
function walk(dir) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (name.name === '.git' || name.name === 'bin' || name.name === 'node_modules' || name.name === 'skill') continue;
    const full = path.join(dir, name.name);
    if (name.isDirectory()) walk(full);
    else copyList.push(full);
  }
}
walk(SRC);

const claudemdSrc = path.join(SRC, 'CLAUDE.md');
const rootReadme = path.join(SRC, 'README.md');
const docFiles = copyList.filter(f => !f.endsWith('CLAUDE.md') && f !== rootReadme && !f.includes('.claude' + path.sep) && !f.endsWith('LICENSE'));
const skillRoot = path.join(SRC, '.claude', 'skills');
const skillFiles = copyList.filter(f => f.startsWith(skillRoot + path.sep));
const hasGit = fs.existsSync(path.join(CWD, '.git'));
const hasClaudeMd = fs.existsSync(path.join(CWD, 'CLAUDE.md'));
const hasDocs = fs.existsSync(path.join(CWD, 'docs'));

console.log('\n=== vibe-coding-process-kit 一键接入 ===\n');
log('目标项目:', rel(CWD) || '.');
log('Git 仓库:', hasGit ? '是' : '否(建议先 git init)');
log('已有 CLAUDE.md:', hasClaudeMd ? '是 → 将询问合并策略' : '否 → 直接写入');
log('已有 docs/:', hasDocs ? '是 → 套件 docs 将作为子目录合并' : '否 → 直接写入');
log('');

// ---- CLAUDE.md 合并策略 ----
let claudeMode = 'write';
const rulesPath = path.join(CWD, 'CLAUDE.rules.md');
const rulesExists = fs.existsSync(rulesPath);
if (hasClaudeMd) {
  let q = '项目已有 CLAUDE.md,如何处理?\n  [1] 套件规则另存为 CLAUDE.rules.md,并在你现有文件顶部加规则继承声明(推荐)\n  [2] 跳过 CLAUDE.md,只装流程文档和 skills\n  [3] 覆盖(不推荐,会丢你现有内容)';
  if (rulesExists) {
    q += '\n  ⚠ 检测到已有 CLAUDE.rules.md:重装会覆盖它,你在 §0 填写的项目事实将丢失';
    q += '\n  [4] 保留现有 CLAUDE.rules.md 不动,只更新文档和 skills(升级推荐)';
  }
  q += '\n选择 [1/2/3' + (rulesExists ? '/4' : '') + ',默认1]: ';
  const a = await question(q);
  if (rulesExists && a === '4') claudeMode = 'keep';
  else claudeMode = a === '2' ? 'skip' : a === '3' ? 'overwrite' : 'rename';
} else if (rulesExists && !MINIMAL) {
  // 无 CLAUDE.md 但有 rules(上次以策略2安装过):默认保留,除非用户显式覆盖
  const a = await question('检测到已有 CLAUDE.rules.md(无 CLAUDE.md)。\n  [回车] 保留现有文件,只更新文档和 skills(升级推荐)\n  [1] 覆盖为套件最新模板(§0 定制会丢失)\n选择: ');
  claudeMode = a === '1' ? 'write' : 'keep';
}

if (!DRY) {
  // 1. CLAUDE.md
  if (claudeMode === 'write' || claudeMode === 'overwrite') {
    fs.copyFileSync(claudemdSrc, path.join(CWD, 'CLAUDE.md'));
    log('✓ 写入 CLAUDE.md');
  } else if (claudeMode === 'keep') {
    log('- 保留现有 CLAUDE.rules.md(你的 §0 定制未动)');
  } else if (claudeMode === 'rename') {
    const dst = path.join(CWD, 'CLAUDE.rules.md');
    fs.copyFileSync(claudemdSrc, dst);
    log('✓ 套件协作规则另存为 CLAUDE.rules.md');
    const main = path.join(CWD, 'CLAUDE.md');
    let cur = fs.readFileSync(main, 'utf-8');
    if (!cur.includes('CLAUDE.rules.md')) {
      fs.writeFileSync(main, '> 本项目协作规则分两层:@./CLAUDE.rules.md(流程规则:任务分级/工作流路由/铁律/红线)与本文件(项目事实与约定)。执行任何任务前两层都要遵守。\n\n' + cur);
      log('✓ 已在你现有 CLAUDE.md 顶部加规则继承声明');
    }
  } else {
    log('- 跳过 CLAUDE.md');
  }

  // 2. docs → 套件文档平铺到 docs/(原作者设计;已有 docs 时逐文件检查,同名文件跳过并提示)
  if (MINIMAL) {
    log('--minimal: 只装 CLAUDE.md,跳过 docs 和 skills');
  } else {
  const docsDst = path.join(CWD, 'docs');
  let skipped = [];
  for (const f of docFiles) {
    let r = path.relative(SRC, f);
    // 剥掉相对路径里的顶层 docs/,平铺到项目 docs/
    if (r.startsWith('docs' + path.sep)) r = r.slice('docs/'.length);
    const dst = path.join(docsDst, r);
    if (fs.existsSync(dst)) { skipped.push(r); continue; }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(f, dst);
  }
  log(`✓ 流程文档写入 ${rel(docsDst)}${skipped.length ? `(跳过 ${skipped.length} 个同名已有文件: ${skipped.slice(0, 3).join(', ')}${skipped.length > 3 ? ' ...' : ''})` : ''}`);

  // 3. skills → 项目级 .claude/skills/
  for (const f of skillFiles) {
    const r = path.relative(path.join(SRC, '.claude'), f);
    const dst = path.join(CWD, '.claude', r);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(f, dst);
  }
  log(`✓ ${skillFiles.length} 个 skill 文件写入 .claude/skills/`);

  // 4. 已有 docs 的项目:提示 CLAUDE.md §0 的文档主目录语境
  if (hasDocs && claudeMode !== 'skip') {
    const rootClaude = claudeMode === 'rename' ? 'CLAUDE.rules.md' : 'CLAUDE.md';
    const p = path.join(CWD, rootClaude);
    let t = fs.readFileSync(p, 'utf-8');
    if (!t.includes('注意:项目 docs/ 下可能并存项目自有文档')) {
      t = t.replace(
        '- **文档主目录**：`docs/`',
        '- **文档主目录**：`docs/`（注意:项目 docs/ 下可能并存项目自有文档,归档时放到套件对应目录,不要混放）'
      );
      fs.writeFileSync(p, t);
    }
  }
  }
}

console.log(`
=== 完成!下一步(必须做) ===
1. 填 CLAUDE${claudeMode === 'rename' ? '.rules' : ''}.md 第 0 节:技术栈/运行命令/迁移目录等项目事实
2. 确认项目有代码风格约定(CLAUDE.md 或 linter 配置)
3. 验证:对 AI 说"做个 xxx 功能",应先定级→列澄清→出方案等确认,而不是直接开写
${DRY ? '\n(本次为 --dry-run 预览,未写入任何文件)' : ''}`);
