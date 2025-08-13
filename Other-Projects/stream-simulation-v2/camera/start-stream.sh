#!/bin/bash
set -e

# Default values
VIDEO_PATH=${VIDEO_PATH:-/videos/walk1.mp4}
RTSP_URL=${RTSP_URL:-rtsp://mediamtx:8554/stream0}

# Check if video file exists
if [ ! -f "$VIDEO_PATH" ]; then
  echo "❌ Error: Video file not found at $VIDEO_PATH"
  echo "Available files in /videos:"
  ls -la /videos/
  exit 1
fi

echo "✅ Starting stream: $VIDEO_PATH -> $RTSP_URL"

# Stream the video with FFmpeg
exec ffmpeg -re -stream_loop -1 -i "$VIDEO_PATH" \
  -c:v libx264 -preset ultrafast -tune zerolatency \
  -f rtsp "$RTSP_URL"