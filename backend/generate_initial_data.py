#!/usr/bin/env python3
"""
生成初始数据文件
用于测试或手动生成数据
"""

import sys
from pathlib import Path

# 添加当前目录到路径
sys.path.insert(0, str(Path(__file__).parent))

from rhythm_tracker import RhythmTracker
import json

def main():
    print("生成初始数据文件...")
    print()
    
    try:
        tracker = RhythmTracker()
        status = tracker.update()
        
        print("✅ 数据文件生成成功！")
        print(f"📁 数据目录: {tracker.data_dir.absolute()}")
        print()
        print("当前状态:")
        print(json.dumps(status, indent=2, ensure_ascii=False))
        
    except Exception as e:
        print(f"❌ 生成数据文件失败: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()

