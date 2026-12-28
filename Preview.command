#!/bin/bash
# Double-click to see the page in your browser. Close this window to stop.
cd "$(dirname "$0")" || exit 1
PORT=8100
while lsof -i :$PORT >/dev/null 2>&1; do PORT=$((PORT+1)); done
(sleep 1; open "http://localhost:$PORT/") &
# "no-store" tells the browser to always load your latest files, not saved copies.
python3 -c '
import sys, http.server as h
class Page(h.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
h.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), Page).serve_forever()
' $PORT
