"""Run the editable game on loopback. Expose only index.html and its runtime assets."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / 'index.html'
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8174


class Game(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def send_head(self):
        if self.headers.get('Host') not in (f'127.0.0.1:{PORT}', f'localhost:{PORT}'):
            self.send_error(403)
            return
        name = unquote(urlsplit(self.path).path)
        if name == '/':
            name = '/index.html'
        allowed = set(re.findall(r'(?:src|href)="(browser/[^"]+)"', INDEX.read_text()))
        asset = re.fullmatch(r'/browser/sites/assets/[\w.-]+\.(?:png|jpg|svg|mp4|ico|webp)', name)
        if name != '/index.html' and name[1:] not in allowed and not asset:
            self.send_error(404)
            return
        file = (ROOT / name[1:]).resolve()
        if not file.is_relative_to(ROOT) or not file.is_file():
            self.send_error(404)
            return
        return super().send_head()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', PORT), Game) as server:
        print(f'http://127.0.0.1:{PORT}/', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
