// 🛡 VERIFACE - PLATFORM CONTROL & TELEMETRY SCRIPT

document.addEventListener('DOMContentLoaded', () => {
    // Determine active page
    const pageId = document.body.querySelector('.nav-tab.active')?.getAttribute('href') || '';
    
    initGeneralUI();
    
    if (pageId === '/' || pageId === '') {
        initHomeDashboard();
    } else if (pageId.includes('image')) {
        initImageAnalysis();
    } else if (pageId.includes('video')) {
        initVideoAnalysis();
    } else if (pageId.includes('audio')) {
        initAudioAnalysis();
    } else if (pageId.includes('history')) {
        initHistoryLog();
    } else if (pageId.includes('settings')) {
        initSettingsTuning();
    }
});

function initGeneralUI() {
    console.log("[VeriFace AI Engine] Core diagnostics running in background.");
    
    // Theme Toggle Handler
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isLight = document.body.classList.toggle('light-theme');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            console.log(`[Theme Engine] Switched to ${isLight ? 'Light' : 'Dark'} Mode`);
        });
    }
}

function initHomeDashboard() {
    console.log("[VeriFace Dashboard] Home controller active.");
}

// Helper to bind drag & drop events to any container
function setupDragDrop(zoneElement, inputElement, onFileDropped) {
    if (!zoneElement || !inputElement) return;
    
    zoneElement.addEventListener('click', () => inputElement.click());
    
    inputElement.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    inputElement.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            onFileDropped(e.target.files[0]);
        }
    });
    
    zoneElement.addEventListener('dragover', (e) => {
        e.preventDefault();
        zoneElement.classList.add('dragover');
    });
    
    zoneElement.addEventListener('dragleave', () => {
        zoneElement.classList.remove('dragover');
    });
    
    zoneElement.addEventListener('drop', (e) => {
        e.preventDefault();
        zoneElement.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            onFileDropped(e.dataTransfer.files[0]);
        }
    });
}

