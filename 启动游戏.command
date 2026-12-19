#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if /usr/bin/curl --silent --fail --max-time 2 http://127.0.0.1:8174/ | /usr/bin/grep -Fq 'browser/game.js'; then
  echo "游戏服务已启动。打开 http://127.0.0.1:8174/ 即可游玩。"
  exit 0
fi
echo "请保留这个窗口，打开 http://127.0.0.1:8174/ 即可游玩。按 Control+C 停止服务。"
exec python3 browser/serve.py
