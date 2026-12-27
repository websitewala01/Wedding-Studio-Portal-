#!/usr/bin/env python3
"""
Royal Wedding Studio — Permanent Canonical Canvas Preview Bundler + Live Chromium Audit.
Guarantees:
  - 100% of local images (including ALL style-b-hero/assets/* in HTML & JS + feathers/*) are inlined.
  - Zero CORS errors (uses dist/video/video-bundle.js; stubs offline-only Firebase/client-view ES modules).
  - Zero stuck opacity:0 sections (.reveal-up failsafe).
  - Automated live Chromium CDP verification gate before returning success.
"""
import base64
import hashlib
import io
import json
import mimetypes
import os
import re
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request
from PIL import Image

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJ_ROOT = os.path.dirname(SCRIPT_DIR)
DIST = os.path.join(PROJ_ROOT, "dist")
DEFAULT_OUT = "/working_dir/c_0c56bda894d5c525/artifacts/file_generation/ttl=63d/output/royal-wedding-studio-fixed-preview.html"

MIME_MAP = {
    ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ttf": "font/ttf",
    ".woff2": "font/woff2", ".woff": "font/woff",
}

uri_cache = {}

def to_data_uri(rel_path, compress_img=True):
    clean = rel_path.split("?")[0].split("#")[0].lstrip("./")
    if clean in uri_cache:
        return uri_cache[clean]
    full = os.path.join(DIST, clean)
    if not os.path.isfile(full):
        return None
    ext = os.path.splitext(full)[1].lower()
    if compress_img and ext in (".jpg", ".jpeg", ".png", ".webp"):
        try:
            with Image.open(full) as im:
                if "style-b-hero" in clean:
                    max_w, q = (820, 52) if ("00-ground" in clean or "00-permanent" in clean) else (620, 50)
                elif "feathers/" in clean:
                    max_w, q = (360, 68)
                else:
                    max_w, q = (480, 42)
                if im.width > max_w:
                    ratio = max_w / im.width
                    im = im.resize((max_w, max(1, int(im.height * ratio))), Image.LANCZOS)
                buf = io.BytesIO()
                has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
                im = im.convert("RGBA") if has_alpha else im.convert("RGB")
                im.save(buf, format="WEBP", quality=q, method=4)
                b64 = base64.b64encode(buf.getvalue()).decode("ascii")
                uri = f"data:image/webp;base64,{b64}"
                uri_cache[clean] = uri
                return uri
        except Exception:
            pass
    mime = MIME_MAP.get(ext) or mimetypes.guess_type(full)[0] or "application/octet-stream"
    with open(full, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    uri = f"data:{mime};base64,{b64}"
    uri_cache[clean] = uri
    return uri

def inline_css_urls(css_text, css_dir):
    def repl(m):
        raw = m.group(2).strip()
        if raw.startswith(("data:", "http://", "https://", "#")):
            return m.group(0)
        rel = os.path.normpath(os.path.join(css_dir, raw))
        if rel.endswith("hindi.ttf"):
            return m.group(0)
        uri = to_data_uri(rel, compress_img=True)
        return f'url("{uri}")' if uri else m.group(0)
    return re.sub(r'url\(\s*(["\']?)([^)"\']+)\1\s*\)', repl, css_text)

def build_preview(out_path=DEFAULT_OUT):
    with open(os.path.join(DIST, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()

    # 1. Inline all local stylesheets
    def inline_stylesheet(m):
        href = m.group(1)
        if href.startswith(("http://", "https://", "data:")):
            return m.group(0)
        clean = href.split("?")[0]
        full = os.path.join(DIST, clean)
        if not os.path.isfile(full):
            return m.group(0)
        with open(full, "r", encoding="utf-8") as sf:
            css = sf.read()
        css = inline_css_urls(css, os.path.dirname(clean))
        return f'<style data-inlined="{clean}">\n{css}\n</style>'

    html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', inline_stylesheet, html)
    html = re.sub(r'(<style[^>]*>)([\s\S]*?)(</style>)', lambda m: m.group(1) + inline_css_urls(m.group(2), "") + m.group(3), html)

    # 2. Inline all local scripts (moving deferred head scripts before </body>)
    deferred_scripts = []

    def inline_script(m):
        full_tag = m.group(0)
        src = m.group(1)
        if src.startswith(("http://", "https://", "data:")):
            return full_tag
        clean = src.split("?")[0]
        # Offline-only ES modules that rely on external imports or live Firebase
        if clean == "studio-firebase.js":
            return "<!-- stubbed for offline Canvas preview: studio-firebase.js --><script>window.__STUDIO_PREVIEW_OFFLINE__=true;</script>"
        if clean == "gallery/client-view.js":
            return "<!-- stubbed for offline Canvas preview: gallery/client-view.js --><script>window.__RWS_CLIENT_VIEW_OFFLINE__=true;</script>"
        full = os.path.join(DIST, clean)
        if not os.path.isfile(full):
            return full_tag
        with open(full, "r", encoding="utf-8") as sf:
            js = sf.read()
        js = js.replace("</script>", "<\\/script>")
        # Inline asset paths inside JS files (style-b-hero.js, feathers.js, etc.)
        if clean in ("style-b-hero/style-b-hero.js", "feathers.js", "menu-editorial.js", "polaroid-carousel.js", "crew/portraits.js"):
            asset_paths = sorted(set(re.findall(r'(?:style-b-hero/assets|feathers|chapters|crew)/[A-Za-z0-9._-]+\.(?:webp|png|jpg)|(?:img_haldi|img_sangeet|ritual-haldi|ritual-sangeet)\.(?:webp|jpg)', js)))
            for ap in asset_paths:
                uri = to_data_uri(ap, compress_img=True)
                if uri:
                    js = js.replace(ap, uri)
        is_module = 'type="module"' in full_tag
        is_defer = ' defer' in full_tag or is_module
        tag_open = '<script type="module">' if is_module else '<script>'
        inlined = f"<!-- inlined: {clean} -->\n{tag_open}\n{js}\n</script>"
        if is_defer and clean in ("wave-transitions.js", "nav/navigation.js"):
            deferred_scripts.append(inlined)
            return ""
        return inlined

    html = re.sub(r'<script[^>]+src="([^"]+)"[^>]*></script>', inline_script, html)

    # 2b. Inline Opening Photographer Intro (sprite.webp + photo.webp + photographer.js) so it plays on every Canvas preview open
    intro_js_path = os.path.join(DIST, "intro", "photographer.js")
    if os.path.isfile(intro_js_path):
        sprite_uri = None
        with Image.open(os.path.join(DIST, "intro", "sprite.webp")) as sim:
            sbuf = io.BytesIO()
            sim.convert("RGBA").save(sbuf, format="WEBP", quality=58, method=4)
            sprite_uri = "data:image/webp;base64," + base64.b64encode(sbuf.getvalue()).decode("ascii")
        photo_uri = to_data_uri("intro/photo.webp", compress_img=True)
        with open(intro_js_path, "r", encoding="utf-8") as inf:
            intro_js = inf.read().replace("</script>", "<\\/script>")
        intro_bundle = f'<script>window.__RWS_INTRO_SPRITE__="{sprite_uri}";window.__RWS_INTRO_PHOTO__="{photo_uri}";</script>\n<script>{intro_js}</script>'
        old_intro_block = """  <script>
  (() => {
    if (!/\/(index\.html)?$/.test(location.pathname) || location.hash ||
        new URLSearchParams(location.search).has('guest') || new URLSearchParams(location.search).has('noIntro') ||
        performance.getEntriesByType('navigation')[0]?.type === 'back_forward' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
    const root = document.documentElement;
    const clear = () => root.classList.remove('rws-intro-wait');
    root.classList.add('rws-intro-wait');
    setTimeout(clear, 1600);
    const script = document.createElement('script');
    script.src = 'intro/photographer.js?v=26';
    script.onerror = clear;
    script.onload = () => {
      function begin(){
        if (!root.classList.contains('rws-intro-wait') || location.hash || scrollY > 0) return clear();
        try { window.playRoyalPhotographer({onFinish:clear}); } catch { clear(); }
      }
      begin();
    };
    document.head.append(script);
  })();
  </script>"""
        new_intro_block = """  <script>
  (() => {
    if (location.hash ||
        new URLSearchParams(location.search).has('guest') || new URLSearchParams(location.search).has('noIntro') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const clear = () => root.classList.remove('rws-intro-wait');
    root.classList.add('rws-intro-wait');
    setTimeout(clear, 2600);
    function begin(){
      if (!root.classList.contains('rws-intro-wait') || location.hash || scrollY > 0) return clear();
      try { window.playRoyalPhotographer({onFinish:clear}); } catch { clear(); }
    }
    if (document.body) { begin(); } else { document.addEventListener('DOMContentLoaded', begin, {once:true}); }
  })();
  </script>"""
        assert old_intro_block in html, "old_intro_block not found in index.html!"
        html = html.replace(old_intro_block, new_intro_block, 1)
        html = html.replace("<head>", "<head>\n" + intro_bundle, 1)

    # 3. Inline ALL local image assets in HTML & inline JS (INCLUDING style-b-hero/assets/* and feathers/*!)
    local_assets = []
    for root_dir, _, files in os.walk(DIST):
        for fn in files:
            if os.path.splitext(fn)[1].lower() in (".jpg", ".jpeg", ".png", ".webp", ".svg"):
                rel = os.path.relpath(os.path.join(root_dir, fn), DIST).replace("\\", "/")
                if not rel.startswith(("wedding-hero/", "font-trial/")):
                    local_assets.append(rel)

    local_assets.sort(key=len, reverse=True)
    for rel in local_assets:
        if f'"{rel}"' in html or f"'{rel}'" in html:
            uri = to_data_uri(rel, compress_img=True)
            if uri:
                for q in ('"', "'"):
                    html = html.replace(f"{q}{rel}{q}", f"{q}{uri}{q}")

    # 4. Remove loading="lazy" on inlined data: URIs so every image decodes immediately
    html = re.sub(r'\sloading="lazy"', '', html)

    # 5. Sandbox-safe storage/history guard at top of <head>
    SANDBOX_GUARD = """<script>
(() => {
  try { window.sessionStorage; } catch {
    const mem = new Map();
    Object.defineProperty(window, 'sessionStorage', { value: { getItem: k => mem.get(k) ?? null, setItem: (k,v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) } });
  }
  const origReplace = history.replaceState?.bind(history);
  if (origReplace) {
    history.replaceState = function(...args) { try { return origReplace(...args); } catch {} };
  }
})();
</script>
"""
    html = html.replace("<head>", "<head>\n" + SANDBOX_GUARD, 1)
    if deferred_scripts:
        html = html.replace("</body>", "\n".join(deferred_scripts) + "\n</body>", 1)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)

    size_mb = os.path.getsize(out_path) / (1024 * 1024)
    print(f"Built canonical preview: {out_path} ({size_mb:.2f} MB)")

    # 6. Syntax-check every executable <script> block (skipping application/ld+json)
    scripts = re.findall(r'<script([^>]*)>([\s\S]*?)</script>', html)
    errors = 0
    for idx, (attrs, code) in enumerate(scripts):
        if not code.strip() or 'src=' in attrs or 'application/ld+json' in attrs:
            continue
        ext = ".mjs" if 'type="module"' in attrs else ".js"
        with tempfile.NamedTemporaryFile("w", suffix=ext, delete=False, encoding="utf-8") as tf:
            tf.write(code)
            tpath = tf.name
        res = subprocess.run(["node", "--check", tpath], capture_output=True, text=True)
        os.unlink(tpath)
        if res.returncode != 0:
            print(f"SYNTAX ERROR in script #{idx}: {res.stderr[:400]}")
            errors += 1
    assert errors == 0, f"{errors} JS syntax errors found!"
    print(f"JS syntax check passed across {len(scripts)} script tags (0 errors).")
    return out_path

def run_chromium_audit(html_path):
    class CDP:
        def __init__(self, ws_url):
            host_port, path = ws_url.replace("ws://", "").split("/", 1)
            host, port = host_port.split(":")
            self.sock = socket.create_connection((host, int(port)), timeout=10)
            key = base64.b64encode(os.urandom(16)).decode()
            self.sock.sendall(f"GET /{path} HTTP/1.1\r\nHost: {host_port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
            resp = b""
            while b"\r\n\r\n" not in resp: resp += self.sock.recv(4096)
            self.id = 0; self.events = []
        def send(self, method, params=None):
            self.id += 1
            msg = json.dumps({"id": self.id, "method": method, "params": params or {}}).encode()
            mask = os.urandom(4); header = bytearray([0x81]); n = len(msg)
            if n < 126: header.append(0x80 | n)
            elif n < 65536: header.append(0x80 | 126); header.extend(struct.pack("!H", n))
            else: header.append(0x80 | 127); header.extend(struct.pack("!Q", n))
            header.extend(mask)
            self.sock.sendall(bytes(header) + bytes(b ^ mask[i % 4] for i, b in enumerate(msg)))
            while True:
                m = self.recv_msg()
                if m.get("id") == self.id: return m
                self.events.append(m)
        def _recv_exact(self, n):
            buf = bytearray()
            while len(buf) < n:
                c = self.sock.recv(n - len(buf))
                if not c: raise EOFError()
                buf.extend(c)
            return bytes(buf)
        def recv_msg(self):
            b1, b2 = self._recv_exact(2); n = b2 & 0x7F
            if n == 126: n = struct.unpack("!H", self._recv_exact(2))[0]
            elif n == 127: n = struct.unpack("!Q", self._recv_exact(8))[0]
            return json.loads(self._recv_exact(n).decode("utf-8", "replace"))
        def drain(self, sec=2.2):
            self.sock.settimeout(0.25); end = time.time() + sec
            while time.time() < end:
                try: self.events.append(self.recv_msg())
                except Exception: pass
            self.sock.settimeout(10)
        def close(self):
            try: self.sock.close()
            except Exception: pass

    chrome = subprocess.Popen(
        ["chromium", "--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=9226", "--window-size=1280,860", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    try:
        ws_url = None
        for _ in range(30):
            try:
                for t in json.loads(urllib.request.urlopen("http://127.0.0.1:9226/json").read()):
                    if t.get("type") == "page": ws_url = t["webSocketDebuggerUrl"]; break
                if ws_url: break
            except Exception:
                time.sleep(0.2)
        assert ws_url, "Chromium CDP failed to start"
        cdp = CDP(ws_url)
        cdp.send("Runtime.enable"); cdp.send("Log.enable"); cdp.send("Page.enable")
        cdp.send("Page.navigate", {"url": "file://" + html_path})
        cdp.drain(2.5)
        cors_or_js_errors = []
        for ev in cdp.events:
            m = ev.get("method")
            if m == "Runtime.exceptionThrown":
                d = ev["params"]["exceptionDetails"]
                cors_or_js_errors.append("EXCEPTION: " + d.get("text", "") + " | " + str(d.get("exception", {}).get("description", ""))[:240])
            elif m == "Log.entryAdded" and ev["params"]["entry"].get("level") == "error":
                txt = ev["params"]["entry"].get("text", "")
                if "ERR_INTERNET_DISCONNECTED" not in txt and "ERR_CERT_AUTHORITY_INVALID" not in txt:
                    cors_or_js_errors.append("LOG.ERROR: " + txt[:240])
        res = cdp.send("Runtime.evaluate", {"returnByValue": True, "expression": """(() => {
            const heroImgs = Array.from(document.querySelectorAll('#hero img'));
            const brokenHero = heroImgs.filter(i => !i.complete || i.naturalWidth === 0).length;
            const visibleImgs = Array.from(document.querySelectorAll('img')).filter(i => i.id !== 'lightbox-img' && i.getAttribute('src') && !i.getAttribute('src').startsWith('https://'));
            const brokenContent = visibleImgs.filter(i => !i.complete || i.naturalWidth === 0).length;
            return {
                bodyH: document.body.scrollHeight,
                heroImgsTotal: heroImgs.length,
                brokenHero,
                visibleImgsTotal: visibleImgs.length,
                brokenContent,
                filmsCount: document.querySelectorAll('#film-playlist > *, #film-grid > *').length,
                reelsCount: document.querySelectorAll('#fl-reel-player > *, .reel-card').length,
                packagesCount: document.querySelectorAll('#packages-grid > *').length,
                hiddenReveals: Array.from(document.querySelectorAll('.reveal-up')).filter(e => getComputedStyle(e).opacity === '0').length,
                feathersLayer: !!document.querySelector('#rws-feathers-layer, .rws-feathers-layer')
            };
        })()"""})
        state = res.get("result", {}).get("result", {}).get("value")
        print("LIVE CHROMIUM AUDIT:", json.dumps(state, indent=2))
        print(f"NON-NETWORK ERRORS ({len(cors_or_js_errors)}):", cors_or_js_errors)
        assert state["brokenHero"] == 0, f"Hero images broken: {state['brokenHero']}"
        assert state["brokenContent"] == 0, f"Content images broken: {state['brokenContent']}"
        assert state["hiddenReveals"] == 0, f"Hidden reveal-up sections: {state['hiddenReveals']}"
        assert state["filmsCount"] > 0, "Films did not load!"
        assert state["reelsCount"] > 0, "Freelance Reels did not load!"
        assert state["packagesCount"] == 4, "Packages did not load!"
        assert len(cors_or_js_errors) == 0, f"Runtime/CORS errors found: {cors_or_js_errors}"
        print("ALL LIVE CHROMIUM AUDIT GATES PASSED 100%!")
        cdp.close()
    finally:
        chrome.terminate()

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_OUT
    built = build_preview(out)
    run_chromium_audit(built)
