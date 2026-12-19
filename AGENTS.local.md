# 共享交互组件

遵循 [通用约定](AGENTS.md)。[产品设计](DESIGN.md)定义交互和职责边界，[使用说明](README.zh.md)介绍接入和验证。
公开入口为 `src/index.ts`，由 TypeScript 构建到 `dist/`。
React 由调用方提供，文案由插件本地化。
执行 `pnpm install --frozen-lockfile`、`npm run check` 与 `npm pack --dry-run --json`，同时验证受影响的插件构建。
测试位于 `test/`，不得对真实请求提交决定。
