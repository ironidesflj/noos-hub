"""Verifica a URL curta em um servidor estático temporário, sem acessar produção."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.request import urlopen

with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        root = f"http://127.0.0.1:{server.server_port}"
        with urlopen(root + "/links", timeout=5) as response:
            assert response.url == root + "/links/"
            assert response.status == 200
            assert response.read() == Path("links/index.html").read_bytes()
        print("Servidor local · /links → /links/ · HTML completo")
    finally:
        server.shutdown()
