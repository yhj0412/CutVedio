const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 配置 ffmpeg 和 ffprobe 路径（Windows 需要）
// 确保已安装 ffmpeg-static 和 ffprobe-static
const ffmpegPath = require('ffmpeg-static');
const ffprobePath = require('ffprobe-static').path;

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}
if (ffprobePath) {
  ffmpeg.setFfprobePath(ffprobePath);
}

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API 响应的 JSON 编码中间件
app.use((req, res, next) => {
  const originalJson = res.json;
  res.json = function(data) {
    res.header('Content-Type', 'application/json; charset=utf-8');
    return originalJson.call(this, data);
  };
  next();
});

// 配置上传存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1000 * 1024 * 1024 // 1GB
  },
  fileFilter: (req, file, cb) => {
    // 修复中文文件名乱码问题
    file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');

    const allowedMimes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

// 确保输出目录存在
if (!fs.existsSync('outputs')) {
  fs.mkdirSync('outputs');
}
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

/**
 * 获取系统中文字体路径
 */
function getChineseFontPath() {
  const fontPaths = {
    win32: [
      'C:\\Windows\\Fonts\\simhei.ttf',      // 黑体
      'C:\\Windows\\Fonts\\msyh.ttf',        // 微软雅黑
      'C:\\Windows\\Fonts\\simsun.ttc',      // 宋体
      'C:\\Windows\\Fonts\\simkai.ttf'       // 楷体
    ],
    darwin: [
      '/Library/Fonts/Arial Unicode.ttf',
      '/System/Library/Fonts/Hiragino Sans GB.ttc'
    ],
    linux: [
      '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
      '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    ]
  };

  const paths = fontPaths[process.platform] || fontPaths.linux;
  
  for (const fontPath of paths) {
    if (fs.existsSync(fontPath)) {
      console.log(`使用字体: ${fontPath}`);
      return fontPath;
    }
  }

  console.warn('未找到中文字体，使用默认字体');
  return null;
}

/**
 * 转义水印文本中的特殊字符（用于 FFmpeg drawtext）
 */
function escapeWatermarkText(text) {
  // FFmpeg drawtext 需要转义的字符
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/:/g, '\\:')
    .replace(/=/g, '\\=');
}

/**
 * 添加水印到视频
 * @param {string} inputPath - 输入视频路径
 * @param {string} outputPath - 输出视频路径
 * @param {string} watermarkText - 水印文字
 * @returns {Promise}
 */
function addWatermark(inputPath, outputPath, watermarkText) {
  return new Promise((resolve, reject) => {
    const fontPath = getChineseFontPath();

    // 转换为绝对路径
    const absoluteInputPath = path.resolve(inputPath);
    const absoluteOutputPath = path.resolve(outputPath);

    console.log(`添加水印 - 输入: ${absoluteInputPath}`);
    console.log(`添加水印 - 输出: ${absoluteOutputPath}`);
    console.log(`添加水印 - 文字: "${watermarkText}"`);

    // 创建临时文本文件存储水印文字
    const tempTextFile = path.join('outputs', `temp-watermark-${Date.now()}-${Math.round(Math.random() * 1E9)}.txt`);
    const bomBuffer = Buffer.from([0xEF, 0xBB, 0xBF]);
    const textBuffer = Buffer.from(watermarkText, 'utf8');
    fs.writeFileSync(tempTextFile, Buffer.concat([bomBuffer, textBuffer]));

    // 获取绝对路径，避免相对路径问题
    const absoluteTempTextFile = path.resolve(tempTextFile);

    // 构建 drawtext 滤镜 - Windows 路径需要特殊处理
    // 使用转义路径：将路径中的冒号转义为 \:，反斜杠转为 /
    let escapedTextPath = absoluteTempTextFile.replace(/\\/g, '/');
    // 转义 Windows 盘符后的冒号，如 C: 变成 C\:
    escapedTextPath = escapedTextPath.replace(/^([A-Z]):/, '$1\\:');

    // 使用白底黑字，带背景框（半透明）并向上移动 10px
    let drawTextFilter = `drawtext=textfile='${escapedTextPath}':fontsize=30:fontcolor=black:box=1:boxcolor=white@0.85:boxborderw=8:x=w-text_w-10:y=h-text_h-20:shadowcolor=black:shadowx=1:shadowy=1`;

    // 如果找到字体文件，添加到滤镜
    if (fontPath) {
      const absoluteFontPath = path.resolve(fontPath);
      let escapedFont = absoluteFontPath.replace(/\\/g, '/');
      escapedFont = escapedFont.replace(/^([A-Z]):/, '$1\\:');
      // 使用指定字体，同时采用白底黑字和向上偏移
      drawTextFilter = `drawtext=fontfile='${escapedFont}':textfile='${escapedTextPath}':fontsize=30:fontcolor=black:box=1:boxcolor=white@0.85:boxborderw=8:x=w-text_w-10:y=h-text_h-20:shadowcolor=black:shadowx=1:shadowy=1`;
      console.log(`✓ 使用字体: ${fontPath}`);
    } else {
      console.warn('⚠ 未找到中文字体，水印可能显示为乱码');
    }

    console.log(`水印文字: "${watermarkText}"`);

    ffmpeg(absoluteInputPath)
      .outputOptions([`-vf ${drawTextFilter}`])
      .output(absoluteOutputPath)
      .on('end', () => {
        console.log('✓ 水印处理完成');
        // 删除临时文本文件
        try {
          fs.unlinkSync(tempTextFile);
        } catch (e) {
          console.warn('删除临时文件失败:', e.message);
        }
        resolve();
      })
      .on('error', (err) => {
        console.error('✗ 水印处理错误:', err.message);
        // 删除临时文本文件
        try {
          fs.unlinkSync(tempTextFile);
        } catch (e) {
          // 忽略删除失败
        }
        reject(err);
      })
      .run();
  });
}

/**
 * 截取视频
 * @param {string} inputPath - 输入视频路径
 * @param {string} outputPath - 输出视频路径
 * @param {number} startTime - 开始时间（秒）
 * @param {number} duration - 持续时间（秒）
 * @returns {Promise}
 */
function trimVideo(inputPath, outputPath, startTime, duration) {
  return new Promise((resolve, reject) => {
    // 转换为绝对路径，并将反斜杠转为正斜杠
    const absoluteInputPath = path.resolve(inputPath);
    const absoluteOutputPath = path.resolve(outputPath);
    
    console.log(`截取视频 - 输入: ${absoluteInputPath}`);
    console.log(`截取视频 - 输出: ${absoluteOutputPath}`);
    console.log(`截取范围: ${startTime}s 到 ${startTime + duration}s`);
    
    ffmpeg(absoluteInputPath)
      .seekInput(startTime)
      .duration(duration)
      .output(absoluteOutputPath)
      .on('end', () => {
        console.log('✓ 视频截取完成');
        resolve();
      })
      .on('error', (err) => {
        console.error('✗ 视频截取错误:', err.message);
        reject(err);
      })
      .run();
  });
}

/**
 * 获取视频信息（时长）
 */
function getVideoInfo(videoPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        reject(err);
      } else {
        resolve({
          duration: metadata.format.duration,
          filename: path.basename(videoPath)
        });
      }
    });
  });
}

