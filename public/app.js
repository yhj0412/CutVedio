// 全局变量
let uploadedVideo = null;
let videoDuration = 0;

// DOM 元素
const uploadArea = document.getElementById('uploadArea');
const videoInput = document.getElementById('videoInput');
const uploadStatus = document.getElementById('uploadStatus');
const videoInfo = document.getElementById('videoInfo');
const videoName = document.getElementById('videoName');
const videoDurationDisplay = document.getElementById('videoDuration');
const startTimeMinInput = document.getElementById('startTimeMin');
const startTimeSecInput = document.getElementById('startTimeSec');
const durationMinInput = document.getElementById('durationMin');
const durationSecInput = document.getElementById('durationSec');
const startTimeDisplay = document.getElementById('startTimeDisplay');
const endTimeDisplay = document.getElementById('endTimeDisplay');
const enableWatermark = document.getElementById('enableWatermark');
const watermarkOptions = document.getElementById('watermarkOptions');
const watermarkText = document.getElementById('watermarkText');
const watermarkDemo = document.getElementById('watermarkDemo');
const processBtn = document.getElementById('processBtn');
const processingStatus = document.getElementById('processingStatus');
const downloadSection = document.getElementById('downloadSection');
const downloadBtn = document.getElementById('downloadBtn');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');
const step4 = document.getElementById('step4');

// 初始化事件监听
function initializeEventListeners() {
    // 上传区域点击
    uploadArea.addEventListener('click', () => videoInput.click());

    // 文件选择
    videoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            uploadVideo(file);
        }
    });

    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('video/')) {
            uploadVideo(file);
        }
    });

    // 时间输入变化
    startTimeMinInput.addEventListener('change', updateTimeDisplay);
    startTimeSecInput.addEventListener('change', updateTimeDisplay);
    durationMinInput.addEventListener('change', updateTimeDisplay);
    durationSecInput.addEventListener('change', updateTimeDisplay);
    startTimeMinInput.addEventListener('input', updateTimeDisplay);
    startTimeSecInput.addEventListener('input', updateTimeDisplay);
    durationMinInput.addEventListener('input', updateTimeDisplay);
    durationSecInput.addEventListener('input', updateTimeDisplay);

    // 水印选项
    enableWatermark.addEventListener('change', (e) => {
        watermarkOptions.style.display = e.target.checked ? 'block' : 'none';
        if (!e.target.checked) {
            watermarkDemo.textContent = '';
        }
    });

    watermarkText.addEventListener('input', (e) => {
        watermarkDemo.textContent = e.target.value || '四块五的汉子';
    });

    // 处理按钮
    processBtn.addEventListener('click', processVideo);
}

/**
 * 上传视频
 */
async function uploadVideo(file) {
    // 检查文件大小（最大 1GB）
    if (file.size > 1000 * 1024 * 1024) {
        showStatus('uploadStatus', '文件过大，最大支持 1GB', 'error');
        return;
    }

    showStatus('uploadStatus', '正在上传视频...', 'loading');

    const formData = new FormData();
    formData.append('video', file);

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            uploadedVideo = data.filename;
            videoDuration = data.duration;

            // 更新 UI
            videoName.textContent = data.originalName;
            videoDurationDisplay.textContent = Math.round(videoDuration * 100) / 100;
            videoInfo.style.display = 'block';

            // 设置默认时间
            const defaultDuration = Math.min(10, videoDuration);
            durationMinInput.value = Math.floor(defaultDuration / 60);
            durationSecInput.value = Math.round(defaultDuration % 60);

            showStatus('uploadStatus', '✅ 视频上传成功！', 'success');

            // 显示后续步骤
            setTimeout(() => {
                step2.style.display = 'block';
                step3.style.display = 'block';
                step4.style.display = 'block';
                updateTimeDisplay();
            }, 500);
        } else {
            showStatus('uploadStatus', '上传失败: ' + (data.error || '未知错误'), 'error');
        }
    } catch (error) {
        showStatus('uploadStatus', '上传错误: ' + error.message, 'error');
    }
}

