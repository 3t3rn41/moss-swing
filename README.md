# 苔谷飞索 · 栗尾归巢

在青苔平台上助跑，跃入谷中。栗尾只能抓住身边的藤环。最后的峡谷太宽了，要在半空中松一次手，再抓住另一枚环。

![入口](rubric/proof/entry.png)

## 开始试玩

完整解压，双击 [game/index.html](game/index.html)。选择露苔崖，点“出发”。按住 D 跑至台边，点 J 的同时按住 K。保持向右，看到金色“松手 →”就松 K。落台后再起跳。鼠标点“看示范”可先看一遍，手机用屏幕下方按键。

按 P 暂停，再按 P 或 Enter 继续。关掉玩法说明后会停在暂停页。回旗点用 R，或在暂停页点击“回旗点”。选关和本段重来会结束当前尝试。星级按本页每关最佳成绩累计，刷新后清空。要保存一局，先在暂停、跌落或归巢面板点“导出操作”。

## 验收入口

在本目录打开终端，直接运行下列命令。第一行执行整套回归。第二行单独检查一份浏览器记录，路径可换成自己导出的 JSON。

```sh
node game/verify.cjs
node game/verify.cjs rubric/proof/dusk.json
```

整套测试最后一行含 `RESULT PASS` 表示程序检查全部通过。单文件模式打印关卡、输入来源、帧数、状态、星级、返回和换索次数，以 `REPRODUCED` 收尾。失败局也可被准确重演。评分另见试玩表。

|资料|阅读入口|
|---|---|
|开发任务|[原始委托与 R01–R10](brief/assignment.md)|
|起始素材|[关卡表、角色分层、输入协议](input/guide.md)|
|可运行成品|[固定环境、场景结构与重放说明](game/runtime.md)|
|验收|[Agent 路线、得分和判据](rubric/agent.md) · [可执行校验](game/verify.cjs)|
|证据|[自动化试玩与改版记录](rubric/field.md) · [键盘输入与屏幕观测](rubric/proof/samples.csv)|
|来源|[本题许可](LICENSE.md) · [引擎来源和许可证](game/vendor/LICENSE.md)|

三关按顺序练习。先学会落地，再学会控制风中的落点，最后观察换索与下一个落脚点的关系。下图是第三段松开第一环之前和抓到第二环之后的同一次游玩。

![松开第一环](rubric/proof/cast.png)

![空中换到第二环](rubric/proof/link.png)