// 上传视频端点
app.post('/api/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const videoPath = req.file.path;
    const videoInfo = await getVideoInfo(videoPath);

    res.json({
      success: true,
      filename: req.file.filename,
      originalName: req.file.originalname,
      duration: videoInfo.duration,
      path: videoPath
    });
  } catch (error) {
    // 删除上传的文件
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

// 处理视频（截取 + 添加水印）端点
app.post('/api/process', async (req, res) => {
  try {
    const { filename, startTime, duration, includeWatermark, watermarkText } = req.body;

    if (!filename) {
      return res.status(400).json({ error: 'Filename is required' });
    }

    const inputPath = path.join('uploads', filename);
    if (!fs.existsSync(inputPath)) {
      return res.status(400).json({ error: 'Video file not found' });
    }

    // 输出文件名
    const outputFilename = `edited-${Date.now()}-${Math.round(Math.random() * 1E9)}.mp4`;
    const outputPath = path.join('outputs', outputFilename);

    console.log(`\n========== 开始处理视频 ==========`);
    console.log(`原始文件: ${filename}`);
    console.log(`截取时长: ${startTime}s - ${startTime + duration}s`);
    console.log(`水印: ${includeWatermark ? watermarkText : '无'}`);
    console.log(`==============================\n`);

    // 先截取视频
    await trimVideo(inputPath, outputPath, startTime, duration);

    // 如果需要添加水印
    let finalPath = outputPath;
    if (includeWatermark && watermarkText) {
      const watermarkPath = path.join('outputs', `watermarked-${Date.now()}-${Math.round(Math.random() * 1E9)}.mp4`);
      await addWatermark(outputPath, watermarkPath, watermarkText);
      // 删除未添加水印的版本
      try {
        fs.unlinkSync(outputPath);
      } catch (e) {
        console.warn('删除临时截取文件失败:', e.message);
      }
      finalPath = watermarkPath;
    }

    console.log(`✓ 视频处理完成: ${path.basename(finalPath)}\n`);

    res.json({
      success: true,
      outputFilename: path.basename(finalPath),
      downloadUrl: `/api/download/${path.basename(finalPath)}`
    });
  } catch (error) {
    console.error(`✗ 视频处理失败: ${error.message}\n`);
    res.status(500).json({ error: error.message });
  }
});

// 下载处理后的视频
app.get('/api/download/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filepath = path.join('outputs', filename);

    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.download(filepath, (err) => {
      if (!err) {
        // 下载完成后删除文件
        setTimeout(() => {
          fs.unlinkSync(filepath);
        }, 1000);
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取视频信息
app.get('/api/video-info/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const filepath = path.join('uploads', filename);

    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    const info = await getVideoInfo(filepath);
    res.json(info);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log('Uploads directory: ' + path.resolve('uploads'));
  console.log('Outputs directory: ' + path.resolve('outputs'));
});
