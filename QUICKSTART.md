# 🚀 快速开始指南

## 前置要求

- Python 3.8+ 
- Node.js 18+ 和 npm
- 现代浏览器（Chrome、Firefox、Edge 等）

## 安装步骤

### 1. 安装后台依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 安装前端依赖

```bash
cd frontend
npm install
```

## 运行项目

### 方式一：使用启动脚本（推荐）

**Windows:**
```bash
start.bat
```

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

### 方式二：手动启动

**终端 1 - 启动后台服务（节奏追踪器）:**
```bash
cd backend
python rhythm_tracker.py
```

**终端 2 - 启动数据文件服务器:**
```bash
cd backend
python data_server.py
```

**终端 3 - 启动前端:**
```bash
cd frontend
npm run dev
```

## 访问应用

前端应用会自动在浏览器中打开，或手动访问：
- http://localhost:5173

## 首次运行

1. 后台服务会自动创建 `data/` 目录
2. 生成 `data/status.json` 和 `data/events.log.jsonl`
3. 前端会自动读取这些文件并显示节奏状态

## 配置说明

编辑 `backend/config.json` 可以调整：
- 锚点日期（节奏计算的起始日期）
- 周期长度（半年、项目周期）
- 低强度日设置
- 时区设置

修改配置后，重启后台服务即可生效。

## 常见问题

### 前端无法读取数据文件

确保：
1. 后台服务正在运行
2. `data/status.json` 文件已生成
3. 检查浏览器控制台是否有错误

### Python 依赖安装失败

尝试使用：
```bash
pip3 install -r requirements.txt
```

或使用虚拟环境：
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 端口被占用

修改 `frontend/vite.config.ts` 中的端口号，或停止占用 5173 端口的其他应用。

### Node.js 版本错误（SyntaxError: Invalid regular expression flags）

这个错误通常是因为 Node.js 版本太低。Vite 5 需要 **Node.js 18+**。

**解决方案：**

1. **检查当前 Node.js 版本：**
   ```bash
   node --version
   ```

2. **如果版本低于 18，请升级 Node.js：**
   - 访问 https://nodejs.org/
   - 下载并安装最新的 LTS 版本（推荐 18.x 或 20.x）
   - 重启命令行窗口

3. **如果无法升级 Node.js，可以降级 Vite（不推荐）：**
   ```bash
   cd frontend
   npm install vite@^4.5.0 --save-dev
   ```
   然后重新运行 `npm run dev`

