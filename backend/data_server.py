#!/usr/bin/env python3
"""
简单的数据文件服务器
用于在开发环境中提供 data/ 目录下的文件
"""

import http.server
import socketserver
import os
import sys
from pathlib import Path

# 获取项目根目录
ROOT_DIR = Path(__file__).parent.parent
DATA_DIR = ROOT_DIR / "data"

PORT = 8000

class DataHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DATA_DIR), **kwargs)
    
    def end_headers(self):
        # 添加 CORS 头，允许前端访问
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

def main():
    if not DATA_DIR.exists():
        print(f"❌ 数据目录不存在: {DATA_DIR}")
        print("请先运行 rhythm_tracker.py 生成数据文件")
        sys.exit(1)
    
    os.chdir(DATA_DIR)
    
    with socketserver.TCPServer(("", PORT), DataHandler) as httpd:
        print(f"📁 数据文件服务器启动")
        print(f"📍 服务地址: http://localhost:{PORT}")
        print(f"📂 数据目录: {DATA_DIR.absolute()}")
        print(f"🔄 按 Ctrl+C 停止\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 数据服务器已停止")

if __name__ == "__main__":
    main()

