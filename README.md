# Vibe Coding 纯流程套件（过程性内容）

> 改编自 [mllt992/vibe-coding-rules](https://github.com/mllt992/vibe-coding-rules)，
> **只保留过程性内容**（工作流 / 模板 / 自检 / 避坑 / AI 协作约束），
> **移除全部规范性内容**（代码风格 / API / DB / 前后端 / 安全规范）。

## 与原版的差异

| | 原版 | 本套件 |
|---|---|---|
| 代码风格规范库（docs/00_通用规范 01~07） | ✅ 内置 | ❌ 移除——风格属于项目本身，由项目自己的 CLAUDE.md / linter 配置承载 |
| AI 协作规范（禁止猜测三档 / 提问姿势） | 放在规范目录 | ✅ 保留，移至 `docs/90_最佳实践/AI协作规范.md` |
| Git 协作规范（分支 / 提交格式） | 放在规范目录 | ✅ 保留（过程性），移至 `docs/90_最佳实践/Git协作规范.md` |
| 工作流 100~106、模板、自检清单、避坑清单 | ✅ | ✅ 原样保留 |
| 已填写示例(5 份"用户登录"样例 + 字典示例) | ✅ | ❌ 移除——示例含大量技术栈绑定内容,且易被 AI 当作项目事实;第一个真实任务的产出就是最好的样例 |
| 字典目录 | 预填电商示例数据 | 改为**空骨架登记区**(防止示例被 AI 当成项目事实引用) |
| 规范引用 | 直接链到 00_通用规范 | 改为"项目约定"占位，接入时指向项目自有文档 |

## 两种接入方式

### 方式 A:npx 一键安装（需 Node ≥ 18）

```bash
# 在项目根目录
npx github:doushaohu/vibe-coding-process-kit

# 可选参数
npx github:doushaohu/vibe-coding-process-kit --dry-run   # 预览,不写入
npx github:doushaohu/vibe-coding-process-kit --minimal   # 只装 CLAUDE.md
```

### 方式 B:作为 skill 安装（推荐,无需 Node,AI 自动填项目事实）

把仓库的 `skill/vibe-init/` 整个目录复制到你的 skills 目录：

```bash
# 用户级(所有项目共用)
cp -r skill/vibe-init ~/.claude/skills/vibe-init
# 或项目级
cp -r skill/vibe-init <项目>/.claude/skills/vibe-init
```

然后在**任意项目**里对 AI 说：

> 用 vibe-init 初始化这个项目

AI 会：复制套件 → **扫描项目自动填充 CLAUDE.md §0**(技术栈/启动命令/迁移目录)→ 报告哪些项需要你手工补。

### 方式 C:手动复制（无 Node、无 AI）

```bash
git clone https://github.com/doushaohu/vibe-coding-process-kit
cp -r vibe-coding-process-kit/{CLAUDE.md,docs,.claude} <项目>/
```

---

## 接入任意项目（三步）

1. 把本目录的 `CLAUDE.md`、`docs/`、`.claude/` 复制到项目根目录
   （项目已有 CLAUDE.md 时，把本套件的改名 `CLAUDE.rules.md`，并在原文件顶部加规则继承声明，两层规则都须遵守）
2. 补 `CLAUDE.md` §0：技术栈、运行命令、迁移目录等**项目事实**（可用 Claude Code `/init` 先生成再合并）
3. 确认项目有自己的**代码风格约定**（CLAUDE.md 或 linter 配置）——本套件工作流中提到"项目约定"时即指它

## 验证

接入后在项目里说一句"做个 xxx 功能"，AI 应：先定级 → 列澄清问题 → 出方案等确认，而不是直接开写。

## 来源与许可

- 本套件改编自 [mllt992/vibe-coding-rules](https://github.com/mllt992/vibe-coding-rules)(中文 Vibe Coding 开发规范套件),保留了其过程性内容(工作流 / 模板 / 自检 / 避坑),并做了大量裁剪与改写——详见上方"与原版的差异"。
- 感谢原作者 [mllt992](https://github.com/mllt992) 的优秀设计,特别是"任务规模分级"、"禁止猜测三档处理"与工作流触发机制。
- 原仓库未声明 License;本仓库的改编与修改部分以 [MIT License](LICENSE) 发布。使用本套件时请一并保留对原仓库的署名。
