"""Open the local Chouify preview with the Python standard library."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


def main():
    folder = Path(__file__).resolve().parent
    if not (folder / "index.html").is_file():
        folder = folder / "chouify-web"
    if not (folder / "index.html").is_file():
        raise SystemExit("Place this launcher beside the extracted chouify-web folder.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(folder))
    with ThreadingHTTPServer(("127.0.0.1", 8767), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Chouify is running at {url}\nPress Ctrl+C to stop.", flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
