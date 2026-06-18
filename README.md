# 个人日记 H5 应用

一个基于 FastAPI + React + SQLite 的移动端个人日记 H5 应用。

## 功能特性

- ✍️ 写日记：标题、内容、日期、心情标签
- 📋 日记列表按日期倒序排列
- 📄 点击卡片进入日记详情
- ✏️ 编辑日记
- 🗑️ 删除日记
- 🔍 按关键词搜索日记内容
- 💡 搜索结果高亮关键词
- 📱 移动端完美适配

## 技术栈

**后端**
- FastAPI
- SQLAlchemy + SQLite
- Pydantic

**前端**
- React 18
- React Router DOM 6
- Axios
- Vite

## 快速开始

### 方式一：一键启动（推荐）

```bash
chmod +x start.sh
./start.sh
```

### 方式二：分别启动

#### 启动后端

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001

后端地址：http://localhost:8001
API文档：http://localhost:8001/docs

#### 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端地址：http://localhost:5173

## 项目结构

```
riji/
├── backend/
│   ├── main.py          # FastAPI主入口，包含所有API
│   ├── database.py      # 数据库配置
│   ├── models.py        # SQLAlchemy模型
│   ├── schemas.py       # Pydantic数据模型
│   ├── requirements.txt # Python依赖
│   └── diary.db         # SQLite数据库（运行后自动生成）
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── DiaryList.jsx    # 日记列表页（含搜索）
│   │   │   ├── DiaryDetail.jsx  # 日记详情页
│   │   │   └── DiaryForm.jsx    # 写/编辑日记页
│   │   ├── services/
│   │   │   └── api.js           # API请求封装
│   │   ├── utils/
│   │   │   └── index.js         # 工具函数（高亮、心情选项）
│   │   ├── styles/
│   │   │   └── index.css        # 全局样式
│   │   ├── App.jsx              # 路由配置
│   │   └── main.jsx             # 入口文件
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── start.sh           # 一键启动脚本
└── .gitignore
```

## API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/diaries` | 获取日记列表（支持 keyword 查询参数搜索） |
| GET | `/api/diaries/{id}` | 获取单篇日记详情 |
| POST | `/api/diaries` | 创建新日记 |
| PUT | `/api/diaries/{id}` | 更新日记 |
| DELETE | `/api/diaries/{id}` | 删除日记 |

## 心情标签

😊 开心 | 😌 平静 | 😢 难过 | 😠 生气 | 😴 疲惫 | 🤔 思考 | 🥰 幸福 | 😰 焦虑
