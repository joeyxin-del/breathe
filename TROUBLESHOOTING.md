# 🔧 故障排除指南

## Node.js 版本错误

### 错误信息
```
SyntaxError: Invalid regular expression flags
```

### 原因
Node.js 版本太低。Vite 5 需要 **Node.js 18.0.0 或更高版本**。

### 解决方案

#### 方案 1：升级 Node.js（推荐）

1. **检查当前版本：**
   ```bash
   node --version
   ```

2. **下载并安装 Node.js 18+：**
   - 访问 https://nodejs.org/
   - 下载 LTS 版本（推荐 20.x）
   - 运行安装程序
   - **重启命令行窗口**

3. **验证安装：**
   ```bash
   node --version
   npm --version
   ```

4. **重新安装依赖：**
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

5. **重新运行：**
   ```bash
   npm run dev
   ```

#### 方案 2：降级 Vite（临时方案，不推荐）

如果暂时无法升级 Node.js，可以降级到 Vite 4：

```bash
cd frontend
npm install vite@^4.5.0 @vitejs/plugin-react@^4.2.0 --save-dev
npm install
npm run dev
```

**注意：** Vite 4 需要 Node.js 14.18+，但仍建议升级到 Node.js 18+。

## Python 相关问题

### Python 命令找不到

**Windows:**
- 确保 Python 已添加到系统 PATH
- 或使用 `py` 命令：`py rhythm_tracker.py`

**Linux/Mac:**
- 使用 `python3` 代替 `python`

### 依赖安装失败

```bash
# 使用 pip3
pip3 install -r requirements.txt

# 或使用虚拟环境
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate
pip install -r requirements.txt
```

## 端口占用问题

### 端口 5173 被占用（前端）

修改 `frontend/vite.config.ts`：
```typescript
server: {
  port: 5174,  // 改为其他端口
  // ...
}
```

### 端口 8000 被占用（数据服务器）

修改 `backend/data_server.py`：
```python
PORT = 8001  # 改为其他端口
```

同时修改 `frontend/src/utils/api.ts`：
```typescript
const DATA_BASE_URL = import.meta.env.VITE_DATA_URL || 
  (import.meta.env.DEV ? 'http://localhost:8001' : '/data')
```

## 前端无法读取数据

### 检查清单

1. ✅ 后台服务正在运行（`rhythm_tracker.py`）
2. ✅ 数据服务器正在运行（`data_server.py`）
3. ✅ `data/status.json` 文件已生成
4. ✅ 浏览器控制台没有 CORS 错误

### 手动测试数据服务器

在浏览器中访问：
- http://localhost:8000/status.json

应该能看到 JSON 数据。如果看不到，检查数据服务器是否正常运行。

## 依赖安装问题

### npm 安装缓慢或失败

使用国内镜像：
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### Python 包安装失败

使用国内镜像：
```bash
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
```

## UI 显示问题

### 中心按钮（Breathe）偏向右下角

#### 问题描述
在 `RhythmRings` 组件中，中心的 "Breathe" 按钮没有正确居中，而是偏向了同心圆的右下角。

#### 原因
`motion.div` 同时使用了 Tailwind CSS 的 `transform` 类（`transform -translate-x-1/2 -translate-y-1/2`）和 framer-motion 的 `animate` 属性（包含 `scale` 动画），两者会产生 transform 冲突，导致定位不准确。

#### 解决方案

修改 `frontend/src/components/RhythmRings.tsx` 中的中心按钮定位方式：

**修改前：**
```tsx
<motion.div
  className="absolute transform -translate-x-1/2 -translate-y-1/2"
  style={{
    left: center,
    top: center,
    width: centerSize,
    height: centerSize,
  }}
  animate={{ scale: [1, 1.02, 1] }}
  ...
>
```

**修改后：**
```tsx
<motion.div
  className="absolute"
  style={{
    left: center - centerSize / 2,
    top: center - centerSize / 2,
    width: centerSize,
    height: centerSize,
  }}
  animate={{ scale: [1, 1.02, 1] }}
  ...
>
```

**关键改动：**
1. 移除 Tailwind 的 `transform -translate-x-1/2 -translate-y-1/2` 类
2. 在 `style` 中直接计算位置：`left: center - centerSize / 2` 和 `top: center - centerSize / 2`
3. 这样避免了 CSS transform 和 framer-motion animate 的冲突

**注意：** 确保 `center` 变量与 SVG 圆环的中心坐标一致（`rings[0].size / 2 + 20`）。

## 其他问题

### Windows 脚本无法运行

确保文件编码为 UTF-8，或使用 PowerShell：
```powershell
.\start.bat
```

### 权限问题（Linux/Mac）

给脚本添加执行权限：
```bash
chmod +x start.sh
chmod +x install.sh
```

