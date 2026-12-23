---
name: vibe-init
description: 用户说"初始化项目流程 / 接入流程规范 / 装上这套工作流 / vibe-init / 让项目走规范流程"等意图时触发。把 Vibe Coding 纯流程套件(任务分级、7 个工作流、交付模板、自检清单)安装到当前项目,并自动扫描项目事实填充 CLAUDE.md 第 0 节。支持 --dry-run 预览、--minimal 只装 CLAUDE.md、已有文档自动合并。
---

# vibe-init · 流程套件安装器

把纯流程套件安装到当前项目。**不包含任何代码风格规范**——那些属于项目自身约定。

## 资产位置

本 skill 目录下 `assets/` 含三个顶层项：
- `assets/CLAUDE.md` — 协作规则（任务分级 / 工作流路由 / 铁律 / 红线）
- `assets/docs/` — 33 个文档（工作流 100~106、模板、自检清单、避坑指南、字典空骨架）
- `assets/.claude/skills/` — 7 个工作流触发器 skill

## 执行流程

### 第 1 步：检查环境与冲突

```bash
pwd                                    # 当前项目根
ls -d .git 2>/dev/null                 # 是否 git 仓库
ls CLAUDE.md docs .claude 2>/dev/null  # 已有什么
```

根据结果决定：
- **无 CLAUDE.md** → 直接写入
- **有 CLAUDE.md** → 询问用户（见第 2 步）
- **有 docs/** → 套件文档平铺装到 `docs/` 下,与项目已有文档并存;同名文件跳过并列明,不覆盖
- **有 .claude/skills/** → 只补充缺失的 workflow-* 目录，不覆盖同名非套件 skill

### 第 2 步：合并策略（仅当 CLAUDE.md 已存在）

向用户提问（不要自己决定）：

```
项目已有 CLAUDE.md,如何接入?
  [1] 套件规则另存为 CLAUDE.rules.md,并在现有 CLAUDE.md 顶部加规则继承声明(两层都须遵守)  ← 推荐
  [2] 跳过 CLAUDE.md,只装流程文档和 skills
  [3] 覆盖现有内容(会丢失)
```

### 第 3 步：复制资产

用 Node 或 shell 按第 2 步策略复制。推荐用本 skill 附带的脚本（零依赖 Node ≥ 18）：

```bash
node <本 skill 目录>/assets/../bin/install.mjs            # 交互式
node <本 skill 目录>/bin/install.mjs --dry-run           # 预览
node <本 skill 目录>/bin/install.mjs --minimal           # 只装 CLAUDE.md
```

**若无 Node**，直接按规则手写复制（cp / Copy-Item），规则同上。

### 第 4 步：智能填充 CLAUDE.md 第 0 节（这是 skill 的核心价值）

复制完模板后，**扫描当前项目**，把以下事实填进 `CLAUDE.md` §0 对应占位：

| 占位项 | 从哪扫 |
|---|---|
| 技术栈 | `package.json` / `pom.xml` / `requirements.txt` / `go.mod` / `Cargo.toml` 的依赖；目录结构（`src/main/java`=Java、`app/`+`next.config`=Next.js 等） |
| 业务领域 | README.md 首段、包名、数据库表名前缀 |
| 代码主目录 | 实际源码根（`src/`、`backend/`、`app/` …） |
| 运行/调试 | `package.json` scripts、`Makefile`、`docker-compose.yml`、README 的启动命令 |
| 关键依赖版本 | 锁文件里的主框架版本 |
| SQL 迁移目录 | `migrations/`、`db/migrate/`、`alembic/`、`prisma/schema.prisma` 位置 |
| 迁移工具 | 上面目录形态对应的工具名（Flyway / Alembic / Prisma / Knex …） |

**原则**：
- 扫到的填实际值，**扫不到的写"（待补充）"，不要猜**
- **项目无 SQL 迁移体系时**（没扫到迁移目录/工具），把 §0 的"SQL 迁移目录 / 迁移工具 / 迁移文件命名"三行**整体删除**，并在报告里说明"本项目无 SQL 迁移体系，106 工作流的迁移文件环节不适用；DB 变更走设计留痕 + DBA 执行"
- 填完向用户报告：填了哪几项、哪几项没找到需要人工补
- 若项目有 `.claude/CLAUDE.md` 或 `.cursorrules` 等既有约定文件，在 §0 里指明"项目约定见 xxx"

### 第 5 步补充：合并场景的引用行（策略 1 时执行）

在项目现有 CLAUDE.md **顶部**插入(不是普通"参见",是继承声明):

```
> 本项目协作规则分两层:@./CLAUDE.rules.md(流程规则:任务分级/工作流路由/铁律/红线)与本文件(项目事实与约定)。执行任何任务前两层都要遵守。
```

### 第 5 步：路径适配（仅当装进子目录）

若 docs 被装进 `docs/流程套件/docs/`，把套件文档内指向套件自身目录的引用改写为子目录形式：
- `docs/01_需求分析/` → `docs/流程套件/docs/01_需求分析/`
- `../../CLAUDE.md` → `../../../../CLAUDE.rules.md`（或 `CLAUDE.md`，按第 2 步策略）

### 第 6 步：验证与告知

```bash
# 关键文件存在
ls CLAUDE.md docs/10_工作流程/ docs/90_最佳实践/交付前自检清单.md
ls .claude/skills/workflow-*/SKILL.md | wc -l   # 应为 7
```

向用户报告：
```
✓ 已安装:CLAUDE.md + docs/(33 个文档) + 7 个 skill
✓ 已填充 §0:技术栈=xxx,运行=npm run dev,迁移=prisma
! 待补充:业务领域(没找到 README 描述)

下一步:对 AI 说"做个 xxx 功能",它应先定级→列澄清→出方案等确认。
```

## 红线

- ❌ 覆盖用户已有的 CLAUDE.md / docs 内容（必须先问）
- ❌ 往 §0 里填猜测的技术栈（扫不到就留占位）
- ❌ 安装代码风格规范（本套件不含,那是项目自己的事）
- ❌ 在非项目根目录执行（先确认 pwd 是项目根）

## 卸载

删除以下即可,无残留:项目根的 `CLAUDE.md`(或 `CLAUDE.rules.md`)、`docs/流程套件/`(或套件 docs 内容)、`.claude/skills/workflow-*`。
