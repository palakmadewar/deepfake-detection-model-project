
# VeriFace: AI-Powered Multimodal Deepfake Detection Platform

VeriFace is an AI-powered multimodal deepfake detection platform designed to identify manipulated or synthetic content across images, videos, and audio. The platform provides detection results, confidence scores, and analysis through a user-friendly web interface.

## Features

### Image Deepfake Detection
- Detects whether an uploaded image is Real or Fake.
- Provides prediction confidence and probability scores.

### Video Deepfake Detection
- Extracts frames from uploaded videos using OpenCV.
- Analyzes extracted frames using the trained deepfake detection model.
- Generates an overall authenticity prediction based on frame-level analysis.

### Audio Deepfake Detection
- Extracts audio features using MFCC (Mel-Frequency Cepstral Coefficients).
- Analyzes audio for potentially manipulated or synthetic content.

### Confidence & Analysis
- Displays Real/Fake probability scores.
- Provides prediction explanations and detection results.

### PDF Report Generation
- Generates downloadable PDF reports containing detection results and analysis.

### Detection History
- Maintains a history of previous detection results.

### User Interface
- Interactive web dashboard.
- Light and Dark theme support.
- User-friendly interface for uploading and analyzing media.

## Screenshots

### Home Dashboard
![VeriFace Dashboard](screenshots/home.png)

### Image Deepfake Detection
![Image Detection](screenshots/image.png)

### Video Deepfake Detection
![Video Detection](screenshots/video.png)

### Audio Deepfake Detection
![Audio Detection](screenshots/audio.png)

### PDF Detection Report
![Detection Report](screenshots/report.png)

## AI & Technologies

| Technology | Purpose |
|---|---|
| Python | Backend and AI processing |
| TensorFlow | Deep learning |
| MobileNetV2 | Image classification |
| OpenCV | Video frame extraction and processing |
| Librosa | Audio feature extraction |
| MFCC | Audio analysis |
| Flask | Web application backend |
| HTML | Frontend structure |
| CSS | UI styling |
| JavaScript | Frontend interaction |
| ReportLab | PDF report generation |

## Model Architecture

### Image Detection
The image detection module uses a MobileNetV2-based deep learning model trained to classify real and fake facial images.

### Video Detection
The video module extracts frames using OpenCV and applies image-level predictions to determine the overall authenticity of the video.

### Audio Detection
The audio module extracts MFCC features using Librosa for audio deepfake detection.

## Project Structure

```text
VeriFace/
│
├── app.py
├── requirements.txt
├── README.md
│
├── models/
│   └── deepfake_model.h5
│
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── image.html
│   ├── video.html
│   ├── audio.html
│   └── history.html
│
├── static/
│   ├── css/
│   ├── js/
│   └── images/
│
├── utils/
│
└── screenshots/
    ├── home.png
    ├── image.png
    ├── video.png
    ├── audio.png
    └── report.png
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd VeriFace
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

### 3. Activate the Environment

Windows:

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

Open the local URL displayed in the terminal in your browser.

## Project Objective

The objective of VeriFace is to provide a unified platform for analyzing different types of digital media and assisting users in identifying potentially manipulated or synthetic content through AI-based detection.

## Future Scope

- Improve model accuracy using larger and more diverse datasets.
- Integrate advanced deepfake detection architectures.
- Enhance audio and video analysis capabilities.
- Add explainable AI visualizations.
- Support additional media formats.
- Deploy the platform as a cloud-based application.

## Developer

**Palak Madewar**

B.Tech Computer Engineering  
Dr. Babasaheb Ambedkar Technological University (DBATU)

## Disclaimer

VeriFace is an academic and research-oriented project prototype. Detection results should not be considered definitive proof of authenticity. The model may produce false positives or false negatives.
