# Design 设计稿

[设计稿索引](../README.md#产品设计稿)列出 Design 的桌面、Web 和移动端稿件。[工程配置](../lloom.design.json)描述这三个平台的空间和流程。[走查入口](index.lloom)从各宿主引用画板，用同一组示例对照界面。

- [共享组件与宿主分工](../../../docs/design.md)
- [共享工程与页面工作区](../../../packages/lloom-ui/docs/workspace.md)
- [Codex 宿主](../../lloom-codex/docs/)
- [VS Code 宿主](../../lloom-vscode/docs/)

## 任务与版本

- 从 [设计任务](lib/design.lloom) 的 Selected 走查 Working → Review → States → Applied，再检查 Stopped、Offline、Error 和 Conflict。
- 明确区分工程原稿、待审阅草稿和历史快照。多个任务可读取同一版本。新任务默认从原稿开始，继续修改从当前草稿开始，保留上一版。写入成功后，其他读取了相关文件的任务标记版本变化。
- 同一任务只有一个执行者和一个写入方。应用前核对用户确认、目标和依赖版本。切换宿主时核对工程、权限、选区、草稿和基线，无法交接时提供文件和任务摘要。账号与存储边界见[桌面与 Web 方案](../README.md#桌面与-web-的产品设计)。
- 关闭最后一个桌面窗口时，运行中任务可停止并保留草稿或取消关闭。未保存编辑可保存、放弃或返回。离线时保留本地查看、编辑、检查、历史与导出。