/**
 * 将分:秒转换为秒数
 */
function timeToSeconds(minutes, seconds) {
    const min = parseInt(minutes) || 0;
    const sec = parseInt(seconds) || 0;
    return min * 60 + sec;
}

/**
 * 将秒数转换为 分:秒 格式字符串
 */
function secondsToTimeString(totalSeconds) {
    const min = Math.floor(totalSeconds / 60);
    const sec = Math.round((totalSeconds % 60) * 10) / 10;
    return `${min}:${String(Math.floor(sec)).padStart(2, '0')}`;
}

/**
 * 更新时间显示
 */
function updateTimeDisplay() {
    // 处理开始时间的秒数越界
    let startSec = parseInt(startTimeSecInput.value) || 0;
    if (startSec >= 60) {
        const extraMin = Math.floor(startSec / 60);
        startTimeMinInput.value = (parseInt(startTimeMinInput.value) || 0) + extraMin;
        startTimeSecInput.value = startSec % 60;
        startSec = startSec % 60;
    }

    // 处理截取时长的秒数越界
    let durSec = parseInt(durationSecInput.value) || 0;
    if (durSec >= 60) {
        const extraMin = Math.floor(durSec / 60);
        durationMinInput.value = (parseInt(durationMinInput.value) || 0) + extraMin;
        durationSecInput.value = durSec % 60;
        durSec = durSec % 60;
    }

    const startTime = timeToSeconds(startTimeMinInput.value, startTimeSecInput.value);
    const duration = timeToSeconds(durationMinInput.value, durationSecInput.value);
    const endTime = startTime + duration;

    // 验证时间范围
    if (startTime < 0) {
        startTimeMinInput.value = 0;
        startTimeSecInput.value = 0;
    }
    if (endTime > videoDuration) {
        const maxDuration = videoDuration - startTime;
        durationMinInput.value = Math.floor(maxDuration / 60);
        durationSecInput.value = Math.round(maxDuration % 60);
    }

    startTimeDisplay.textContent = secondsToTimeString(startTime);
    endTimeDisplay.textContent = secondsToTimeString(endTime);

    // 当有有效的时间范围时，启用处理按钮
    if (uploadedVideo && duration > 0) {
        processBtn.disabled = false;
    }
}

/**
 * 处理视频
 */
async function processVideo() {
    if (!uploadedVideo) {
        showStatus('processingStatus', '请先上传视频', 'error');
        return;
    }

    const startTime = timeToSeconds(startTimeMinInput.value, startTimeSecInput.value);
    const duration = timeToSeconds(durationMinInput.value, durationSecInput.value);

    if (duration <= 0) {
        showStatus('processingStatus', '请输入有效的截取时长', 'error');
        return;
    }

    processBtn.disabled = true;
    downloadSection.style.display = 'none';
    showStatus('processingStatus', '正在处理视频... 这可能需要一些时间', 'loading');

    try {
        const response = await fetch('/api/process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                filename: uploadedVideo,
                startTime: startTime,
                duration: duration,
                includeWatermark: enableWatermark.checked,
                watermarkText: watermarkText.value || '四块五的汉子'
            })
        });

        const data = await response.json();

        if (response.ok) {
            showStatus('processingStatus', '✅ 视频处理完成！', 'success');

            // 显示下载链接
            downloadBtn.href = data.downloadUrl;
            downloadBtn.download = data.outputFilename;
            downloadSection.style.display = 'block';

            processBtn.disabled = false;
        } else {
            showStatus('processingStatus', '处理失败: ' + (data.error || '未知错误'), 'error');
            processBtn.disabled = false;
        }
    } catch (error) {
        showStatus('processingStatus', '处理错误: ' + error.message, 'error');
        processBtn.disabled = false;
    }
}

/**
 * 显示状态消息
 */
function showStatus(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = 'status-message show ' + type;
    
    if (type === 'error') {
        setTimeout(() => {
            element.classList.remove('show');
        }, 5000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initializeEventListeners);
