# 200 OK

浏览器里的 ASCII 动作冒险。下载后直接打开 `prologue.html`，或在仓库根目录运行 `python3 browser/serve.py`。

- [完整序章](http://127.0.0.1:8174/#tutorial) 练习攻击、下劈和破锁。站到蓝色联想上双击，或按 E / F 确认。
- [Google 搜索联想](http://127.0.0.1:8174/#search) → 信息流瀑布迷宫 → 今日头条划词 → 问问豆包 → 查看现场视频
- [信息流瀑布迷宫](http://127.0.0.1:8174/#waterfall) 直接空降，180 秒内修复 24 条新闻。普通跳跃用空格，原地起跳落回原卡三次才能完成三次推送。空中按住 S 并攻击可下劈。每完成八条设置局内检查点。
- [头条推荐](http://127.0.0.1:8174/#level1) 可直接试玩第一关
- [断网关](http://127.0.0.1:8174/#offline) 包含网络解谜和守门人战斗

A、D 移动，空格跳跃。在迷宫中击败三只热榜怪物，下劈击碎置顶封印后点击进入报道。已解锁时可点顶部地址栏跳过教学，在迷宫里再点地址栏直接阅读。瞄准推荐的 ×、报道和原文发射剑波，或拖选含视频线索的原文，再击中「问问豆包」。输入「想看」后用 Tab 补全，回车发送。报道、录像和回复均为本地剧情。

## 协作

完整项目在 main。首批模块分支从同一工作目录的快照拆分，继续开发前先合入最新 main。

| 分支 | 负责范围 |
| --- | --- |
| codex/prologue | 序章教学、图鉴与动作 |
| codex/offline | 断网解谜与守门人 |
| codex/news-doubao | 站点外壳、头条、豆包与引用传递 |
| codex/route-live | 主线战斗与抖音关卡 |

修改源码后运行 `python3 browser/pack.py` 生成整合版。序章独立页面使用 `python3 browser/lesson/build.py`。安装 Playwright 和 Chrome 并启动本地服务后，运行 `node browser/tests/news.cjs` 验证头条到豆包流程。

用 `node browser/tests/waterfall.cjs` 从第 1 条回放至第 24 条。可选宽度参数为 1280、390 或 844。设置 `TEST_RETRY=1` 可测试超时与检查点恢复，`SHOTS` 可指定已有的截图目录。

### 热榜战斗试玩

从本地服务可直接试玩 [弹窗钳](http://127.0.0.1:8174/#claw)、[复写蛾](http://127.0.0.1:8174/#mirror)、[吞榜兽](http://127.0.0.1:8174/#king) 和 [最后一击](http://127.0.0.1:8174/#finalhit)。直接试玩使用第 4、12、20、24 条的局内状态，完整流程仍从 #waterfall 开始。

看红色预警，跳过攻击，趁绿色破防时靠近连击。也可对着冲锋或来袭震波适时挥刀格挡。复写蛾真身是青眼。置顶时空格跳起，在空中按住 S 并攻击。手机上推摇杆起跳，下推下劈，点按挥剑。

修改 browser/lesson/rivals.js 后依次运行 `python3 browser/lesson/build.py`、`python3 browser/pack.py` 和 `node browser/tests/waterfall.cjs`。
