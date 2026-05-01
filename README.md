# 视频剪辑工具 (Video Editor)

一个功能完整的在线视频剪辑工具，支持视频截取和添加水印功能。

## 功能特性

✨ **主要功能:**
- 📹 支持多种格式的视频上传（MP4、MOV、AVI、WebM 等）
- ✂️ 按指定时间点截取视频片段
- 💧 在视频右下角添加自定义文字水印
- 📥 直接下载处理后的视频

## 系统要求

在使用本工具之前，请确保系统中已安装以下软件：

1. **Node.js** (v14 或更高版本)
   - 下载: https://nodejs.org/

2. **FFmpeg** (必须)
   - Windows: 
     - 下载: https://ffmpeg.org/download.html
     - 或使用 `npm install ffmpeg-static` (自动下载)
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt-get install ffmpeg`

## 安装步骤

### 1. 克隆或下载项目

```bash
cd e:\AI_Program\CutVedio
```

### 2. 安装依赖

```bash
npm install
```

这将安装以下依赖：
- `express`: Web 服务器框架
- `multer`: 文件上传处理
- `fluent-ffmpeg`: FFmpeg 的 Node.js 封装
- `cors`: 跨域资源共享
- `ffmpeg-static`: (可选) 自包含的 FFmpeg

### 3. 运行服务器

```bash
npm start
```

或者使用开发模式：

```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动

## 使用方法

### 第 1 步：上传视频
1. 打开 http://localhost:3000
2. 点击上传区域或拖拽视频文件到上传框
3. 等待视频上传完成

### 第 2 步：设置截取范围
1. 设置 **开始时间**（秒）- 从视频的哪一秒开始截取
2. 设置 **截取时长**（秒）- 要截取的时间长度
3. 预览将显示截取范围

### 第 3 步：添加水印（可选）
1. 勾选 **"添加水印到视频"** 复选框
2. 输入水印文字（默认为"四块五的汉子"）
3. 水印将显示在视频右下角，实时预览

### 第 4 步：处理视频
1. 点击 **"开始处理"** 按钮
2. 等待处理完成（可能需要几秒到几分钟，取决于视频长度）
3. 处理完成后点击 **"下载视频"** 下载处理后的视频

## 项目结构

```
CutVedio/
├── server.js              # 后端服务器主文件
├── package.json           # 项目配置和依赖
├── README.md              # 项目文档（本文件）
├── public/                # 前端文件
│   ├── index.html        # 主页面
│   ├── style.css         # 样式表
│   └── app.js            # 前端 JavaScript 逻辑
├── uploads/              # 上传的视频存储位置
└── outputs/              # 处理后的视频存储位置
```

## API 文档

### 上传视频
**POST** `/api/upload`

**请求:**
- 方法: POST
- Content-Type: multipart/form-data
- 参数: `video` (文件)

**响应:**
```json
{
  "success": true,
  "filename": "1234567890-123456789.mp4",
  "originalName": "my-video.mp4",
  "duration": 120.5,
  "path": "uploads/1234567890-123456789.mp4"
}
```

### 处理视频
**POST** `/api/process`

**请求:**
```json
{
  "filename": "1234567890-123456789.mp4",
  "startTime": 10,
  "duration": 30,
  "includeWatermark": true,
  "watermarkText": "四块五的汉子"
}
```

**响应:**
```json
{
  "success": true,
  "outputFilename": "edited-1234567890-123456789.mp4",
  "downloadUrl": "/api/download/edited-1234567890-123456789.mp4"
}
```

### 获取视频信息
**GET** `/api/video-info/:filename`

**响应:**
```json
{
  "duration": 120.5,
  "filename": "1234567890-123456789.mp4"
}
```

### 下载视频
**GET** `/api/download/:filename`

返回视频文件供下载

## 常见问题

### Q: 为什么上传失败？
A: 可能的原因：
- 文件超过 500MB 限制
- 文件不是支持的视频格式
- 服务器磁盘空间不足

### Q: 处理过程很慢？
A: 这是正常的，取决于：
- 视频的时长和分辨率
- 计算机的性能
- 水印处理的复杂性

处理时间通常为：
- 10-30 秒视频：5-30 秒
- 1-5 分钟视频：30 秒 - 3 分钟

### Q: FFmpeg 无法找到？
A: 
1. 确保已安装 FFmpeg
2. 添加 FFmpeg 到系统 PATH：
   - Windows: 设置环境变量
   - macOS/Linux: 运行 `which ffmpeg` 确认路径
3. 或使用 `npm install ffmpeg-static` 自动下载

### Q: 水印位置不对？
A: 水印始终显示在右下角，距边界 10 像素。如需调整，修改 `server.js` 中的 drawtext 参数：
- `x=w-text_w-10` - 距右边 10 像素
- `y=h-text_h-10` - 距下边 10 像素

### Q: 支持的视频格式有哪些？
A: 理论上所有 FFmpeg 支持的格式都可以处理，包括：
- MP4, WebM, AVI, MOV, MKV, FLV, WMV 等

但上传前端限制为常见格式。

## 环境变量配置

可以通过环境变量自定义配置（在 `server.js` 中添加）：

```bash
# Windows PowerShell
$env:PORT = 3000
$env:UPLOAD_DIR = "uploads"
$env:OUTPUT_DIR = "outputs"

# Linux/macOS
export PORT=3000
export UPLOAD_DIR=uploads
export OUTPUT_DIR=outputs
```

## 性能优化

如果需要处理大量视频，可以考虑：

1. **增加超时时间**: 修改 FFmpeg 处理的超时设置
2. **使用不同的压缩格式**: 修改输出视频的编码参数
3. **部署到服务器**: 使用更强大的硬件
4. **使用队列系统**: 对视频处理进行排队处理

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue 或 Pull Request

---

**最后更新**: 2024 年 5 月 1 日
