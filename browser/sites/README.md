# 200 OK · 胜利后的三个标签页

从项目目录运行 `python3 browser/pack.py` 生成独立的 `prologue.html`。图片、视频、样式与脚本都会嵌入，单文件可离线分发。今日头疼和抖音的快捷入口与它放在同一目录即可使用。豆姐工作.html 可单独打开。开发版和单文件版均支持 `#toutiao`、`#doubao`、`#douyin` 直接预览。

`bridge.js` 收到 `boss-defeated` 后，保留一秒钟的胜利反馈再打开头疼。等待期间若重开战斗或还原其他存档，这次跳转会取消。在站点内游戏时钟暂停，标签切换保留本次页面状态，隐藏的视频暂停。左上角下拉菜单可返回游戏。刷新站点会清除该站点临时状态。

## 范围与素材

游戏中的品牌、车型名和网址为虚构设定。以下按原始资料记录参考对象与素材来源。游戏里的字标、页签图标和车型标牌采用虚构名称，原始图片保留在素材目录中。

三个界面均由 HTML、CSS、SVG 和本地 JS 构建。没有账号系统、外站跳转、客户端推广、教学遮罩或联网请求。新闻、天气、榜单和互动数为演示内容，豆姐已发送的工作稿与界面选择保存在当前浏览器的本地存储中，附件仅显示文件名。抖音的评论、关注、点赞和收藏也仅在本次打开期间有效。

### 今日头疼

