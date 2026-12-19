"""Build the tutorial independently of the parallel browser encounter."""
from pathlib import Path
here=Path(__file__).resolve().parent
root=here.parents[1]
def read(file):
    return (here/file).read_text()
def page(name,title,body,modules,css=''):
    js='\n'.join('<script>\n'+src+'\n</script>' for src in modules)
    (root/name).write_text(f'''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><link rel="icon" href="data:,">
<style>body{{margin:0;background:#f4f6fa}}canvas{{display:block;outline:none;touch-action:none;user-select:none;-webkit-touch-callout:none}}{css}</style>
</head><body>{body}
{js}
</body></html>''')
core=read('../art.js')
rig=read('../../风隙/game/cursor-v13.js')
enemies=read('enemies.js')
if (here/'specimens.js').exists():
    page('小怪图鉴.html','200 OK · 小怪图鉴','<canvas width="2880" height="1800" aria-label="卡顿杂点小虫与尖刺广告小弹窗的动作图鉴"></canvas>',[core,enemies,read('specimens.js').replace('/* @preview */',rig)],'canvas{width:min(100vw,160vh);margin:auto}body{display:grid;min-height:100dvh;align-items:center;background:#e9ecf2}')
if (here/'controls.js').exists():
    scene=read('../scene.js')
    shell=scene[:scene.index('function drawNewTab()')] + scene[scene.index('const elementNames='):scene.index('function drawElement(')] + scene[scene.index('function drawElement('):].split('\n}')[0]+'\n}'
    cursor=read('../cursor-adapter.js').replace('/* @import-cursor-v13 */',read('../../风隙/game/cursor-v13.js'))
    page('序章·输入框劫持.html','200 OK · 输入框劫持','<canvas tabindex="0" aria-label="A D 移动，空格跳跃，左键或 J 挥刀，空中 S 加攻击下劈，站在蓝色链接上按 E 或 F 确认"></canvas>',[core,shell,cursor,enemies]+[read(s+'.js') for s in ('world','page','feed','controls')],'body{overflow:hidden}canvas{width:100vw;height:100vh;height:100dvh}')

    game=(root/'序章·输入框劫持.html').read_text()
    (root/'正义的群殴.html').write_text(game.replace("if(location.hash==='#swarm')swarmStart();","swarmStart();").replace('200 OK · 输入框劫持','200 OK · 正义的群殴'))
    # Keep a portable route with its own waterfall level for standalone demos.
    portable=game.replace("if(location.hash==='#practice')startFeed();", "startFeed();").replace("else location.assign(location.protocol==='file:'?'prologue.html#level1':'./#level1');","")
    (root/'序章·瀑布迷宫.html').write_text(portable)
