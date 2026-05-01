# 中文水印配置指南

## 问题说明

在 Windows 上使用 FFmpeg 的 `drawtext` 滤镜添加中文水印时，可能遇到以下问题：

1. ❌ 显示乱码
2. ❌ 不显示任何文字
3. ❌ 处理失败

这是因为 FFmpeg 需要指定正确的中文字体文件。

## 解决方案

### 方案 1：自动检测系统字体（推荐）

修改 `server.js` 中的 `addWatermark` 函数，使用以下代码：

```javascript
function addWatermark(inputPath, outputPath, watermarkText) {
  return new Promise((resolve, reject) => {
    // 获取系统字体路径
    let fontPath = '';
    if (process.platform === 'win32') {
      // Windows：使用系统字体
      fontPath = 'C:\\\\Windows\\\\Fonts\\\\simhei.ttf'; // 黑体
      // 或使用其他中文字体：
      // fontPath = 'C:\\\\Windows\\\\Fonts\\\\msyh.ttf';     // 微软雅黑
      // fontPath = 'C:\\\\Windows\\\\Fonts\\\\simsun.ttc';    // 宋体
    } else if (process.platform === 'darwin') {
      // macOS
      fontPath = '/Library/Fonts/Arial Unicode.ttf';
    } else {
      // Linux
      fontPath = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc';
    }

    // 构建 drawtext 命令
    const drawTextFilter = `drawtext=textfile='${fontPath}':text='${watermarkText}':fontsize=30:fontcolor=white:x=w-text_w-10:y=h-text_h-10:shadowcolor=black:shadowx=2:shadowy=2`;

    ffmpeg(inputPath)
      .outputOptions([`-vf ${drawTextFilter}`])
      .output(outputPath)
      .on('end', () => {
        resolve();
      })
      .on('error', (err) => {
        reject(err);
      })
      .run();
  });
}
```

### 方案 2：使用指定字体文件

将中文字体文件（如 `simhei.ttf`）放到项目根目录下：

```javascript
const fontPath = path.join(__dirname, 'fonts', 'simhei.ttf');

const drawTextFilter = `drawtext=fontfile='${fontPath}':text='${watermarkText}':fontsize=30:fontcolor=white:x=w-text_w-10:y=h-text_h-10:shadowcolor=black:shadowx=2:shadowy=2`;
```

创建 `fonts` 文件夹并放入字体文件。

### 方案 3：转义特殊字符

如果水印文字包含特殊字符，需要转义：

```javascript
function escapeWatermarkText(text) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"');
}

const escapedText = escapeWatermarkText(watermarkText);
```

## 常用中文字体文件名

| 字体名称 | 文件名 | 路径 |
|---------|-------|------|
| 黑体 | simhei.ttf | C:\Windows\Fonts\ |
| 微软雅黑 | msyh.ttf | C:\Windows\Fonts\ |
| 宋体 | simsun.ttc | C:\Windows\Fonts\ |
| 楷体 | simkai.ttf | C:\Windows\Fonts\ |
| 仿宋 | simfang.ttf | C:\Windows\Fonts\ |

## 测试水印

在 `server.js` 中添加测试端点：

```javascript
app.get('/api/test-watermark', async (req, res) => {
  try {
    // 创建一个测试视频（可选）
    const testPath = 'test-watermark.mp4';
    
    // 如果你有测试视频，运行以下代码
    await addWatermark('uploads/test.mp4', testPath, '四块五的汉子');
    
    res.json({ success: true, message: '水印测试成功' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});
```

## FFmpeg drawtext 滤镜参数

| 参数 | 说明 | 示例 |
|------|------|------|
| fontfile | 字体文件路径 | fontfile='/path/to/font.ttf' |
| text | 水印文字 | text='四块五的汉子' |
| fontsize | 字体大小（像素） | fontsize=30 |
| fontcolor | 字体颜色 | fontcolor=white |
| x | 水平位置 | x=w-text_w-10 |
| y | 竖直位置 | y=h-text_h-10 |
| shadowcolor | 阴影颜色 | shadowcolor=black |
| shadowx | 水平阴影偏移 | shadowx=2 |
| shadowy | 竖直阴影偏移 | shadowy=2 |
| alpha | 透明度 (0-1) | alpha=0.8 |

## 位置计算说明

- `x=w-text_w-10`：距视频右边 10 像素
- `y=h-text_h-10`：距视频下边 10 像素
- `x=10`：距左边 10 像素
- `y=10`：距上边 10 像素
- `x=(w-text_w)/2`：水平居中
- `y=(h-text_h)/2`：竖直居中

## 调试建议

1. **检查字体文件**：
   ```bash
   # 验证字体文件是否存在
   dir "C:\Windows\Fonts\simhei.ttf"
   ```

2. **查看 FFmpeg 输出**：
   在 `server.js` 中添加调试输出：
   ```javascript
   .on('stderr', (stderrLine) => {
     console.log('FFmpeg stderr: ' + stderrLine);
   })
   ```

3. **使用命令行测试**：
   ```bash
   ffmpeg -i input.mp4 -vf "drawtext=fontfile='C:\\Windows\\Fonts\\simhei.ttf':text='测试':fontsize=30:x=10:y=10" output.mp4
   ```

4. **分别测试截取和水印**：
   先确保截取功能正常，再添加水印。

## 其他方案

如果仍有问题，可以考虑：

1. **使用图片水印代替文字**：
   ```javascript
   -vf "overlay=W-w-10:H-h-10" // W、H 为视频宽高
   ```

2. **使用字幕文件**：
   生成 SRT 字幕文件，用 FFmpeg 合成

3. **使用第三方库**：
   - `node-canvas`：用 Canvas 绘制水印
   - `jimp`：处理图片水印

---

如遇到问题，请检查：
1. ✓ 字体文件路径是否正确
2. ✓ 字体文件是否存在
3. ✓ 路径中的反斜杠是否转义
4. ✓ FFmpeg 版本是否支持 drawtext
5. ✓ 水印文本是否包含特殊字符需要转义
