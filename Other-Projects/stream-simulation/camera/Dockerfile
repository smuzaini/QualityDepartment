FROM alpine:latest

# Install FFmpeg
RUN apk add --no-cache ffmpeg

# Copy video file into container to avoid mounting issues
COPY ./shared-resources/walk1.mp4 /video.mp4

# Direct FFmpeg command with hardcoded paths
CMD ["/usr/bin/ffmpeg", "-re", "-stream_loop", "-1", "-i", "/video.mp4", "-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency", "-f", "rtsp", "rtsp://mediamtx:8554/stream0"]