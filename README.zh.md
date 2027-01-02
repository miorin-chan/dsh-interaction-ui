# DSH 共享交互组件

[English](README.md) · [产品设计](DESIGN.md)

`@miorin/dsh-interaction-ui` 作为开发依赖打入插件，React 19 由宿主提供。
在本仓库运行 `pnpm install --frozen-lockfile` 和 `pnpm run check`。
在调用方重新安装本地文件依赖并构建客户端。
本包不注册 DSH 服务、插槽或答复通道。

## 接入

从包根导入 [InteractionPanel 和 InteractionSource](src/panel.tsx) 与 [ComposerNotice](src/notice.tsx)。
样式随组件挂载，文案由插件提供。面板按请求实例挂载，传入唯一的 React `key`、触发元素 `anchor`、
可选点击坐标 `trigger` 及本地化的 `title`、`closeLabel`、`bodyLabel`。
省略坐标时使用触发元素中心。使用中控台已有的浮层出口，避免在编辑器内部定位固定浮层。

- `source` 可放置 `InteractionSource`，由插件决定跳转行为。
  正文作为 `children`，`bodyRef` 可用于恢复正文内的滚动位置。
  `feedback` 放错误文案，`footer` 放附加操作。
- `actions` 默认随正文排版。
  中控台审批选择 `layout="detached-pair"`，把更安全的按钮放在首位，用 `data-primary=""` 明确标出主按钮。
  每个业务按钮指定 `type="button"`，点击时重新校验权限及请求身份。
- `phase` 初始为 `ready`。提交阶段用 `submitting` 锁定操作。
  只有在调用方跨面板卸载保留提交锁时，才可开启 `allowCloseWhileSubmitting`，允许等待期间收起。
  失败时回到 `ready` 并传入反馈。
  撤回后改用 `expired`，调用方移除决定按钮，仅保留关闭入口。
- `onRequestClose` 只通知 `escape`、`outside` 或 `button`。
  调用方保留草稿并设置 `closing`，等 `onAfterClose` 再卸载。
  卸载中断动画时不会调用该回调。`restoreFocus` 返回 `true` 表示调用方已安排焦点，否则组件尝试回到触发元素。
- `ComposerNotice` 直接挂在已获选的 `conversation.composer` 插槽下。
  传入 `label`、`summary`、`expanded`、`onToggle` 和可选原生卡片。
  将回调收到的按钮作为 `InteractionPanel` 的 `anchor`，面板会沿窗沿向上展开，操作栏始终在抽屉内。
  原生卡片也可作为 `children` 在窗沿上方展开，保留原生键盘操作。
  普通提问使用 `tone="brand"` 跟随主题色，审批保留默认的 `warn` 警告色。
  省略 `onToggle` 时只显示状态文字，在等待宿主撤下已处理请求期间仍保留编辑器。
  它不操作消息、选区或请求，未接管时应由插件让出插槽。

定位、动画与键盘策略是组件内部实现。
业务插件拥有草稿、有效性检查、提交锁和回执，不能把关闭映射成拒绝或提交。
