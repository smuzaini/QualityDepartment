#!/bin/bash
# Script to test streaming setup

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}====================================${NC}"
echo -e "${BLUE}     Stream Testing Tool${NC}"
echo -e "${BLUE}====================================${NC}"

# Check Docker is running
if ! docker info >/dev/null 2>&1; then
  echo -e "${RED}Error: Docker is not running${NC}"
  exit 1
fi

# Check OvenMediaEngine is running
if ! docker ps | grep -q ovenmedia; then
  echo -e "${RED}Error: OvenMediaEngine container is not running${NC}"
  echo -e "${YELLOW}Start it with: docker-compose up -d ovenmedia${NC}"
  exit 1
fi

# Check stream-simulator is running
if ! docker ps | grep -q stream-simulator; then
  echo -e "${YELLOW}Warning: stream-simulator container is not running${NC}"
  echo -e "${YELLOW}Starting stream-simulator...${NC}"
  docker-compose up -d stream-simulator
  sleep 3
fi

# Check video files
echo -e "${BLUE}Checking video files in shared-resources...${NC}"
VIDEO_COUNT=$(ls -1 ./shared-resources/*.mp4 2>/dev/null | wc -l)
if [ "$VIDEO_COUNT" -eq 0 ]; then
  echo -e "${RED}Error: No MP4 files found in ./shared-resources${NC}"
  exit 1
fi
echo -e "${GREEN}Found $VIDEO_COUNT video files${NC}"

# Test functions
test_srt_stream() {
  echo -e "${BLUE}Testing SRT stream...${NC}"
  
  # Check if SRT port is open
  if ! nc -zu localhost 9999 >/dev/null 2>&1; then
    echo -e "${RED}Error: SRT port 9999 is not open${NC}"
    return 1
  fi
  
  # Check if stream is available via LLHLS
  echo -e "${YELLOW}Checking if stream is available via LLHLS...${NC}"
  sleep 5 # Wait for stream to initialize
  
  if curl -s --head --fail http://localhost:8888/app/rawstream/llhls.m3u8 >/dev/null 2>&1; then
    echo -e "${GREEN}Success! Stream is available at http://localhost:8888/app/rawstream/llhls.m3u8${NC}"
    return 0
  else
    echo -e "${RED}Error: Stream is not available via LLHLS${NC}"
    return 1
  fi
}

test_rtmp_stream() {
  echo -e "${BLUE}Testing RTMP stream...${NC}"
  
  # Check if RTMP port is open
  if ! nc -z localhost 1935 >/dev/null 2>&1; then
    echo -e "${RED}Error: RTMP port 1935 is not open${NC}"
    return 1
  fi
  
  # Create test RTMP stream
  echo -e "${YELLOW}Creating test RTMP stream...${NC}"
  docker exec -d stream-simulator gst-launch-1.0 -v videotestsrc is-live=true ! \
    video/x-raw,width=640,height=480,framerate=30/1 ! \
    videoconvert ! x264enc tune=zerolatency ! \
    h264parse ! flvmux ! \
    rtmpsink location="rtmp://ovenmedia:1935/app/test"
    
  # Wait for stream to initialize
  echo -e "${YELLOW}Waiting for stream to initialize...${NC}"
  sleep 5
  
  # Check if test stream is available via LLHLS
  if curl -s --head --fail http://localhost:8888/app/test/llhls.m3u8 >/dev/null 2>&1; then
    echo -e "${GREEN}Success! RTMP test stream is available at http://localhost:8888/app/test/llhls.m3u8${NC}"
    return 0
  else
    echo -e "${RED}Error: RTMP test stream is not available via LLHLS${NC}"
    return 1
  fi
}

display_debug_info() {
  echo -e "${BLUE}====================================${NC}"
  echo -e "${BLUE}     Debug Information${NC}"
  echo -e "${BLUE}====================================${NC}"
  
  # OvenMediaEngine logs
  echo -e "${YELLOW}OvenMediaEngine logs:${NC}"
  docker logs --tail 20 ovenmedia | grep -i "stream\|srt\|rtmp"
  
  # Stream simulator logs
  echo -e "${YELLOW}Stream simulator logs:${NC}"
  docker logs --tail 20 stream-simulator
  
  # Network info
  echo -e "${YELLOW}Network info:${NC}"
  docker network inspect stream-network | grep -E "Name|IPv4Address"
  
  # OvenMediaEngine configuration
  echo -e "${YELLOW}Checking OvenMediaEngine SRT configuration:${NC}"
  docker exec ovenmedia grep -A 5 "<SRT>" /opt/ovenmediaengine/bin/origin_conf/Server.xml
}

restart_services() {
  echo -e "${BLUE}Restarting services...${NC}"
  docker-compose restart ovenmedia
  docker-compose restart stream-simulator
  
  echo -e "${YELLOW}Waiting for services to start...${NC}"
  sleep 10
  
  echo -e "${GREEN}Services restarted${NC}"
}

# Main menu
echo -e "${BLUE}Select an option:${NC}"
echo "1) Test SRT streaming"
echo "2) Test RTMP streaming"
echo "3) Display debug information"
echo "4) Restart services"
echo "5) Exit"

read -p "Enter choice (1-5): " choice

case $choice in
  1)
    test_srt_stream
    ;;
  2)
    test_rtmp_stream
    ;;
  3)
    display_debug_info
    ;;
  4)
    restart_services
    ;;
  5)
    echo -e "${BLUE}Exiting...${NC}"
    exit 0
    ;;
  *)
    echo -e "${RED}Invalid choice${NC}"
    exit 1
    ;;
esac

echo -e "${BLUE}====================================${NC}"
echo -e "${GREEN}Done!${NC}"
echo -e "${BLUE}====================================${NC}"
