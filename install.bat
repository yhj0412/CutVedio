@echo off
REM Windows 批处理脚本 - 自动安装和启动

echo ======================================
echo 视频剪辑工具 - 自动安装脚本 (Windows)
echo ======================================
echo.

REM 检查 Node.js
echo [*] 检查 Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] 未找到 Node.js，请先安装 Node.js v14+
    echo     下载地址: https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [+] Node.js 已安装: %NODE_VERSION%
echo.

REM 检查 npm
echo [*] 检查 npm...
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] 未找到 npm
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [+] npm 已安装: v%NPM_VERSION%
echo.

REM 安装依赖
echo [*] 正在安装项目依赖...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [!] 依赖安装失败
    pause
    exit /b 1
)
echo [+] 依赖安装成功
echo.

REM 启动服务器
echo ======================================
echo [+] 准备就绪！启动服务器...
echo ======================================
echo.
echo 服务器运行地址: http://localhost:3000
echo 按 Ctrl+C 停止服务器
echo.
pause

call npm start
