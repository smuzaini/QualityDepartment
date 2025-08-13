FROM ultralytics/yolov5:latest

WORKDIR /app

# Update package lists
RUN apt-get update && apt-get upgrade -y

# Install system dependencies and tools
RUN apt-get install -y \
    # Basic utilities
    curl \
    wget \
    git \
    unzip \
    software-properties-common \
    # Video/Image processing
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    # FFmpeg with full codec support
    ffmpeg \
    # Audio libraries (for FFmpeg)
    libavcodec-dev \
    libavformat-dev \
    libavutil-dev \
    libswscale-dev \
    libavresample-dev \
    # Network tools for debugging
    iputils-ping \
    netcat \
    telnet \
    # Development tools
    python3-dev \
    build-essential \
    cmake \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

# Install Python packages
RUN pip install --upgrade pip setuptools wheel

# Install core AI/ML packages
RUN pip install \
    # FastAPI and web server
    fastapi==0.104.1 \
    uvicorn[standard]==0.24.0 \
    # Computer Vision
    opencv-python==4.8.1.78 \
    opencv-contrib-python==4.8.1.78 \
    # Deep Learning (YOLOv5 dependencies)
    torch==2.1.0 \
    torchvision==0.16.0 \
    # Image processing
    Pillow==10.0.1 \
    numpy==1.24.3 \
    # Data handling
    pandas==2.1.1 \
    # HTTP requests
    requests==2.31.0 \
    # Async support
    aiofiles==23.2.0 \
    # Logging and monitoring
    psutil==5.9.6 \
    # Configuration
    pydantic==2.4.2 \
    # Additional utilities
    tqdm==4.66.1

# Install additional YOLOv5 requirements
RUN pip install \
    matplotlib==3.7.2 \
    seaborn==0.12.2 \
    thop==0.1.1.post2209072238

# Verify FFmpeg installation and codecs
RUN ffmpeg -version && \
    ffmpeg -codecs | grep -E "(h264|libx264)" && \
    ffmpeg -formats | grep flv

# Create directories for models and data
RUN mkdir -p /app/models /app/data /app/logs

# Copy application files
COPY . .

# Download YOLOv5 weights if not present
RUN python -c "import torch; torch.hub.load('ultralytics/yolov5', 'yolov5s', pretrained=True)"

# Set working directory to detect folder
WORKDIR /app/detect

# Expose API port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:5000/ || exit 1

# Run the detection script
CMD ["python", "detect_stream.py"]