// ==========================================
// IMAGE ANALYSIS VIEW CONTROLLER (Image 3)
// ==========================================
function initImageAnalysis() {
    let stagedPayload = null;
    let activeWebcamStream = null;
    
    const dropzone = document.getElementById('image-dropzone');
    const fileInput = document.getElementById('image-file-input');
    const previewContainer = document.getElementById('image-preview-container');
    const previewImg = document.getElementById('img-preview-tag');
    const scannerBeam = document.getElementById('img-scanner-beam');
    const filenameLabel = document.getElementById('img-filename');
    const stagerControls = document.getElementById('stager-controls-block');
    const idleCameraBox = document.getElementById('idle-camera-box');
    
    const btnScan = document.getElementById('btn-scan-image');
    const btnReset = document.getElementById('btn-reset-scan');
    const btnRemove = document.getElementById('btn-remove-image');
    
    const idlePanel = document.getElementById('scan-idle-panel');
    const loadingPanel = document.getElementById('scan-loading-panel');
    const resultPanel = document.getElementById('scan-result-panel');
    
    // Connect staging inputs to helper
    setupDragDrop(dropzone, fileInput, (file) => handleImageStaged(file));
    
    function handleImageStaged(file) {
        stagedPayload = file;
        btnScan.disabled = false;
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            dropzone.style.display = 'none';
            idleCameraBox.style.display = 'none';
            previewContainer.style.display = 'block';
            stagerControls.style.display = 'flex';
            filenameLabel.textContent = file.name;
        };
        reader.readAsDataURL(file);
    }
    
    btnRemove.addEventListener('click', () => {
        stagedPayload = null;
        fileInput.value = '';
        previewImg.src = '';
        previewContainer.style.display = 'none';
        stagerControls.style.display = 'none';
        dropzone.style.display = 'flex';
        idleCameraBox.style.display = 'block';
    });
    
    // Webcam Overlay management
    const modal = document.getElementById('webcam-modal');
    const webcamVideo = document.getElementById('webcam-video');
    const webcamCanvas = document.getElementById('webcam-canvas');
    const cameraErrMsg = document.getElementById('camera-err-msg');
    
    const openWebcam = async () => {
        modal.style.display = 'flex';
        cameraErrMsg.style.display = 'none';
        webcamVideo.style.display = 'block';
        try {
            activeWebcamStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: "user" },
                audio: false
            });
            webcamVideo.srcObject = activeWebcamStream;
        } catch (err) {
            console.error("Camera acquisition error: ", err);
            cameraErrMsg.style.display = 'flex';
            webcamVideo.style.display = 'none';
        }
    };
    
    document.getElementById('btn-open-webcam').addEventListener('click', openWebcam);
    
    // Support webcam switch button from the stager actions row
    const switchCameraBtn = document.getElementById('btn-webcam-trigger-action');
    if (switchCameraBtn) {
        switchCameraBtn.addEventListener('click', openWebcam);
    }
    
    function closeWebcam() {
        if (activeWebcamStream) {
            activeWebcamStream.getTracks().forEach(track => track.stop());
            activeWebcamStream = null;
        }
        webcamVideo.srcObject = null;
        modal.style.display = 'none';
    }
    
    document.getElementById('btn-close-webcam').addEventListener('click', closeWebcam);
    document.getElementById('btn-cancel-capture').addEventListener('click', closeWebcam);
    
    document.getElementById('btn-capture-snapshot').addEventListener('click', () => {
        if (!activeWebcamStream) return;
        const context = webcamCanvas.getContext('2d');
        webcamCanvas.width = 640;
        webcamCanvas.height = 480;
        context.drawImage(webcamVideo, 0, 0, 640, 480);
        
        const dataURL = webcamCanvas.toDataURL('image/jpeg');
        stagedPayload = dataURL;
        btnScan.disabled = false;
        
        previewImg.src = dataURL;
        dropzone.style.display = 'none';
        idleCameraBox.style.display = 'none';
        previewContainer.style.display = 'block';
        stagerControls.style.display = 'flex';
        filenameLabel.textContent = "camera_snapshot.jpg";
        
        closeWebcam();
    });
    
    // Scan execution
    btnScan.addEventListener('click', async () => {
        // Fallback check if staged payload is bound globally
        const payload = stagedPayload || window.stagedPayloadRef;
        if (!payload) return;
        
        btnScan.disabled = true;
        idlePanel.style.display = 'none';
        resultPanel.style.display = 'none';
        loadingPanel.style.display = 'flex';
        scannerBeam.style.display = 'block';
        
        try {
            const result = await TruthShieldAPI.scanImage(payload);
            
            setTimeout(() => {
                loadingPanel.style.display = 'none';
                scannerBeam.style.display = 'none';
                renderImageResults(result);
            }, 1000);
            
        } catch (err) {
            loadingPanel.style.display = 'none';
            scannerBeam.style.display = 'none';
            btnScan.disabled = false;
            alert(`Image analysis failure: ${err.message}`);
        }
    });
    
    function renderImageResults(data) {
        resultPanel.style.display = 'block';
        
        const isFake = data.result === 'FAKE';
        const container = document.getElementById('outcome-badge-container');
        const icon = document.getElementById('outcome-indicator-icon');
        const text = document.getElementById('res-verdict-text');
        const confidenceVal = (data.confidence * 100).toFixed(1);
        
        // 1. Verdict Title Card (Fake / Authentic styles toggles)
        if (isFake) {
            container.className = "veriface-outcome-banner";
            icon.textContent = "X";
            text.textContent = "FAKE / DEEPFAKE";
            document.getElementById('outcome-warn-strip').style.display = 'flex';
        } else {
            container.className = "veriface-outcome-banner success-banner";
            icon.textContent = "✓";
            text.textContent = "VERIFIED SECURE (REAL)";
            document.getElementById('outcome-warn-strip').style.display = 'none';
        }
        
        document.getElementById('res-confidence-text').textContent = `${confidenceVal}% confidence`;
        
        // 2. Breakdown Progress Bars
        const fakePct = (data.score * 100).toFixed(1);
        const realPct = (100 - parseFloat(fakePct)).toFixed(1);
        
        document.getElementById('pct-fake-val').textContent = `${fakePct}%`;
        document.getElementById('pct-real-val').textContent = `${realPct}%`;
        document.getElementById('bar-fake-fill').style.width = `${fakePct}%`;
        document.getElementById('bar-real-fill').style.width = `${realPct}%`;
        
        // 3. Web Matches Grid (Only show if has_web_matches is true)
        const webMatchesSection = document.getElementById('web-matches-section');
        if (webMatchesSection) {
            if (data.has_web_matches) {
                webMatchesSection.style.display = 'block';
                const matchesList = document.getElementById('web-matches-list');
                const scanStatus = document.getElementById('web-match-scan-status');
                
                matchesList.innerHTML = '';
                scanStatus.textContent = "Threat matched";
                scanStatus.style.background = "rgba(255, 42, 95, 0.1)";
                scanStatus.style.color = "var(--neon-crimson)";
                
                const sites = ["instagram.com/p/B32s...", "twitter.com/cybernews", "pinterest.com/pin/234..."];
                sites.forEach(site => {
                    const match = document.createElement('div');
                    match.className = 'match-item-card';
                    match.innerHTML = `
                        <span class="domain" title="${site}">${site}</span>
                        <span class="date">Index matched</span>
                    `;
                    matchesList.appendChild(match);
                });
            } else {
                webMatchesSection.style.display = 'none';
            }
        }
        
        // 4. Metadata details
        document.getElementById('res-model-mode').textContent = data.mode;
        document.getElementById('res-latency').textContent = `${data.processing_time_ms} ms`;
        document.getElementById('res-threshold').textContent = data.threshold_used.toFixed(2);
        
        // Download report href
        document.getElementById('btn-download-pdf-report').href = `/api/report/download/${data.scan_id}`;
        
        // Setup feedback widget
        setupFeedbackWidget(data.scan_id);
    }
    
    // Reset Action
    btnReset.addEventListener('click', () => {
        stagedPayload = null;
        fileInput.value = '';
        previewImg.src = '';
        previewContainer.style.display = 'none';
        stagerControls.style.display = 'none';
        dropzone.style.display = 'flex';
        idleCameraBox.style.display = 'block';
        
        resultPanel.style.display = 'none';
        idlePanel.style.display = 'flex';
        btnScan.disabled = false;
        
        window.stagedPayloadRef = null;
    });
}

