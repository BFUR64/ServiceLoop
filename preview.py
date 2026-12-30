
from http.server import HTTPServer, SimpleHTTPRequestHandler
from typing import Any, override
from urllib.parse import urlsplit
import socket


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, request: socket.socket, client_address: tuple[str, int], server: HTTPServer,) -> None:
        super().__init__(request, client_address, server, directory="dist")

    @override
    def translate_path(self, path: str) -> str:
        prefix = "/ServiceLoop"

        parsed_path = urlsplit(path).path

        if parsed_path == prefix or parsed_path.startswith(prefix + "/"):
            path = parsed_path[len(prefix):] or "/"

        return super().translate_path(path)


if __name__ == "__main__":
    server = HTTPServer(("localhost", 8080), Handler)

    print("Serving ServiceLoop at http://localhost:8080/ServiceLoop/")
    print("Press Ctrl+C to stop.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
    finally:
        server.server_close()
        print("Server stopped.")
