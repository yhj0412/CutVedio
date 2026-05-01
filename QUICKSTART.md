# 🚀 快速启动指南

## 环境准备（仅需一次）

### 第 1 步：安装 FFmpeg

FFmpeg 是视频处理的核心，是必须的依赖。

**Windows 用户:**

选择方案一或方案二：

**方案一：使用包管理器（推荐）**
- 下载：https://ffmpeg.org/download.html
- 选择 "Windows builds"，下载 Full 版本
- 解压到某个目录（如 `C:\ffmpeg`）
- 将 `bin` 目录添加到系统 PATH：
  1. 按 Win+X，选择"系统"
  2. 点击"高级系统设置"
  3. 点击"环境变量"
  4. 点击"新建"，输入：
     - 变量名：`Path`
     - 变量值：`C:\ffmpeg\bin`（根据实际路径修改）
  5. 点击"确定"保存

**方案二：自动下载（自包含 FFmpeg）**
```bash
npm install ffmpeg-static
```

**macOS 用户:**
```bash
brew install ffmpeg
```

**Linux 用户:**
```bash
sudo apt-get install ffmpeg
```

### 第 2 步：安装 Node.js

从 https://nodejs.org/ 下载并安装 Node.js（v14 或更高版本）

验证安装：
```bash
node --version
npm --version
```

## 快速启动

### 1. 安装项目依赖

打开 PowerShell 或终端，进入项目目录：

```bash
cd e:\AI_Program\CutVedio
npm install
```

等待安装完成（可能需要 1-5 分钟）

### 2. 启动服务器

```bash
npm start
```

看到以下输出表示启动成功：
```
Server is running at http://localhost:3000
```

### 3. 打开浏览器

在浏览器中打开：http://localhost:3000

现在你可以开始使用视频剪辑工具了！

## 使用流程

```
1. 上传视频 → 2. 设置截取范围 → 3. 添加水印（可选） → 4. 处理视频 → 5. 下载
```

### 详细步骤

**步骤 1：上传视频**
- 拖拽视频到上传框或点击选择
- 支持 MP4、WebM、AVI、MOV 等格式
- 最大 500MB

**步骤 2：设置截取范围**
- 输入开始时间（秒）
- 输入截取时长（秒）
- 可实时预览截取范围

**步骤 3：添加水印（可选）**
- 勾选"添加水印"复选框
- 输入水印文字
- 水印将显示在视频右下角，实时预览

**步骤 4：处理视频**
- 点击"开始处理"按钮
- 等待处理完成

**步骤 5：下载视频**
- 处理完成后点击"下载视频"
- 视频将自动下载到本地

## 常见问题排查

### ❌ 启动时出错："FFmpeg 未找到"

**解决方案：**

1. 检查 FFmpeg 是否安装：
   ```bash
   ffmpeg -version
   ```

2. 如果无输出，安装 ffmpeg-static：
   ```bash
   npm install ffmpeg-static
   ```

3. 修改 `server.js` 中的 FFmpeg 路径（可选）

### ❌ 上传视频后没有反应

**解决方案：**

1. 检查浏览器控制台（F12）是否有错误
2. 确保视频文件不超过 500MB
3. 确保视频格式被支持
4. 重新启动服务器

### ❌ 处理视频时报错

**解决方案：**

1. 尝试用较小的视频文件测试
2. 检查输出目录是否有写入权限
3. 查看服务器控制台输出的错误信息
4. 重启服务器再试

### ❌ 水印显示位置不正确

**解决方案：**

这是正常的。水印位置由字体大小、文字长度等多个因素影响。如需调整，编辑 `server.js`：

查找这一行：
```javascript
-vf drawtext=text='${watermarkText}':fontsize=30:fontcolor=white:x=w-text_w-10:y=h-text_h-10:...
```

调整参数：
- `fontsize=30` - 字体大小（像素）
- `x=w-text_w-10` - 水平位置（-10 表示距右边 10 像素）
- `y=h-text_h-10` - 竖直位置（-10 表示距下边 10 像素）

### ❌ 处理速度很慢

**说明：**

这是正常的。视频处理需要时间，取决于：
- 视频长度和分辨率
- 你的计算机性能
- 背景运行的其他程序

**10 秒 1080p 视频** 通常需要 10-30 秒处理时间。

## 停止服务器

在终端中按 **Ctrl+C** 停止服务器

## 生产环境部署

如需部署到生产环境（云服务器等）：

1. 在服务器上安装 Node.js 和 FFmpeg
2. 上传项目文件
3. 运行 `npm install`
4. 使用 PM2 保持进程运行：
   ```bash
   npm install -g pm2
   pm2 start server.js
   ```

5. 配置反向代理（Nginx 等）指向 localhost:3000

## 下一步

- 阅读 [README.md](README.md) 了解更多功能
- 查看源代码学习实现细节
- 自定义样式和功能

---

**祝你使用愉快！** 🎉
