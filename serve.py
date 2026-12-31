"""Local DIHEI server with the same clean routes as the published game."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

GAME = Path(__file__).resolve().parent / "game"


class GameHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(GAME), **kwargs)

    def send_head(self):
        route = urlsplit(self.path).path
        if route in ("/Bridge", "/Bern", "/credits"):
            self.path = route + ".html"
        return super().send_head()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8080), GameHandler) as server:
        print("Open http://127.0.0.1:8080/", flush=True)
        server.serve_forever()
