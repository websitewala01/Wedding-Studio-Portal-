from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parent / 'dist'))
with ThreadingHTTPServer(('127.0.0.1', 0), handler) as httpd:
    print('Open http://127.0.0.1:%d/' % httpd.server_port, flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
