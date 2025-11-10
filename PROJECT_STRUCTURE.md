# 📁 项目结构说明

## 目录结构

```
breathe/
├── backend/                    # Python 后台服务
│   ├── rhythm_tracker.py      # 核心节奏计算引擎
│   ├── data_server.py          # 开发环境数据文件服务器
│   ├── config.json             # 配置文件
│   └── requirements.txt        # Python 依赖
│
├── frontend/                   # React 前端应用
│   ├── src/
│   │   ├── components/        # React 组件
│   │   │   ├── Layout.tsx     # 布局组件（Header/Footer）
│   │   │   └── RhythmRings.tsx # 四层节奏环形可视化
│   │   ├── pages/              # 页面组件
│   │   │   ├── Dashboard.tsx   # 主仪表板页面
│   │   │   └── Settings.tsx    # 设置页面
│   │   ├── types/              # TypeScript 类型定义
│   │   │   └── index.ts
│   │   ├── utils/              # 工具函数
│   │   │   └── api.ts          # API 调用函数
│   │   ├── App.tsx             # 应用入口组件
│   │   ├── main.tsx            # React 入口文件
│   │   └── index.css           # 全局样式
│   ├── public/                 # 静态资源
│   ├── index.html              # HTML 模板
│   ├── package.json            # 前端依赖配置
│   ├── vite.config.ts          # Vite 构建配置
│   ├── tailwind.config.js      # Tailwind CSS 配置
│   └── tsconfig.json           # TypeScript 配置
│
├── data/                       # 数据输出目录（运行时生成）
│   ├── status.json             # 当前节奏状态
│   └── events.log.jsonl        # 事件日志
│
├── prd-v001.md                 # 产品需求文档
├── README.md                   # 项目说明
├── QUICKSTART.md               # 快速开始指南
├── PROJECT_STRUCTURE.md         # 本文件
├── start.bat                   # Windows 启动脚本
└── start.sh                    # Linux/Mac 启动脚本
```

## 核心文件说明

### 后台服务

- **rhythm_tracker.py**: 
  - 计算四层时间节奏（Semester/Project/Week/Day）
  - 检测周期边界事件
  - 输出 status.json 和 events.log.jsonl
  - 持续运行，每30秒更新一次

- **data_server.py**:
  - 简单的 HTTP 服务器
  - 在开发环境中提供 data/ 目录下的文件
  - 解决 CORS 问题

- **config.json**:
  - 节奏参数配置
  - 时区设置
  - 锚点日期

### 前端应用

- **Dashboard.tsx**: 
  - 主页面，展示四层节奏环形可视化
  - 显示当前状态描述
  - 低强度日提示
  - 最近事件列表
  - 自动刷新（每30秒）

- **Settings.tsx**:
  - 配置界面
  - 修改节奏参数
  - 时区、周期长度、低强度日等设置

- **RhythmRings.tsx**:
  - 核心可视化组件
  - 四层同心圆环
  - 动画效果（Framer Motion）
  - 呼吸动画

## 数据流

```
rhythm_tracker.py (后台)
    ↓
计算节奏状态
    ↓
写入 data/status.json
    ↓
data_server.py (数据服务器)
    ↓
提供 HTTP 访问
    ↓
前端 fetchStatus() (api.ts)
    ↓
Dashboard 组件显示
```

## 技术栈

### 后台
- Python 3.8+
- dateutil (日期解析)
- pytz (时区处理)

### 前端
- React 18
- TypeScript
- Vite (构建工具)
- TailwindCSS (样式)
- Framer Motion (动画)
- React Router (路由)
- Lucide React (图标)

## 开发工作流

1. **启动后台服务**: `python rhythm_tracker.py`
2. **启动数据服务器**: `python data_server.py` (开发环境)
3. **启动前端**: `npm run dev`
4. **访问应用**: http://localhost:5173

或使用一键启动脚本：
- Windows: `start.bat`
- Linux/Mac: `./start.sh`

## 生产部署

1. 构建前端: `cd frontend && npm run build`
2. 配置数据文件服务（Nginx/Apache 等）
3. 设置环境变量 `VITE_DATA_URL` 指向数据文件服务
4. 部署构建产物到 Web 服务器

