FROM jrottenberg/ffmpeg:4.4-ubuntu

# Install additional tools
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy our video file
COPY walk1.mp4 /videos/walk1.mp4

# Set working directory
WORKDIR /videos

# Direct command - no script needed!
CMD ["bash", "-c", "echo '🎬 Camera starting...'; sleep 15; echo '🚀 Starting stream...'; ffmpeg -re -stream_loop -1 -i /videos/walk1.mp4 -c:v copy -an -f rtsp rtsp://127.0.0.1:8554/camera"]