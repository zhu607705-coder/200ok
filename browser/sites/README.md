# 200 OK · 胜利后的三个标签页

从项目目录运行 `python3 browser/pack.py` 生成独立的 `prologue.html`。图片、视频、样式与脚本都会嵌入，单文件可离线分发。今日头条和抖音的快捷入口与它放在同一目录即可使用。豆包工作.html 可单独打开。开发版和单文件版均支持 `#toutiao`、`#doubao`、`#douyin` 直接预览。

`bridge.js` 收到 `boss-defeated` 后，保留一秒钟的胜利反馈再打开头条。等待期间若重开战斗或还原其他存档，这次跳转会取消。在站点内游戏时钟暂停，标签切换保留本次页面状态，隐藏的视频暂停。左上角下拉菜单可返回游戏。刷新站点会清除该站点临时状态。

## 范围与素材

三个界面均由 HTML、CSS、SVG 和本地 JS 构建。没有账号系统、外站跳转、客户端推广、教学遮罩或联网请求。新闻、天气、榜单和互动数为演示内容，豆包已发送的工作稿与界面选择保存在当前浏览器的本地存储中，附件仅显示文件名。抖音的评论、关注、点赞和收藏也仅在本次打开期间有效。

### 今日头条

2026-12-19 在 [头条首页](https://www.toutiao.com/) 测量 1440 × 900 视口。横幅高 351，字标 164 × 55，搜索栏 704 × 48，正文为 658 和 318 两栏，中间间隔 52，均为 CSS 像素。原页右栏移除登录推荐等模块，将热榜上移。保留内嵌字标和以下公开页面素材。

- [地球封面](https://lf9-static.bytednsdoc.com/obj/eden-cn/uhbfnupkbps/video/earth_v6.jpeg)
- [地球视频，截取开头 22 秒后转码](https://lf9-static.bytednsdoc.com/obj/eden-cn/uhbfnupkbps/video/earth_v6.mp4)
- [天气图标](https://sf3-cdn-tos.douyinstatic.com/obj/eden-cn/pipieh7nupabozups/toutiao_web_pc/weather_white/30.png)
- [搜索图标](https://lf-dw.toutiaostatic.com/obj/toutiao-duanwai/toutiao/toutiao_web_pc/svgs/search_icon_red.7fe98096.svg)
- [今日字标](https://lf-dw.toutiaostatic.com/obj/toutiao-duanwai/toutiao/toutiao_web_pc/svgs/subtract_logo.a9550d1b.svg)

### 豆包工作

聊天页返回区域提示。参照[官网](https://www.doubao.com/work)的[产品演示开头](https://lf-flow-web-cdn.doubao.com/obj/flow-doubao/flow_ug/static/image/work-hero-video-20261112-1.mp4)和[应用图标](https://lf-flow-web-cdn.doubao.com/obj/flow-doubao/doubao/doubaowork_website_logo_76.png)。主要视图采用桌面工作区，省去系统窗口、个人信息和推广区域。窄屏可切换侧栏。

`browser/pack.py` 同时从 `workbench.html` 生成可独立使用的 `豆包工作.html`，只内嵌该工作区的依赖。打开「最近」中的《第二次点击 · 视频分镜》可查看示例。七个技能使用可编辑的离线模板，模型和连接器选择只改变界面。编辑内容在浏览器本地保存，导出为 Markdown。不同文件和不同浏览器的本地记录可能独立。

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

在三个站点共用的地址栏右侧点击分屏图标，或用 `#windows` 直接进入重叠视窗。再次点图标才展开排列菜单，可切换为重叠、平铺或当前单页。直接平铺预览使用 `#split`。独立豆包文件不带游戏外框。

- 拖动标题栏移动，双击标题栏最大化，拖动右下角调整大小。顶部标签可以唤回最小化的窗口。尺寸变化使用各窗口的实际可用宽高。
- 断网诊断入口在后方窗口中，首次分屏由豆包窗口盖住。点击露出的入口会进入第 5 站。正常工具栏不显示目标提示。
- `node browser/tests/windows.cjs` 验证入口遮挡与点击、拖动、缩放、最小化恢复、平铺、保留草稿和进入断网诊断。
