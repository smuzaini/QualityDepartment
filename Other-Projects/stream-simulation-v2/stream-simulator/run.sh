#!/bin/bash

echo "🎬 Searching for videos in /videos..."
VIDEO_FILE=$(find /videos -iname "*.mp4" | head -n 1)

if [ -z "$VIDEO_FILE" ]; then
  echo "❌ No .mp4 files found in /videos!"
  ls -la /videos/
  exit 1
fi

echo "📼 Using video: $VIDEO_FILE"

gst-launch-1.0 -v \
  filesrc location="$VIDEO_FILE" ! \
  decodebin ! videoconvert ! x264enc tune=zerolatency ! \
  rtph264pay config-interval=1 pt=96 ! \
  gdppay ! \
  tcpserversink host=0.0.0.0 port=8554
