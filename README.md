# 徵羽摩柯 开源生态索引 · Awesome Zhiyu Moke

**中文** | [English](README_EN.md)

<div align="center">

**搜集与徵羽摩柯（Zhiyu Moke）相关的中V开源仓库、工具、资源与二创项目**

[![Awesome](https://awesome.re/badge.svg)](https://awesome.re)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](docs/CONTRIBUTING.md)

[返回中V主索引](https://github.com/cvocaloid-community/awesome-cvocaloid) · [在线搜索站](https://cvocaloid-community.github.io/awesome-cvocaloid/)

</div>

<!-- BEGIN:STATS -->
**0 个仓库 · 9 个分类 · 构建于 2026-12-17 · 最新仓库活动 -**

| 分类 | 仓库数 |
| --- | --- |

**主要语言**：
<!-- END:STATS -->

## 关于徵羽摩柯

徵羽摩柯 是中V（中文虚拟歌手）体系中的角色之一。本仓库把围绕徵羽摩柯的开源项目整理成可检索、可维护的索引。

**本仓库为非官方社区索引，与各企划官方无隶属关系。**

## 收录标准

一个仓库要被收录，**必须同时满足**：

1. **主题明确相关**：仓库名、描述、README 或 topics 中明确出现徵羽摩柯或相关术语；
2. **有实际内容**：仓库非空，且代码或数据本身与徵羽摩柯相关；
3. **可访问**：仓库未归档。

完整判定表见 [docs/CRITERIA.md](docs/CRITERIA.md)。

## 索引

<!-- BEGIN:ENTRIES -->
## 精选列表（人工认定）

_暂无人工精选条目。_

## 推荐列表

_程序自动取排行前 5 位，已排除精选与 Star 数为 0 的项目。_

_暂无推荐条目。_

## 排行列表

_暂无更多条目。_

## 相关性较低列表

_暂无。_

## 已排除列表

→ 已排除 0 个仓库，名单见 [docs/EXCLUDED.md](docs/EXCLUDED.md)

## 标签排行

_暂无。_
<!-- END:ENTRIES -->

## 名单制度

| 状态 | 含义 | 存放位置 |
| --- | --- | --- |
| `listed` | 已收录 | `data/entries/listed.json` |
| `excluded` | 技术性排除 | `data/entries/excluded.json` |
| `rejected` | 人工否决（附理由） | `data/entries/rejected.json` |
| `low` | 相关性较低 | `data/entries/low.json` |
| `candidate` | 候选，等待裁决 | `data/candidates/queue.json` |

裁决在 Issue 里完成：`/approve <tag-id>`、`/reject <理由>`、`/exclude <理由>`。

## 自动化工作流

| 工作流 | 触发 | 做什么 |
| --- | --- | --- |
| `catalog-sync` | 每 6 小时 | 检索 → 评分 → 入队 → 渲染 → 校验 → 提交 |
| `radar` | 每小时 | 检索近期提交与 Issue/PR → 开候选 Issue |
| `triage` | Issue 评论 | 解析裁决命令并回写名单 |
| `metadata-refresh` | 每月 | 全量复查 star / 语言 / 归档 / 改名 |
| `archive` | 每日 | Software Heritage 存档 + README 快照 |
| `ci` | push / PR | 单测与数据校验 |

## 参与贡献

- 推荐项目：用 Issue 表单提交，附相关证据。
- 条目有误：提交修正 Issue。
- 直接改数据：见 [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)。

## 免责声明

徵羽摩柯 的名称、形象及相关素材的权利归对应权利方所有。本仓库是**非官方社区索引**，不隶属、不代表官方，不转载任何素材，只索引指向第三方仓库的链接。

本仓库自身的代码与数据文件以 [MIT](LICENSE) 许可发布。