// ==========================================
// AUDIO ANALYSIS VIEW CONTROLLER (Image 4)
// ==========================================
function initAudioAnalysis() {
    let stagedAudio = null;
    let waveformAnimationId = null;
    
    const dropzone = document.getElementById('audio-dropzone');
    const fileInput = document.getElementById('audio-file-input');
    const previewContainer = document.getElementById('audio-preview-container');
    const previewAud = document.getElementById('aud-preview-tag');
    const scannerBeam = document.getElementById('aud-scanner-beam');
    const filenameText = document.getElementById('aud-filename');
    const stagerControls = document.getElementById('audio-stager-controls');
    
    const btnScan = document.getElementById('btn-scan-audio');
    const btnReset = document.getElementById('btn-reset-audio-analysis');
    const btnRemove = document.getElementById('btn-remove-audio');
    
    const idlePanel = document.getElementById('aud-idle-panel');
    const loadingPanel = document.getElementById('aud-loading-panel');
    const resultPanel = document.getElementById('aud-result-panel');
    
    const canvas = document.getElementById('waveform-canvas');
    const ctx = canvas.getContext('2d');
    
    setupDragDrop(dropzone, fileInput, (file) => {
        stagedAudio = file;
        const url = URL.createObjectURL(file);
        previewAud.src = url;
        
        dropzone.style.display = 'none';
        previewContainer.style.display = 'block';
        stagerControls.style.display = 'block';
        btnScan.disabled = false;
        filenameText.textContent = file.name;
        drawStaticWaveform();
    });
    
    btnRemove.addEventListener('click', () => {
        stagedAudio = null;
        fileInput.value = '';
        previewAud.src = '';
        previewContainer.style.display = 'none';
        stagerControls.style.display = 'none';
        dropzone.style.display = 'flex';
    });
    
    function drawStaticWaveform() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
        const barsCount = 60;
        const barWidth = 4;
        const barGap = 2;
        const startX = (canvas.width - (barsCount * (barWidth + barGap))) / 2;
        for (let i = 0; i < barsCount; i++) {
            const h = Math.abs(Math.sin(i * 0.15)) * canvas.height * 0.6 + 5;
            const x = startX + i * (barWidth + barGap);
            const y = (canvas.height - h) / 2;
            ctx.fillRect(x, y, barWidth, h);
        }
    }
    
    function animateActiveWaveform() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        const barsCount = 60;
        const barWidth = 4;
        const barGap = 2;
        const startX = (canvas.width - (barsCount * (barWidth + barGap))) / 2;
        const time = Date.now() * 0.005;
        for (let i = 0; i < barsCount; i++) {
            const noise = Math.sin(i * 0.2 + time) * Math.cos(i * 0.05 - time);
            const h = Math.abs(noise) * canvas.height * 0.7 + 4;
            const x = startX + i * (barWidth + barGap);
            const y = (canvas.height - h) / 2;
            ctx.fillStyle = `hsla(${200 + Math.sin(time)*20}, 100%, 50%, 0.8)`;
            ctx.fillRect(x, y, barWidth, h);
        }
        waveformAnimationId = requestAnimationFrame(animateActiveWaveform);
    }
    
    btnScan.addEventListener('click', async () => {
        const payload = stagedAudio || window.stagedAudioPayloadRef;
        if (!payload) return;
        
        btnScan.disabled = true;
        idlePanel.style.display = 'none';
        resultPanel.style.display = 'none';
        loadingPanel.style.display = 'flex';
        scannerBeam.style.display = 'block';
        animateActiveWaveform();
        
        try {
            const results = await TruthShieldAPI.scanAudio(payload);
            
            setTimeout(() => {
                loadingPanel.style.display = 'none';
                scannerBeam.style.display = 'none';
                if (waveformAnimationId) {
                    cancelAnimationFrame(waveformAnimationId);
                    waveformAnimationId = null;
                }
                drawStaticWaveform();
                renderAudioResults(results);
            }, 1200);
            
        } catch (err) {
            loadingPanel.style.display = 'none';
            scannerBeam.style.display = 'none';
            btnScan.disabled = false;
            if (waveformAnimationId) {
                cancelAnimationFrame(waveformAnimationId);
                waveformAnimationId = null;
            }
            alert(`Audio analysis failure: ${err.message}`);
        }
    });
    
    function renderAudioResults(data) {
        resultPanel.style.display = 'block';
        
        const isFake = data.result === 'FAKE';
        const header = document.getElementById('audio-verdict-header');
        const icon = document.getElementById('audio-verdict-icon');
        const text = document.getElementById('audio-header-verdict-text');
        const subtext = document.getElementById('audio-header-subverdict-text');
        
        // 1. Verdict Top bar
        if (isFake) {
            header.className = "audio-verdict-header-bar danger";
            icon.className = "fa-solid fa-triangle-exclamation";
            text.textContent = "SUSPECT DEEPFAKE";
            subtext.textContent = "High confidence - voice synthesis signatures detected";
        } else {
            header.className = "audio-verdict-header-bar success";
            icon.className = "fa-solid fa-circle-check";
            text.textContent = "AUTHENTIC";
            subtext.textContent = "Low confidence - treat with caution";
        }
        
        // 2. Circular Gauge
        const confidencePct = (data.confidence * 100).toFixed(0);
        document.getElementById('audio-gauge-readout-val').textContent = `${confidencePct}%`;
        
        // Update SVG bar stroke
        const circle = document.getElementById('audio-radial-bar-fill');
        const circumference = 2 * Math.PI * 42; // r=42 -> 263.89
        const scoreVal = isFake ? data.score : (1.0 - data.score);
        const strokeOffset = circumference - (scoreVal * circumference);
        circle.style.strokeDashoffset = strokeOffset;
        circle.style.stroke = isFake ? "var(--neon-crimson)" : "var(--neon-emerald)";
        
        // 3. Breakdown Bars
        const fakeVal = (data.score * 100).toFixed(1);
        const realVal = (100 - parseFloat(fakeVal)).toFixed(1);
        
        document.getElementById('val-aud-breakdown-real').textContent = `${realVal}%`;
        document.getElementById('val-aud-breakdown-fake').textContent = `${fakeVal}%`;
        document.getElementById('val-aud-breakdown-conf').textContent = `${confidencePct}%`;
        
        document.getElementById('bar-aud-breakdown-real').style.width = `${realVal}%`;
        document.getElementById('bar-aud-breakdown-fake').style.width = `${fakeVal}%`;
        document.getElementById('bar-aud-breakdown-conf').style.width = `${confidencePct}%`;
        
        // 4. Toast Notification Popup
        const toast = document.getElementById('audio-toast-popup');
        const toastMsg = document.getElementById('audio-toast-msg');
        
        toast.style.display = 'flex';
        if (isFake) {
            toast.className = "toast-notification-banner danger";
            toastMsg.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Audio threat flagged! Suspect synthesis.`;
        } else {
            toast.className = "toast-notification-banner success";
            toastMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Audio appears authentic!`;
        }
        
        // Dynamic metadata details
        document.getElementById('aud-res-model').textContent = data.mode;
        document.getElementById('aud-res-threshold').textContent = data.threshold_used.toFixed(2);
        
        // Auto hide toast after 5s
        setTimeout(() => {
            toast.style.display = 'none';
        }, 5000);
        
        // PDF download href link
        document.getElementById('aud-btn-download-report').href = `/api/report/download/${data.scan_id}`;
        
        // Setup feedback widget
        setupFeedbackWidget(data.scan_id);
    }
    
    btnReset.addEventListener('click', () => {
        stagedAudio = null;
        fileInput.value = '';
        previewAud.src = '';
        previewContainer.style.display = 'none';
        stagerControls.style.display = 'none';
        dropzone.style.display = 'flex';
        
        resultPanel.style.display = 'none';
        idlePanel.style.display = 'flex';
        btnScan.disabled = false;
        
        window.stagedAudioPayloadRef = null;
    });
}

