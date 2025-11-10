# 🌬️ Breathe — Personal Rhythm Dashboard

> 看见时间的节奏，而不是被时间裹挟。

Breathe 是一款帮助创作者、研究者与高密度工作者保持**人生节奏自觉**的轻量化可视化网站。

## 📋 项目结构

```
breathe/
├── backend/              # Python 后台服务
│   ├── rhythm_tracker.py    # 节奏计算核心
│   ├── config.json          # 配置文件
│   └── requirements.txt     # Python 依赖
├── frontend/            # React 前端应用
│   ├── src/
│   ├── public/
│   └── package.json
├── data/                # 数据输出目录
│   ├── status.json         # 当前状态
│   └── events.log.jsonl    # 事件日志
└── README.md
```

## 🚀 快速开始

详细步骤请查看 [QUICKSTART.md](./QUICKSTART.md)

### 快速启动（一键脚本）

**Windows:**
```bash
start.bat
```

**Linux/Mac:**
```bash
chmod +x start.sh && ./start.sh
```

### 手动启动

1. **安装依赖**
   ```bash
   # 后台
   cd backend && pip install -r requirements.txt
   
   # 前端
   cd frontend && npm install
   ```

2. **启动服务**
   ```bash
   # 终端1: 后台服务
   cd backend && python rhythm_tracker.py
   
   # 终端2: 前端开发服务器
   cd frontend && npm run dev
   ```

3. **访问应用**
   - 打开浏览器访问 http://localhost:5173

## 🧠 核心理念

时间分为 4 个层级，呈"分形节奏结构（Fractal Rhythm）"：

- **Semester** (6个月) - 外部节奏：环境刷新 / 大假期
- **Project** (2-3个月) - 中期节奏：专注与收敛
- **Week** (7天) - 能量波动 / 休整节点（周三/周六/周日为低强度日）
- **Day** (24小时) - 专注与节奏呼吸（原子周期 30 min）

## 📝 配置说明

编辑 `backend/config.json` 可以调整节奏参数：

- `semester_months`: 半年周期长度（默认 6）
- `project_months`: 项目周期（默认 2，可切换为 3）
- `low_intensity_weekdays`: 低强度日（默认 [2,5,6] 即周三/周六/周日）
- `block_minutes`: 原子专注块（默认 30 分钟）

## 🎨 设计哲学

> 🩵 "时间不是线性的，而是呼吸的。"  
> 🩵 "效率的尽头是节奏。"  
> 🩵 "Breathe 不是让你做得更多，而是让你更有韵律地活。"

## 📅 版本规划

- **v0.1** - 核心：从 status.json 可视化四层节奏环
- **v0.2** - 功能：添加设置页与实时刷新
- **v0.3** - 美学：增加动画与主题系统
- **v0.4** - 数据：加入历史日志展示与统计页
- **v1.0** - 完整版：提供 Web + 本地 Electron 版本

## 📄 许可证

MIT License

