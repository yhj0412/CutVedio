#!/bin/bash
# 自动化安装和启动脚本 (仅 Mac/Linux 用户使用)

echo "======================================"
echo "视频剪辑工具 - 自动安装脚本"
echo "======================================"
echo ""

# 检查 Node.js
echo "✓ 检查 Node.js..."
if ! command -v node &> /dev/null; then
    echo "✗ 未找到 Node.js，请先安装 Node.js v14+"
    echo "  下载地址: https://nodejs.org/"
    exit 1
fi
echo "✓ Node.js 已安装: $(node --version)"
echo ""

# 检查 FFmpeg
echo "✓ 检查 FFmpeg..."
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠ 未找到 FFmpeg，将使用 npm 的 ffmpeg-static"
    echo "  Mac 用户可运行: brew install ffmpeg"
    echo "  Linux 用户可运行: sudo apt-get install ffmpeg"
fi
echo ""

# 安装依赖
echo "正在安装项目依赖..."
npm install
if [ $? -eq 0 ]; then
    echo "✓ 依赖安装成功"
else
    echo "✗ 依赖安装失败"
    exit 1
fi
echo ""

# 启动服务器
echo "======================================"
echo "✓ 准备就绪！启动服务器..."
echo "======================================"
echo ""
echo "服务器运行地址: http://localhost:3000"
echo "按 Ctrl+C 停止服务器"
echo ""

npm start
