# dsh-openspec-2x

OpenSpec 2.2.0 的规格驱动工作流，打包成 DeepSeek Harness 插件：

- 12 个 `openspec-*` 技能，模型可自动加载
- 12 个 `/opsx-*` 斜杠命令，支持在命令后直接写需求
- 技能正文和命令正文逐字来自 OpenSpec 2.2.0 的 `skills/*/SKILL.md`

## 安装

```bash
dsh plugin --profile <profile-name> add dsh-openspec-2x
```

从 GitHub 安装（当前仓库）：

```bash
dsh plugin --profile <profile-name> add github:sinyookkkk/dsh-openspec
```

安装后重启 DSH。

## 前置条件

- 目标项目已用 `openspec init` 初始化，或者能用 `openspec init --tools dsh` 初始化
- `openspec` CLI 在 PATH 中：本插件的 skills 会调用 `openspec` 命令行
- Node.js >= 22

如果你只想让自己用，不想装插件，也可以直接：

```bash
npm i -g @fission-ai/openspec@2.2.0
cd your-project
openspec init --tools dsh
```

## 命令

| 命令 | 作用 |
|---|---|
| `/opsx-propose` | 一步生成变更与全部规划文档 |
| `/opsx-explore` | 先想清楚再动手 |
| `/opsx-new` | 新建一个变更骨架 |
| `/opsx-continue` | 按依赖顺序生成下一个文档 |
| `/opsx-ff` | 一次生成所有规划文档 |
| `/opsx-apply` | 按 tasks.md 实施 |
| `/opsx-update` | 修订已有规划文档 |
| `/opsx-verify` | 核对实现与规划是否一致 |
| `/opsx-sync` | 把增量规格合并进主规格 |
| `/opsx-archive` | 归档已完成的变更 |
| `/opsx-bulk-archive` | 批量归档 |
| `/opsx-onboard` | 完整流程引导 |

示例：

```text
/opsx-propose 把登录方式从 session 改成 JWT
/opsx-apply 使用上面生成的任务清单
```

> DSH 的命令名只允许 `[a-z][a-z0-9_-]*`，不能带冒号，因此 OpenSpec 的
> `/opsx:propose` 在这里写作 `/opsx-propose`。

## 技能

`openspec-propose`、`openspec-explore`、`openspec-new-change`、
`openspec-continue-change`、`openspec-ff-change`、`openspec-apply-change`、
`openspec-update-change`、`openspec-verify-change`、`openspec-sync-specs`、
`openspec-archive-change`、`openspec-bulk-archive-change`、`openspec-onboard`。

技能设为 model-invocable，模型可按需加载；人工调用走 `/opsx-*` 命令，避免斜杠菜单里重复出现两组入口。

## 同步到新版 OpenSpec

技能文件由脚本生成，不要手改。上游 OpenSpec 更新后：

```bash
OPENSPEC_REPO=/path/to/OpenSpec npm run sync:skills
# 或
node scripts/sync-openspec.mjs --openspec /path/to/OpenSpec
```

脚本会覆盖 `skills/` 和 `commands/`。提交前请 review diff，确保版本漂移可追溯。

## 目录结构

```text
index.js              注册 skills 和 commands
skills/openspec-*/    12 个 SKILL.md
commands/opsx-*.md    12 个命令提示词
cordis.patch.yml      bundle patch layer
scripts/sync-openspec.mjs
test/plugin.test.mjs
```

## License

MIT。工作流技能与命令正文来自 [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec)（MIT）。