2026-12-19 在 [头条首页](https://www.toutiao.com/) 测量 1440 × 900 视口。横幅高 351，字标 164 × 55，搜索栏 704 × 48，正文为 658 和 318 两栏，中间间隔 52，均为 CSS 像素。原页右栏移除登录推荐等模块，将热榜上移。内嵌字标已换成今日头疼。以下为原始素材记录。

- [地球封面](https://lf9-static.bytednsdoc.com/obj/eden-cn/uhbfnupkbps/video/earth_v6.jpeg)
- [地球视频，截取开头 22 秒后转码](https://lf9-static.bytednsdoc.com/obj/eden-cn/uhbfnupkbps/video/earth_v6.mp4)
- [天气图标](https://sf3-cdn-tos.douyinstatic.com/obj/eden-cn/pipieh7nupabozups/toutiao_web_pc/weather_white/30.png)
- [搜索图标](https://lf-dw.toutiaostatic.com/obj/toutiao-duanwai/toutiao/toutiao_web_pc/svgs/search_icon_red.7fe98096.svg)
- [今日字标](https://lf-dw.toutiaostatic.com/obj/toutiao-duanwai/toutiao/toutiao_web_pc/svgs/subtract_logo.a9550d1b.svg)

### 豆姐工作

聊天页返回区域提示。参照[官网](https://www.doubao.com/work)的[产品演示开头](https://lf-flow-web-cdn.doubao.com/obj/flow-doubao/flow_ug/static/image/work-hero-video-20261112-1.mp4)和[应用图标](https://lf-flow-web-cdn.doubao.com/obj/flow-doubao/doubao/doubaowork_website_logo_76.png)。主要视图采用桌面工作区，省去系统窗口、个人信息和推广区域。窄屏可切换侧栏。

`browser/pack.py` 同时从 `workbench.html` 生成可独立使用的 `豆姐工作.html`，内嵌工作区与游戏运行时。打开「最近」中的《第二次点击 · 视频分镜》可查看示例。七个技能使用可编辑的离线模板，模型和连接器选择只改变界面。编辑内容在浏览器本地保存，导出为 Markdown。不同文件和不同浏览器的本地记录可能独立。

### 抖音

在 Chrome 观察[精选](https://www.douyin.com/jingxuan)和[推荐](https://www.douyin.com/?recommend=1)，按推荐页布局重建。1216 CSS 像素宽时左栏约 72、顶部约 56、右侧切换区约 60。使用[抖音图标](https://www.douyin.com/favicon.ico)。三个视频分别为 [MDN 花朵样片](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4)、本项目《风隙》动作演示的压缩版、头条地球横幅片段。封面取自这些本地文件。

### Bing 每日图片

用于头条文章、视频作者头像。下列链接保留图片服务提供的署名。

- [pic0.jpg](https://www.bing.com/th?id=OHR.Ailuropoda_ZH-CN5419382955_640x360.jpg)　两只正在爬树的大熊猫，四川省，中国 (© Juan Carlos Munoz/Minden)
- [pic1.jpg](https://www.bing.com/th?id=OHR.PortoVenere_ZH-CN2256584154_640x360.jpg)　韦内雷港，拉斯佩齐亚，意大利 (© Sean Pavone/Getty Images)
- [pic2.jpg](https://www.bing.com/th?id=OHR.TadamiLineTrain_ZH-CN5194778899_640x360.jpg)　第一只见川桥梁，福岛县，日本 (© iStock/Getty Images Plus)
- [pic3.jpg](https://www.bing.com/th?id=OHR.Pokljuka_ZH-CN4637610167_640x360.jpg)　日出时的云杉林与群山，波克卢卡，斯洛文尼亚 (© 24K-Production/Alamy)
- [pic4.jpg](https://www.bing.com/th?id=OHR.BlackForest_ZH-CN0985743298_640x360.jpg)　圣诞集市，拉芬纳峡谷，黑森林，德国 (© Arnulf Hettrich/Getty Images)
- [pic5.jpg](https://www.bing.com/th?id=OHR.CarduelisFlammea_ZH-CN6704504459_640x360.jpg)　暴风雪中栖息在桤木上的白腰朱顶雀，纽约，美国 (© Marie Read/Minden Pictures)
- [pic6.jpg](https://www.bing.com/th?id=OHR.FourGait_ZH-CN9285391293_640x360.jpg)　夕阳下的冰岛马 (© Jude Limage/Getty Images)

## 检查

使用已安装的 Playwright 与 Chrome 运行 `node browser/tests/sites.cjs` 和 `node browser/tests/encounter.cjs`。第一组在离线环境下从正常血量开战，验证胜利进入头条、跨页切换、输入隔离、搜索、文章、播放、触控滑动、返回场景、三个直接入口。第二组覆盖原先战斗、地形、失败与重试。另用 `node browser/tests/doubao.cjs` 可在空目录验证独立文件、编辑、刷新恢复与导出。


## 窗口与入口

从单页的地址栏右侧点击分屏图标，或用 `#windows` 进入重叠视窗。重叠和平铺下隐藏外层标签栏及地址栏，点击任意窗口标题栏的双栏图标可切换排列或恢复其他窗口。直接平铺预览使用 `#split`。独立豆包文件不带游戏外框。

- 拖动标题栏移动，双击标题栏最大化，拖动右下角调整大小。最小化的窗口可由其余窗口的排列菜单唤回。尺寸变化使用各窗口的实际可用宽高。
- 追踪来源入口在后方窗口中，首次分屏由豆姐窗口盖住。点击入口开始依次通过今日头疼、懂车王、豆姐、抖音。正常工具栏不显示目标提示。
- `node browser/tests/windows.cjs` 验证入口遮挡与点击、拖动、缩放、最小化恢复、平铺、保留草稿和进入主线后返回。

## 剧情与全景展台

主线从 `#story` 开始依次经过今日头疼、懂车王、豆姐、抖音，无数字选关。抖音关底胜利后打开飞输消息，进入断网幕间。`#level4` 保留第四关的直接调试入口。主线与抖音单关的独立文件由同一打包脚本输出。

懂车王第二关的车体使用汽车之家[小米 SU7 全景](https://pano.autohome.com.cn/car/ext/65768)和[尊界 V800 全景](https://pano.autohome.com.cn/car/ext/77785?src=share)的本地 WebP。SU7 采用海湾蓝样本及全景帧换色，尊X 采用星耀黑全景。在车型列表左侧挥刀轮换配置。站到展台下方的全景按钮或色块上挥刀，可切换旋转状态或车漆。车顶与引擎盖按每帧轮廓分为 12 段单向平台。

关卡角色、战斗、断踏板及实测报告均为游戏戏仿。运行 `node browser/tests/dongchedi.cjs` 检查键盘、触控、拼刀、切车、参数条、缓冲环、制动、时间轴和通往豆姐的出口。

独立入口 `#marshal` 的懂车王展台使用[汽车之家 2024 款小米 SU7 全景](https://pano.autohome.com.cn/car/ext/65768)的 30 个水平视角及海湾蓝、熔岩橙、雅灰三个正面斜视样本，转码为本地 WebP。视角 0 使用相应颜色样本，其余角度由原始洋红色全景帧在 Canvas 中映射到对应色调，配置共用同一外观。可横拖查看，或点击 360° 自动转动。各帧按车身透明轮廓采样 12 段承托面。参数与价格为 2024 款示例，可参考[车型上市资料](https://www.autohome.com.cn/news/202403/1294860.html)。试驾车使用同组侧视图。

第二阶段的尊界 S800 车型图取自[鸿蒙智行的尊界 S800 产品展示](https://hima.auto/zunjie/s800/)。[金黑车身](https://hima.auto/dam/hima-site/cn/zunjie/s800-new/images/exterior/zunjie-s800-gold-black.webp)用于星夜雪山，[银紫车身](https://hima.auto/dam/hima-site/cn/zunjie/s800-new/images/exterior/zunjie-s800-sliver-purple.webp)用于破晓冰原，[车身配色图](https://hima.auto/dam/hima-site/cn/zunjie/s800-new/images/design/zunjie-s800-car-paint.webp)用于横穿赛道的车辆和通关后的试驾交接。三张 WebP 随游戏离线打包。雨雪、光轨、平台、试车官和处决镜头由游戏实时绘制。

## 抖音直播间

通过 `#live`、抖音侧栏的「直播」或与 `prologue.html` 同目录的 `抖音直播间.html` 进入。默认播放「看见星球」。点击「换一间」可切换到江畔剧场、微距花园和《风隙》对战。聊天、关注、礼物和观众榜均在本地模拟，没有账号、支付或外部消息请求。

第四关进入音符核心战后使用相同的聊天区。切屏、定格和三连赞会触发消息。编辑弹幕时暂停战斗时钟，提交后继续。运行 `node browser/tests/room.cjs`、`node browser/tests/story.cjs` 和 `node browser/tests/live.cjs` 可分别验证直播间交互、主线顺序和抖音战斗转场。
