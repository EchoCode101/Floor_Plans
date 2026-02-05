#!/usr/bin/env python3
"""
Simple HTTP server for serving the Home Plans Gallery locally
Run with: python server.py
Then open: http://localhost:8000
"""

import http.server
import socketserver
import os
import webbrowser
from pathlib import Path

PORT = 8000

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers to allow local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

def main():
    # Change to project root directory (two levels up from backend)
    project_root = Path(__file__).parent.parent.parent
    os.chdir(project_root)
    
    with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
        print(f"🏠 Home Plans Gallery Server")
        print(f"📍 Local directory: {os.getcwd()}")
        print(f"🌐 Server running at: http://localhost:{PORT}/src/frontend/")
        print(f"📱 Open your browser and navigate to: http://localhost:{PORT}/src/frontend/")
        print(f"⏹️  Press Ctrl+C to stop the server")
        print("-" * 50)
        
        # Auto-open browser
        try:
            webbrowser.open(f'http://localhost:{PORT}/src/frontend/')
            print("🚀 Browser opened automatically")
        except:
            print("💡 Could not open browser automatically")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n⏹️  Server stopped")

if __name__ == "__main__":
    main()
