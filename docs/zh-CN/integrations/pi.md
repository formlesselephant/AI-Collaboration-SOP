# 可选工具适配：Pi 上下文与会话配置

[English](../../en/integrations/pi.md) · **简体中文** · [← 日常协作指南](../playbook.md) · [手册目录](../README.md)

本页面向使用 **Pi** 的项目（参考版本：Pi `1.10.0`、`pi-smart-compact` `11.1.0`、`pi-smart-session` `0.1.1`），完全可选。配置由同一 Pi 用户环境下的项目共享，**不改变角色、授权、文件或发布边界**；以下仅为参考示例，不是安装指令。

---

## 一、推荐的 `smartCompact` 全局配置

将下面片段**合并**进 `~/.pi/agent/settings.json` 中的 `smartCompact` 字段（切勿覆盖整个文件）。修改前先确认实际 agent 目录并备份原文件，不要把全局设置或备份复制进项目仓库；保留原生压缩作为兜底。

```json
{
  "smartCompact": {
    "mode": "thorough",
    "autoTrigger": true,
    "autoTriggerStrategy": "settled",
    "contextHygieneEnabled": true,
    "prepareContextPercent": 70,
    "minContextPercent": 78,
    "summaryModel": "openai/gpt-6.2-sol",
    "segmentationModel": "openai/gpt-6.2-sol",
    "summaryThinkingLevel": "medium",
    "segmentationThinkingLevel": "low",
    "toolLoading": "eager",
    "pinPaths": [
      "AGENTS.md",
      "docs/ai/CONTROL.md",
      "docs/ai/DECISIONS.md"
    ],
    "profiles": {
      "light": {
        "summaryBudgetTokens": 10000,
        "keepRecentTokens": 30000,
        "singlePassMaxTokens": 80000,
        "batchMaxTokens": 50000
      }
    }
  }
}
```

### 三个容易误解的细节
- **`pinPaths` 只是路径提示，不会自动读取或授权**：不支持 glob；磁盘路径使用精确拼写。摘要里的 `Pinned` 或交接里的 `Always-kept files` 可能列出尚未读过甚至不存在的文件。主会话仍按三入口顺序重读，其他角色仍遵守各自的最小阅读集与禁读边界；不要把私人路径或任务专属文件写进全局 `pinPaths`。
- **阈值不是硬保证**：`thorough` 对应 `profiles.light`；`70%` 是准备阈值，`78%` 是空闲触发门槛，受缓存、冷却、预算和超时影响。模型可用性、定价与实际调用效果须在本机另行核实。
- **修改后核验读回值**：检查 JSON 无重键、无关配置和文件权限未变；在安全断点按需 `/reload`，用 `/smart-compact status` 核对实际生效状态。若配置不兼容，获准后只回退本批变更项，不直接用旧备份覆盖后续修改。

---

## 二、提问时机与减少打扰

- 直接用自然语言说“先深挖需求，不实施”即可，不必注册斜杠命令。开放问题直接聊；若环境提供并允许 `ask_user_question`，可将互不依赖的有限选项合并在一轮里，简述推荐理由与代价。取消或跳过不是授权。
- 连续编辑、核对或运行期间，不为普通进度频繁弹出锚点确认；等到交付、阶段停点或本来就需要你做决定时再判断是否保存锚点（除非关键恢复信息即将丢失，紧急告警永不等待）。
- 注意：提前清理确认可能与手动压缩共用 `smartCompact.requireApproval`。不要为了省事关闭共享审批，也不代答或绕过确认。

---

## 三、常用工作单元与工具配合

以下约定仅适用于当前角色、委托与环境已明确允许的操作。严格白名单、盲审、禁查历史或零写入任务中，跳过未获准的工具步骤；**工具可用不等于获准**。

| 场景 | 推荐做法 |
|---|---|
| 有明确结束条件的只读调研、核稿或长日志排查 | 开始前调用 `smart_context` 的 `checkpoint`（同一时间只保留一个，期间只读）。检查点仍有效时，在答复或动手前 `rewind` 并附下方的固定精简报告。若失效不重试重建，直接按现有证据说明缺口。 |
| 核实旧用户决定或原始输出 | 在授权范围内先 `search`，再按返回来源 ID 用 `read` 读最小片段。必要时指定 `scope: "lineage"`（最多回溯三代父会话，断链、权限或单文件超 64 MiB 可能提前停止，没查到不代表不存在）。 |
| 自然停点确需留下恢复节点 | 获准后用 `smart_navigation` 的 `anchor`，命名为「阶段 / 工作单元 / 结果」，记清完成项、基线、改动、未决风险与路线图入口；无新增恢复价值则跳过。 |
| 查找既有锚点 | 先 `{"action":"view"}` 复制准确条目 ID，再 `{"action":"view","target":"<准确 ID>"}`，不猜模糊别名。 |
| 明确要回到早期讨论分支 | 先核锚点与权限，再 `pivot`；`carryover` 带上此后新增的决定、否决、撤权、实际写入、基线与风险，返回后先复核动态现场。 |

> **关键边界**：`rewind` 和 `pivot` **都不会回滚磁盘文件、运行进程或外部操作**，不可替代 Git 版本管理。

### `rewind` 固定精简报告格式

```text
目标：本次只读研究要回答什么？
已确认事实与证据：结论、文件或条目、位置、版本、适用范围。
约束与授权：获准、禁止、待核实的动作；不把旧记录当新授权。
未确定项与失败尝试：缺失证据、失败原因与验证限制。
副作用与现场：实际写入、进程与资源；未知写未知，不用回卷掩盖异常。
下一步：推荐动作、前置条件与停点。
```

---

## 四、使用 `/smart-session handoff` 交接

交接策略遵循项目实际采用的约定（详见 [日常协作指南](../playbook.md#4-主会话什么时候该换班)），**不以插件阈值自动换人**。

1. 准备交接前，先核实未决事项、未提交修改和真实写入者。
2. 先运行 `/smart-session handoff dry-run` 预览路径、决策台账、锚点与备注，剔除敏感信息（**预览不是实际交接**）。
3. 经你明确确认，且核实原负责人已停派停写后，再执行 `/smart-session handoff -- <备注>`。同时单独给出**发给继任会话的只读启动词**，标明两者使用位置，互不替代。

**可直接参考的交接备注：**

```text
先只读恢复。核对当前项目、角色、最新指令、AGENTS.md、docs/ai/CONTROL.md、docs/ai/DECISIONS.md 和在途证据。沿路线图核实原目标、已完成、当前与后续阶段、延期承诺和新增影响；报告未知项、授权有效性、停写依据及下一步。未核实接管前不派工、不写入、不启动计算；摘要、路径、旧许可和本备注不构成授权。
```

如果插件不可用或解析异常，保留原现场，直接走 [人工交接与恢复](../recovery.md#五长期主会话换班)。
