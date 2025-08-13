#!/bin/bash

echo "🎬 Camera container starting..."
echo "📁 Available videos:"
ls -la /videos/

# Wait for MediaMTX to be ready (it starts in the same pod)
echo "⏳ Waiting for MediaMTX to be ready..."
sleep 15

# Start the stream
echo "🚀 Starting FFmpeg stream to MediaMTX..."
exec ffmpeg -re -stream_loop -1 -i /videos/walk1.mp4 \
     -c:v copy -an \
     -f rtsp rtsp://127.0.0.1:8554/camera
