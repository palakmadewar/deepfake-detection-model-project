// 🛡 TRUTH SHIELD - ENDPOINT FETCH INTERFACE

const TruthShieldAPI = {
    // 1. Settings Calibration APIs
    async getSettings() {
        const response = await fetch('/api/settings');
        if (!response.ok) throw new Error("Failed to load engine parameters.");
        return await response.json();
    },

    async updateSettings(settings) {
        const response = await fetch('/api/settings/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings)
        });
        if (!response.ok) throw new Error("Failed to update engine parameters.");
        return await response.json();
    },

    // 2. Detection Core APIs
    async scanImage(filePayload) {
        const formData = new FormData();
        if (typeof filePayload === 'string') {
            // Webcam Base64 data
            formData.append('image_base64', filePayload);
        } else {
            // Standard File object
            formData.append('file', filePayload);
        }

        const response = await fetch('/api/detect/image', {
            method: 'POST',
            body: formData
        });
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || "Inference failed on image channel.");
        }
        return await response.json();
    },

    async scanVideo(file, frameStep = 10) {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/api/detect/video', {
            method: 'POST',
            body: formData
        });
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || "Inference failed on video frames.");
        }
        return await response.json();
    },

    async scanAudio(file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/detect/audio', {
            method: 'POST',
            body: formData
        });
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || "Inference failed on audio frequency.");
        }
        return await response.json();
    },

    async scanFusion(imageFile, videoFile, audioFile) {
        const formData = new FormData();
        if (imageFile) formData.append('image', imageFile);
        if (videoFile) formData.append('video', videoFile);
        if (audioFile) formData.append('audio', audioFile);

        const response = await fetch('/api/detect/fusion', {
            method: 'POST',
            body: formData
        });
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || "Multimodal fusion execution failed.");
        }
        return await response.json();
    },

    // 3. Scan Persistent Registry APIs
    async getHistory(mediaType = 'all') {
        const response = await fetch(`/api/history?media_type=${mediaType}`);
        if (!response.ok) throw new Error("Failed to load audit databases.");
        return await response.json();
    },

    async deleteRecord(recordId) {
        const response = await fetch('/api/history/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: recordId })
        });
        if (!response.ok) throw new Error("Failed to purge registry log.");
        return await response.json();
    }
};