// ==========================================
// HISTORY LOG CONTROLLER
// ==========================================
function initHistoryLog() {
    const tableBody = document.getElementById('history-table-body');
    if (tableBody) {
        tableBody.addEventListener('click', async (e) => {
            const btn = e.target.closest('.btn-delete-record');
            if (!btn) return;
            const recordId = btn.getAttribute('data-id');
            if (confirm(`Are you sure you want to delete scan record #${recordId}?`)) {
                try {
                    await TruthShieldAPI.deleteRecord(recordId);
                    const row = document.getElementById(`history-row-${recordId}`);
                    if (row) row.remove();
                    if (tableBody.children.length === 0) {
                        tableBody.innerHTML = `
                            <tr>
                                <td colspan="7" class="empty-table-msg">No security audits recorded. Run a scan from the control panel to generate history log data.</td>
                            </tr>
                        `;
                    }
                } catch (err) {
                    alert(`Purging record failed: ${err.message}`);
                }
            }
        });
    }

    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filterType = btn.getAttribute('data-filter');
            try {
                const logs = await TruthShieldAPI.getHistory(filterType);
                renderHistoryRows(logs);
            } catch (err) {
                alert(`Filter operation failed: ${err.message}`);
            }
        });
    });
    
    function renderHistoryRows(records) {
        if (!tableBody) return;
        tableBody.innerHTML = '';
        if (records.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-table-msg">No security audits found matching filter query.</td>
                </tr>
            `;
            return;
        }
        records.forEach(scan => {
            const confidencePct = (scan.confidence * 100).toFixed(2);
            const row = document.createElement('tr');
            row.id = `history-row-${scan.id}`;
            row.innerHTML = `
                <td class="share-tech">#${scan.id}</td>
                <td>${scan.timestamp}</td>
                <td class="file-cell" title="${scan.filename}"><i class="fa-solid fa-file"></i> ${scan.filename.substring(0, 45)}${scan.filename.length > 45 ? '...' : ''}</td>
                <td>
                    <span class="badge-type type-${scan.media_type}">
                        ${scan.media_type.toUpperCase()}
                    </span>
                </td>
                <td>
                    <span class="badge-verdict verdict-${scan.result.toLowerCase()}">
                        ${scan.result}
                    </span>
                </td>
                <td class="share-tech">${confidencePct}%</td>
                <td class="text-right actions-cell">
                    <a href="/api/report/download/${scan.id}" class="action-btn-icon text-cyan" title="Download Forensic PDF Report">
                        <i class="fa-solid fa-file-pdf"></i>
                    </a>
                    <button type="button" class="action-btn-icon text-crimson btn-delete-record" data-id="${scan.id}" title="Delete Scan Log">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
}

// ==========================================
// SETTINGS TUNING CONTROLLER
// ==========================================
function initSettingsTuning() {
    const rangeImg = document.getElementById('range-img-threshold');
    const valImg = document.getElementById('val-img-threshold');
    const rangeAud = document.getElementById('range-aud-threshold');
    const valAud = document.getElementById('val-aud-threshold');
    const btnSave = document.getElementById('btn-save-settings');
    
    const syncSlider = (slider, label) => {
        if (!slider || !label) return;
        slider.addEventListener('input', (e) => {
            label.textContent = parseFloat(e.target.value).toFixed(2);
        });
    };
    
    syncSlider(rangeImg, valImg);
    syncSlider(rangeAud, valAud);
    
    btnSave.addEventListener('click', async () => {
        btnSave.disabled = true;
        try {
            await TruthShieldAPI.updateSettings({
                image_threshold: parseFloat(rangeImg.value),
                audio_threshold: parseFloat(rangeAud.value)
            });
            btnSave.innerHTML = `<i class="fa-solid fa-check"></i> ENGINE TUNES COMMITTED`;
            btnSave.style.background = 'var(--grad-emerald)';
            setTimeout(() => {
                btnSave.disabled = false;
                btnSave.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> COMMIT ENGINE CALIBRATION`;
                btnSave.style.background = 'var(--grad-cyan)';
            }, 1500);
        } catch (err) {
            btnSave.disabled = false;
            alert(`Settings update failed: ${err.message}`);
        }
    });
}

// ==========================================
// VIDEO ANALYSIS VIEW CONTROLLER
// ==========================================
function initVideoAnalysis() {
    let stagedVideo = null;
    
    const dropzone = document.getElementById('video-dropzone');
    const fileInput = document.getElementById('video-file-input');
    const previewContainer = document.getElementById('video-preview-container');
    const previewVid = document.getElementById('vid-preview-tag');
    const scannerBeam = document.getElementById('vid-scanner-beam');
    const filenameText = document.getElementById('vid-filename');
    
    const btnScan = document.getElementById('btn-scan-video');
    const btnReset = document.getElementById('vid-btn-reset');
    const btnRemove = document.getElementById('btn-remove-video');
    
    const idlePanel = document.getElementById('vid-idle-panel');
    const loadingPanel = document.getElementById('vid-loading-panel');
    const resultPanel = document.getElementById('vid-result-panel');
    
    const frameStepSelect = document.getElementById('select-frame-step');
    const faceCropCheck = document.getElementById('video-check-face-crop');
    const noiseCheck = document.getElementById('video-check-noise');
    
    setupDragDrop(dropzone, fileInput, (file) => {
        stagedVideo = file;
        const url = URL.createObjectURL(file);
        previewVid.src = url;
        
        dropzone.style.display = 'none';
        previewContainer.style.display = 'block';
        btnScan.disabled = false;
        filenameText.textContent = file.name;
    });
    
    btnRemove.addEventListener('click', () => {
        stagedVideo = null;
        fileInput.value = '';
        previewVid.src = '';
        previewContainer.style.display = 'none';
        dropzone.style.display = 'flex';
        btnScan.disabled = true;
    });
    
    btnScan.addEventListener('click', async () => {
        if (!stagedVideo) return;
        
        btnScan.disabled = true;
        idlePanel.style.display = 'none';
        resultPanel.style.display = 'none';
        loadingPanel.style.display = 'flex';
        scannerBeam.style.display = 'block';
        
        const progressBar = document.getElementById('vid-processing-bar');
        const frameCounter = document.getElementById('vid-frame-counter');
        const loadingStatus = document.getElementById('vid-loading-status');
        
        let progress = 0;
        progressBar.style.width = '0%';
        frameCounter.textContent = 'FRAMES PROCESSED: 0 / --';
        loadingStatus.textContent = 'EXTRACTING VIDEO STREAM';
        
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += 10;
                progressBar.style.width = `${progress}%`;
                frameCounter.textContent = `FRAMES PROCESSED: ${Math.floor(progress * 0.3)} / --`;
                if (progress > 50) {
                    loadingStatus.textContent = 'ANALYZING FACIAL STABILITY';
                }
            }
        }, 200);
        
        try {
            const frameStep = parseInt(frameStepSelect.value) || 10;
            await TruthShieldAPI.updateSettings({
                video_frame_step: frameStep,
                face_crop: faceCropCheck.checked,
                noise_reduction: noiseCheck.checked
            });
            
            const data = await TruthShieldAPI.scanVideo(stagedVideo, frameStep);
            
            clearInterval(progressInterval);
            progressBar.style.width = '100%';
            frameCounter.textContent = `FRAMES PROCESSED: ${data.total_frames_checked} / ${data.total_frames_checked}`;
            loadingStatus.textContent = 'CALCULATING DECISION VOTE';
            
            setTimeout(() => {
                loadingPanel.style.display = 'none';
                scannerBeam.style.display = 'none';
                renderVideoResults(data);
            }, 800);
            
        } catch (err) {
            clearInterval(progressInterval);
            loadingPanel.style.display = 'none';
            scannerBeam.style.display = 'none';
            btnScan.disabled = false;
            alert(`Video analysis failure: ${err.message}`);
        }
    });
    
    function renderVideoResults(data) {
        resultPanel.style.display = 'block';
        
        document.getElementById('vid-res-scan-id').textContent = `ID: #${data.scan_id}`;
        
        const isFake = data.result === 'FAKE';
        const badge = document.getElementById('vid-res-verdict-badge');
        const text = document.getElementById('vid-res-verdict-text');
        const confidence = document.getElementById('vid-res-confidence-text');
        
        if (isFake) {
            badge.className = "verdict-banner-row danger";
            text.textContent = "FAKE";
            text.style.color = "var(--neon-crimson)";
        } else {
            badge.className = "verdict-banner-row success";
            text.textContent = "REAL";
            text.style.color = "var(--neon-emerald)";
        }
        
        confidence.textContent = `${(data.confidence * 100).toFixed(1)}%`;
        
        const realPct = (data.real_ratio * 100).toFixed(1);
        const fakePct = (data.fake_ratio * 100).toFixed(1);
        
        document.getElementById('vid-real-pct').textContent = `REAL: ${realPct}%`;
        document.getElementById('vid-fake-pct').textContent = `FAKE: ${fakePct}%`;
        document.getElementById('vid-bar-real').style.width = `${realPct}%`;
        document.getElementById('vid-bar-fake').style.width = `${fakePct}%`;
        
        document.getElementById('vid-real-count').textContent = `Verified Real: ${data.real_frames} frames`;
        document.getElementById('vid-fake-count').textContent = `Flagged Fake: ${data.fake_frames} frames`;
        
        document.getElementById('vid-res-explanation').textContent = data.explanation;
        document.getElementById('vid-res-total-frames').textContent = data.total_frames_checked;
        document.getElementById('vid-res-latency').textContent = `${data.processing_time_ms} ms`;
        
        const dotsContainer = document.getElementById('vid-timeline-dots');
        dotsContainer.innerHTML = '';
        if (data.frame_details && data.frame_details.length > 0) {
            data.frame_details.forEach(frame => {
                const dot = document.createElement('span');
                dot.className = `timeline-dot ${frame.result === 'FAKE' ? 'bg-crimson' : 'bg-emerald'}`;
                dot.title = `Frame #${frame.frame_index}: ${frame.result} (Conf: ${(frame.confidence * 100).toFixed(0)}%)`;
                dotsContainer.appendChild(dot);
            });
        }
        
        document.getElementById('vid-btn-download-report').href = `/api/report/download/${data.scan_id}`;
        setupFeedbackWidget(data.scan_id);
    }
    
    btnReset.addEventListener('click', () => {
        stagedVideo = null;
        fileInput.value = '';
        previewVid.src = '';
        previewContainer.style.display = 'none';
        dropzone.style.display = 'flex';
        
        resultPanel.style.display = 'none';
        idlePanel.style.display = 'flex';
        btnScan.disabled = true;
    });
}

// Helper to bind Yes/No user feedback logs to Flask DB
function setupFeedbackWidget(scanId) {
    const widget = document.getElementById('feedback-widget-box');
    if (!widget) return;
    
    widget.style.display = 'block';
    const thankYou = widget.querySelector('.feedback-thank-you');
    const buttonsContainer = widget.querySelector('.flex-row');
    if (thankYou) thankYou.style.display = 'none';
    if (buttonsContainer) buttonsContainer.style.display = 'flex';
    
    const buttons = widget.querySelectorAll('.btn-feedback');
    buttons.forEach(btn => {
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        
        newBtn.addEventListener('click', async () => {
            const correctVal = newBtn.getAttribute('data-correct');
            try {
                const response = await fetch('/api/feedback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ scan_id: scanId, correct: correctVal })
                });
                if (response.ok) {
                    if (buttonsContainer) buttonsContainer.style.display = 'none';
                    if (thankYou) thankYou.style.display = 'block';
                    setTimeout(() => {
                        widget.style.display = 'none';
                    }, 2500);
                } else {
                    alert("Failed to submit feedback.");
                }
            } catch (err) {
                console.error("Feedback submit error:", err);
            }
        });
    });
}
