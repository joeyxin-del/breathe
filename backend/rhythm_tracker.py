#!/usr/bin/env python3
"""
Breathe - Rhythm Tracker
计算四层时间节奏状态并输出 JSON 数据
"""

import json
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional
import time

try:
    from dateutil import parser as date_parser
    import pytz
except ImportError:
    print("请先安装依赖: pip install -r requirements.txt")
    sys.exit(1)


class RhythmTracker:
    """节奏追踪器 - 计算四层时间节奏状态"""
    
    def __init__(self, config_path: str = "config.json"):
        """初始化追踪器"""
        self.config_path = config_path
        self.config = self._load_config()
        # 数据目录：如果是相对路径，则相对于项目根目录
        data_dir_str = self.config.get("data_dir", "./data")
        if Path(data_dir_str).is_absolute():
            self.data_dir = Path(data_dir_str)
        else:
            # 相对于项目根目录（backend 的父目录）
            self.data_dir = Path(__file__).parent.parent / data_dir_str
        self.data_dir.mkdir(parents=True, exist_ok=True)
        
        # 时区设置（必须在解析日期之前设置）
        timezone_str = self.config.get("timezone", "local")
        if timezone_str == "local":
            self.tz = pytz.timezone("Asia/Shanghai")  # 默认中国时区
        else:
            self.tz = pytz.timezone(timezone_str)
        
        # 解析锚点日期
        anchor_str = self.config.get("anchor_date", "2024-01-01T00:00:00")
        self.anchor_date = self._parse_datetime(anchor_str)
        
        # 配置参数
        self.semester_months = self.config.get("semester_months", 6)
        self.project_months = self.config.get("project_months", 2)
        self.project_override = self.config.get("project_override_months")
        self.low_intensity_days = self.config.get("low_intensity_weekdays", [2, 5, 6])
        self.block_minutes = self.config.get("block_minutes", 30)
        
        # 上次状态（用于检测边界事件）
        self.last_status = None
        
        # 初始化事件日志文件（如果不存在）
        self._init_events_log()
    
    def _load_config(self) -> Dict:
        """加载配置文件"""
        config_file = Path(__file__).parent / self.config_path
        if config_file.exists():
            with open(config_file, "r", encoding="utf-8") as f:
                return json.load(f)
        return {}
    
    def _init_events_log(self):
        """初始化事件日志文件（如果不存在）"""
        log_file = self.data_dir / "events.log.jsonl"
        if not log_file.exists():
            # 创建空文件
            log_file.touch()
    
    def _parse_datetime(self, dt_str: str) -> datetime:
        """解析日期时间字符串"""
        try:
            dt = date_parser.parse(dt_str)
            if dt.tzinfo is None:
                dt = self.tz.localize(dt)
            return dt
        except Exception as e:
            print(f"解析日期失败: {e}")
            return datetime.now(self.tz)
    
    def _get_now(self) -> datetime:
        """获取当前时间（带时区）"""
        return datetime.now(self.tz)
    
    def calculate_rhythm(self, now: Optional[datetime] = None) -> Dict:
        """计算当前节奏状态"""
        if now is None:
            now = self._get_now()
        
        # 计算从锚点日期开始的各层进度
        delta = now - self.anchor_date
        
        # 1. Semester (半年周期)
        semester_days = self.semester_months * 30  # 简化：每月30天
        semester_index = int(delta.days / semester_days)
        semester_offset = delta.days % semester_days
        semester_progress = semester_offset / semester_days
        
        # 2. Project (项目周期)
        project_months = self.project_override or self.project_months
        project_days = project_months * 30
        # 在当前学期内的项目索引
        project_index_in_semester = int(semester_offset / project_days)
        project_offset = semester_offset % project_days
        project_progress = project_offset / project_days
        # 全局项目索引
        project_index = semester_index * (self.semester_months // project_months) + project_index_in_semester
        
        # 3. Week (周周期)
        week_index = int(delta.days / 7)
        week_offset = delta.days % 7
        week_progress = week_offset / 7
        # 当前是周几（1=周一，7=周日）
        current_weekday = now.weekday() + 1  # weekday() 返回 0-6，+1 后为 1-7
        
        # 4. Day (日周期)
        day_index = delta.days
        day_hours = now.hour + now.minute / 60 + now.second / 3600
        day_progress = day_hours / 24
        
        # 判断是否为低强度日（周三=2, 周六=5, 周日=6）
        weekday = now.weekday()  # 0=Monday, 6=Sunday
        is_low_intensity = weekday in self.low_intensity_days
        
        return {
            "now": now.isoformat(),
            "timezone": str(self.tz),
            "semester_index": semester_index,
            "semester_progress": round(semester_progress, 4),
            "semester_day": semester_offset + 1,  # 学期内的第几天（从1开始）
            "project_index": project_index,
            "project_progress": round(project_progress, 4),
            "project_day": project_offset + 1,  # 项目内的第几天（从1开始）
            "week_index": week_index,
            "week_progress": round(week_progress, 4),
            "week_day": current_weekday,  # 周内的第几天（1=周一，7=周日）
            "day_index": day_index,
            "day_progress": round(day_progress, 4),
            "day_hour": round(day_hours, 2),  # 一天中的第几个小时（0-24）
            "is_low_intensity_today": is_low_intensity
        }
    
    def detect_boundary_events(self, current_status: Dict, last_status: Optional[Dict]) -> List[str]:
        """检测边界事件（跨过周期边界）"""
        if last_status is None:
            return []
        
        events = []
        
        if current_status["semester_index"] != last_status["semester_index"]:
            events.append("SEMESTER")
        if current_status["project_index"] != last_status["project_index"]:
            events.append("PROJECT")
        if current_status["week_index"] != last_status["week_index"]:
            events.append("WEEK")
        if current_status["day_index"] != last_status["day_index"]:
            events.append("DAY")
        
        return events
    
    def save_status(self, status: Dict):
        """保存状态到 status.json"""
        status_file = self.data_dir / "status.json"
        with open(status_file, "w", encoding="utf-8") as f:
            json.dump(status, f, indent=2, ensure_ascii=False)
    
    def log_event(self, status: Dict, events: List[str]):
        """记录事件到 events.log.jsonl"""
        if not events:
            return
        
        event_log = {
            "timestamp": status["now"],
            "crossed_boundaries": events,
            "project_index": status["project_index"],
            "week_index": status["week_index"],
            "is_low_intensity_today": status["is_low_intensity_today"]
        }
        
        log_file = self.data_dir / "events.log.jsonl"
        with open(log_file, "a", encoding="utf-8") as f:
            f.write(json.dumps(event_log, ensure_ascii=False) + "\n")
    
    def update(self):
        """更新状态并保存"""
        status = self.calculate_rhythm()
        events = self.detect_boundary_events(status, self.last_status)
        
        self.save_status(status)
        
        if events:
            self.log_event(status, events)
            print(f"[{status['now']}] 检测到边界事件: {', '.join(events)}")
        
        self.last_status = status
        return status
    
    def run_loop(self, interval: int = 30):
        """持续运行，定期更新"""
        print(f"🌬️ Breathe Rhythm Tracker 启动")
        print(f"📁 数据目录: {self.data_dir.absolute()}")
        print(f"⏱️  更新间隔: {interval} 秒")
        print(f"🔄 按 Ctrl+C 停止\n")
        
        # 首次更新
        self.update()
        
        try:
            while True:
                time.sleep(interval)
                self.update()
        except KeyboardInterrupt:
            print("\n👋 节奏追踪器已停止")


def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Breathe Rhythm Tracker")
    parser.add_argument("--config", default="config.json", help="配置文件路径")
    parser.add_argument("--interval", type=int, default=30, help="更新间隔（秒）")
    parser.add_argument("--once", action="store_true", help="只运行一次，不循环")
    
    args = parser.parse_args()
    
    tracker = RhythmTracker(config_path=args.config)
    
    if args.once:
        status = tracker.update()
        print(json.dumps(status, indent=2, ensure_ascii=False))
    else:
        tracker.run_loop(interval=args.interval)


if __name__ == "__main__":
    main()

