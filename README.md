# 200 OK

浏览器里的 ASCII 动作冒险。下载后直接打开 `prologue.html`，或在仓库根目录运行 `python3 browser/serve.py`。

- [Google 搜索联想](http://127.0.0.1:8174/#search) → 今日头条划词 → 问问豆包 → 查看现场视频
- [头条推荐](http://127.0.0.1:8174/#level1) 可直接试玩第一关
- [断网关](http://127.0.0.1:8174/#offline) 包含网络解谜和守门人战斗

A、D 移动，空格跳跃。划选含视频线索的原文，点击「问问豆包」。输入「想看」后用 Tab 补全，回车发送。报道、录像和回复均为本地剧情。

## 协作

完整项目在 main。首批模块分支从同一工作目录的快照拆分，继续开发前先合入最新 main。

| 分支 | 负责范围 |
| --- | --- |
| codex/prologue | 序章教学、图鉴与动作 |
| codex/offline | 断网解谜与守门人 |
| codex/news-doubao | 站点外壳、头条、豆包与引用传递 |
| codex/route-live | 主线战斗与抖音关卡 |

修改源码后运行 `python3 browser/pack.py` 生成整合版。序章独立页面使用 `python3 browser/lesson/build.py`。安装 Playwright 和 Chrome 并启动本地服务后，运行 `node browser/tests/news.cjs` 验证头条到豆包流程。
