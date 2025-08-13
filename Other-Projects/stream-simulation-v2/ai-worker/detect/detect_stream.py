import cv2
import torch
import subprocess
import time
from collections import defaultdict

## Import our API module
import api

## Start the API server in a background thread
api.start_api_server()

## Load YOLOv5 model
print("📦 Loading YOLOv5 model...")
model = torch.hub.load('ultralytics/yolov5', 'yolov5s', pretrained=True)
model.conf = 0.5
print("✅ YOLOv5 model loaded successfully")

# Wait for stream to be available
print("⏳ Waiting 10 seconds for input stream to stabilize...")
time.sleep(10)

print("🚀 AI Worker started - connecting to OvenMediaEngine...")
print("📥 Input:  LLHLS from OvenMediaEngine")
print("📤 Output: rtmp://ovenmedia:1935/app/output")

# Use LLHLS stream instead of RTMP
stream_url = 'http://ovenmedia:3333/app/input/llhls.m3u8'
max_retries = 5
retry_count = 0

cap = None
while retry_count < max_retries:
    print(f"🔍 Connection attempt {retry_count + 1}/{max_retries} to LLHLS stream")
    
    cap = cv2.VideoCapture(stream_url)
    
    if cap.isOpened():
        print("✅ Successfully connected to LLHLS input stream!")
        break
    else:
        print(f"❌ Connection failed, retrying in 3 seconds...")
        if cap:
            cap.release()
        time.sleep(3)
        retry_count += 1

if retry_count >= max_retries:
    print("❌ Failed to connect to LLHLS stream after maximum retries")
    print(f"🔍 Check if stream exists: {stream_url}")
    exit(1)

# Test reading a frame
print("🧪 Testing frame capture...")
ret, test_frame = cap.read()
if not ret:
    print("❌ Cannot read frames from LLHLS stream")
    exit(1)
else:
    print(f"✅ Successfully read test frame: {test_frame.shape}")

# Reset capture for main loop
cap.release()
cap = cv2.VideoCapture(stream_url)

# Start FFmpeg output process with enhanced debugging
# Start FFmpeg output process with enhanced debugging
# Start FFmpeg output process with minimal command
print("🎬 Starting output stream to OvenMediaEngine...")
ffmpeg_cmd = [
    'ffmpeg', '-y',
    '-f', 'rawvideo',
    '-pix_fmt', 'bgr24',
    '-s', '384x288',
    '-r', '25',
    '-i', '-',
    '-c:v', 'libx264',
    '-f', 'flv',
    'rtmp://ovenmedia:1935/app/output'
]

print(f"🔧 FFmpeg command: {' '.join(ffmpeg_cmd)}")

try:
    ffmpeg = subprocess.Popen(
        ffmpeg_cmd,
        stdin=subprocess.PIPE, 
        stderr=subprocess.PIPE, 
        stdout=subprocess.PIPE
    )
    
    print("✅ FFmpeg process started, checking connection...")
    
    # Give FFmpeg a moment to connect
    time.sleep(2)
    
    # Check if FFmpeg is still running
    if ffmpeg.poll() is not None:
        stdout, stderr = ffmpeg.communicate()
        print(f"❌ FFmpeg failed to start:")
        print(f"📄 FFmpeg stderr: {stderr.decode()}")
        exit(1)
    else:
        print("✅ FFmpeg connected successfully to output stream")
        
except Exception as e:
    print(f"❌ Failed to start FFmpeg: {e}")
    exit(1)

## Variables for tracking
frame_count = 0
start_time = time.time()
fps = 0

print("🎯 Starting AI detection loop...")

try:
    while True:
        ret, frame = cap.read()
        
        if not ret:
            print("❌ Lost connection to LLHLS stream")
            break
        
        # Log progress every 100 frames
        if frame_count % 100 == 0:
            print(f"📸 Processing frame {frame_count}")
        
        # Run YOLO detection
        results = model(frame)
        detections = results.xyxy[0]
        
        # Process detections
        total_objects = len(detections)
        object_counts = defaultdict(int)
        confidence_scores = []
        
        for *xyxy, conf, cls in detections:
            cls_id = int(cls)
            label = model.names[cls_id]
            
            object_counts[label] += 1
            confidence_scores.append(float(conf))
            
            # Draw bounding box
            x1, y1, x2, y2 = map(int, xyxy)
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(frame, f"{label} {conf:.2f}", (x1, y1 - 10),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 1)
        
        # Calculate FPS
        frame_count += 1
        elapsed_time = time.time() - start_time
        if elapsed_time > 1:
            fps = frame_count / elapsed_time
            frame_count = 0
            start_time = time.time()
            if total_objects > 0:
                print(f"📊 FPS: {fps:.1f}, Objects: {total_objects}")
        
        # Add text overlay
        cv2.putText(frame, f"FPS: {fps:.1f}", (10, 30),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
        cv2.putText(frame, f"Objects: {total_objects}", (10, 60),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
        
        # Update API
        api.update_detection_data(
            total_objects=total_objects,
            object_counts=dict(object_counts),
            confidence_scores=confidence_scores
        )
        
        # Send to output stream with enhanced error handling
        try:
            ffmpeg.stdin.write(frame.tobytes())
            ffmpeg.stdin.flush()  # Ensure data is sent immediately
        except Exception as e:
            print(f"❌ FFmpeg write error: {e}")
            
            # Get FFmpeg error details
            try:
                ffmpeg.stdin.close()
                stdout, stderr = ffmpeg.communicate(timeout=5)
                print(f"📄 FFmpeg stderr: {stderr.decode()}")
                print(f"📄 FFmpeg stdout: {stdout.decode()}")
            except subprocess.TimeoutExpired:
                print("📄 FFmpeg didn't respond within timeout")
                ffmpeg.kill()
            except Exception as comm_error:
                print(f"📄 Error reading FFmpeg output: {comm_error}")
            
            break

except KeyboardInterrupt:
    print("🛑 Received interrupt signal")
except Exception as e:
    print(f"❌ Unexpected error: {e}")

finally:
    # Cleanup
    print("🧹 Cleaning up...")
    if cap:
        cap.release()
    if ffmpeg:
        try:
            ffmpeg.stdin.close()
            ffmpeg.terminate()
            ffmpeg.wait(timeout=5)
        except:
            ffmpeg.kill()
    print("✅ AI Worker stopped cleanly")