# 云岛小屋｜答题者运行说明

这份说明只用于答题包：brief.md、RUN.md、本地 starter/。请阅读原始需求并独立实现业务核心；本包不包含参考答案、完整通关路线或固定裁判结果。

## 环境与启动

- 现代桌面 Chrome 支持 HTML/CSS/原生Canvas2D 与普通JavaScript script，使用 UTF-8。
- 浏览器游玩不需要 Node、网络、npm、服务器、账号、API密钥或付费资源。Node.js 24 可用于自行编写本地测试。
- 解包到自己的可写空目录，保留相对文件结构。在PowerShell解包根运行：
```powershell
if (Test-Path -LiteralPath .\work) { throw 'work 已存在，请继续编辑自己的副本或选择新目录' }
Copy-Item -LiteralPath .\starter -Destination .\work -Recurse
```
用 Chrome 打开 `work/index.html`（本地file://）。starter提供初始交互外壳和空业务接口，未实现时显示待完成并禁止业务操作，属于预期。如重做界面，仍需符合原始需求。

## 实现及自测

按brief.md 实现 `work/core.js` 的公开 `CloudIsland.initial/step/getSpec`，保留普通script/CommonJS 双环境接口。重载游戏，本地操作移动、采集、建造、拆除、自由结束日与重开；验证资源余额、天气顺序、生命0立即败、第3夜终局、无效及重开。用键盘Tab/Enter/空格、方向键或WASD以及指点/触控完成交互（具体控件见界面说明）。

自建用例记录操作、预期、实际、版本及PASS/FAIL，确保每条R1–R7有可复验路径。不得寻找参考源代码、抄既有答案或改变原始约束。新增程序/素材应列实际来源、许可及用途范围。

## R4 起始界面说明

本版提供原创 Canvas/CSS 浮岛呈现外壳、操作提示与视觉动效层（支持系统降低动画偏好）；运行方式仍为普通本地 HTML。业务核心 starter/core.js 原本就是待独立实现的接口空桩；未随答题包加入参考实现、固定答案、评分夹具或通过轨迹。题面和业务规则保持不变。
