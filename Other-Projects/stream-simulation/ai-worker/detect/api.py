from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import threading
import uvicorn
import time
from typing import Dict, List, Optional, Any

## Create FastAPI application
app = FastAPI(
    title="VSSA API",
    description="Video Stream Surveillance Analytics API",
    version="1.0.0"
)

## Enable CORS (Cross-Origin Resource Sharing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to specific domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

## Global state for detection data
detection_data = {
    "timestamp": time.time(),
    "total_objects": 0,
    "object_counts": {},  # Counts by class {"person": 3, "car": 2, ...}
    "confidence_scores": [],  # Recent confidence scores for detected objects
}

@app.get("/")
async def root():
    """Root endpoint to confirm API is running"""
    return {"status": "online", "api": "VSSA - Video Stream Surveillance Analytics"}

@app.get("/api/detections")
async def get_detections():
    """Get the latest detection data"""
    return detection_data

@app.get("/api/stats")
async def get_stats():
    """Get statistical information about detections"""
    # Calculate average confidence if we have any scores
    avg_confidence = 0
    if detection_data["confidence_scores"]:
        avg_confidence = sum(detection_data["confidence_scores"]) / len(detection_data["confidence_scores"])
    
    # Get most common object type
    most_common_object = None
    max_count = 0
    for obj, count in detection_data["object_counts"].items():
        if count > max_count:
            most_common_object = obj
            max_count = count
    
    return {
        "total_objects": detection_data["total_objects"],
        "object_types": len(detection_data["object_counts"]),
        "most_common_object": most_common_object,
        "average_confidence": round(avg_confidence * 100, 1)  # As percentage
    }

def update_detection_data(
    total_objects: int,
    object_counts: Dict[str, int],
    confidence_scores: List[float]
):
    """
    Update the global detection data with new information
    
    Args:
        total_objects: Total number of objects detected
        object_counts: Dictionary of counts by object type
        confidence_scores: List of confidence scores for the detections
    """
    global detection_data
    
    detection_data["timestamp"] = time.time()
    detection_data["total_objects"] = total_objects
    detection_data["object_counts"] = object_counts
    
    # Store only the most recent 100 confidence scores
    detection_data["confidence_scores"] = (confidence_scores + detection_data["confidence_scores"])[:100]

## Thread function to run the API server
def run_api_server():
    uvicorn.run(app, host="0.0.0.0", port=5000, log_level="info")

## Function to start the API server in a background thread
def start_api_server():
    api_thread = threading.Thread(target=run_api_server)
    api_thread.daemon = True  # Thread will exit when main program exits
    api_thread.start()
    print("✅ API server started on port 5000")

## If this file is run directly, start the server
if __name__ == "__main__":
    # When run directly, start the server in the main thread
    run_api_server()