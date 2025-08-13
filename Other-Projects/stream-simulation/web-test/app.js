// Updated Configuration for OvenMediaEngine
const API_URL = 'http://localhost:5000';
const STREAM_URL = 'http://localhost:8888/app/output/llhls.m3u8'; // Changed to OME LLHLS
const OME_STREAM_CHECK_URL = 'http://localhost:8888/app/output/llhls.m3u8'; // Check if output stream exists
const POLLING_INTERVAL = 1000; // 1 second

// Dashboard state
let dashboardState = {
    objectCount: 0,
    peopleCount: 0,
    vehicleCount: 0,
    otherCount: 0,
    fps: 0,
    latency: 0,
    avgConfidence: 0,
    detectionLog: [],
    lastUpdated: Date.now(),
    streamConnected: false,
    apiConnected: false
};

// DOM Elements (keep existing ones)
const objectCountEl = document.getElementById('object-count');
const objectDiffEl = document.getElementById('object-diff');
const peopleCountEl = document.getElementById('people-count');
const peopleBarEl = document.getElementById('people-bar');
const vehicleCountEl = document.getElementById('vehicle-count');
const vehicleBarEl = document.getElementById('vehicle-bar');
const otherCountEl = document.getElementById('other-count');
const otherBarEl = document.getElementById('other-bar');
const fpsValueEl = document.getElementById('fps-value');
const latencyValueEl = document.getElementById('latency-value');
const performanceBarEl = document.getElementById('performance-bar');
const detectionLogEl = document.getElementById('detection-log');
const avgConfidenceEl = document.getElementById('avg-confidence');
const lastUpdatedEl = document.getElementById('last-updated');
const streamStatusDotEl = document.getElementById('stream-status');
const streamStatusTextEl = document.getElementById('stream-status-text');
const apiStatusDotEl = document.getElementById('api-status');
const apiStatusTextEl = document.getElementById('api-status-text');
const connectionStatusEl = document.getElementById('connection-status');

// Initialize the dashboard
function initDashboard() {
    // Start polling for data
    fetchData();
    
    // Check stream status
    checkStreamStatus();
    
    // Update video container with LLHLS player
    setupLLHLSPlayer();
}

// Setup LLHLS video player
function setupLLHLSPlayer() {
    const videoContainer = document.querySelector('.video-container');
    
    // Replace iframe with video element for LLHLS
    const iframe = videoContainer.querySelector('iframe');
    if (iframe) {
        iframe.remove();
    }
    
    // Create video element
    const video = document.createElement('video');
    video.className = 'w-full h-full';
    video.controls = true;
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    
    // Load HLS.js for LLHLS support
    if (typeof Hls !== 'undefined' && Hls.isSupported()) {
        const hls = new Hls({
            lowLatencyMode: true,
            backBufferLength: 90
        });
        
        hls.loadSource(STREAM_URL);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            console.log('LLHLS stream loaded successfully');
            updateStreamStatus(true);
        });
        
        hls.on(Hls.Events.ERROR, (event, data) => {
            console.error('LLHLS error:', data);
            updateStreamStatus(false);
            showVideoError('LLHLS stream error: ' + data.type);
        });
        
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari native HLS support
        video.src = STREAM_URL;
        
        video.onloadedmetadata = () => {
            console.log('Native HLS stream loaded successfully');
            updateStreamStatus(true);
        };
        
        video.onerror = () => {
            console.error('Native HLS error');
            updateStreamStatus(false);
            showVideoError('Native HLS playback error');
        };
    } else {
        showVideoError('HLS not supported in this browser');
    }
    
    videoContainer.appendChild(video);
}

// Show video error
function showVideoError(message) {
    const videoContainer = document.querySelector('.video-container');
    const existingError = videoContainer.querySelector('.video-error');
    
    if (existingError) {
        existingError.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'video-error';
    errorDiv.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-lg">Stream not available</p>
        <p class="text-sm text-gray-400 mt-2">${message}</p>
        <p class="text-sm text-gray-400 mt-1">Check if AI Worker is running and processing video</p>
    `;
    videoContainer.appendChild(errorDiv);
}

// Update stream status indicators
function updateStreamStatus(isConnected) {
    dashboardState.streamConnected = isConnected;
    
    if (isConnected) {
        streamStatusDotEl.className = 'pulse-dot green';
        streamStatusTextEl.className = 'text-sm font-medium text-green-500';
        streamStatusTextEl.textContent = 'LIVE';
        connectionStatusEl.textContent = 'Online';
        connectionStatusEl.className = 'text-green-500 font-medium';
    } else {
        streamStatusDotEl.className = 'pulse-dot red';
        streamStatusTextEl.className = 'text-sm font-medium text-red-500';
        streamStatusTextEl.textContent = 'OFFLINE';
        connectionStatusEl.textContent = 'Offline';
        connectionStatusEl.className = 'text-red-500 font-medium';
    }
}

// Update API status indicators
function updateAPIStatus(isConnected) {
    dashboardState.apiConnected = isConnected;
    
    if (isConnected) {
        apiStatusDotEl.className = 'pulse-dot green';
        apiStatusTextEl.className = 'text-sm font-medium text-green-500';
        apiStatusTextEl.textContent = 'API CONNECTED';
    } else {
        apiStatusDotEl.className = 'pulse-dot red';
        apiStatusTextEl.className = 'text-sm font-medium text-red-500';
        apiStatusTextEl.textContent = 'API OFFLINE';
    }
}

// Check if the output stream is available
async function checkStreamStatus() {
    try {
        const response = await fetch(OME_STREAM_CHECK_URL);
        if (response.ok) {
            updateStreamStatus(true);
        } else {
            updateStreamStatus(false);
        }
        
        // Schedule next check
        setTimeout(checkStreamStatus, 10000); // Check every 10 seconds
    } catch (error) {
        console.error('Error checking stream status:', error);
        updateStreamStatus(false);
        
        // Retry sooner on error
        setTimeout(checkStreamStatus, 5000);
    }
}

// Fetch data from the AI API
async function fetchData() {
    try {
        const response = await fetch(`${API_URL}/api/detections`);
        
        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        
        // Update API connection status
        updateAPIStatus(true);
        
        // Process the data
        processDetectionData(data);
        
        // Update last successful fetch time
        dashboardState.lastUpdated = Date.now();
        updateLastUpdated();
        
    } catch (error) {
        console.error('Error fetching detection data:', error);
        updateAPIStatus(false);
        
        // If we've been disconnected for more than 10 seconds, use fallback data
        if (Date.now() - dashboardState.lastUpdated > 10000) {
            simulateFallbackData();
        }
    }
    
    // Schedule next update
    setTimeout(fetchData, POLLING_INTERVAL);
}

// Process detection data from the API
function processDetectionData(data) {
    // Calculate counts for different object types
    let peopleCount = 0;
    let vehicleCount = 0;
    let otherCount = 0;
    
    // Vehicle class names (based on COCO dataset)
    const vehicleClasses = ['car', 'truck', 'bus', 'motorcycle', 'bicycle', 'train', 'airplane', 'boat'];
    const personClass = 'person';
    
    // Count objects by type
    Object.entries(data.object_counts || {}).forEach(([className, count]) => {
        if (className.toLowerCase() === personClass) {
            peopleCount += count;
        } else if (vehicleClasses.some(vc => className.toLowerCase().includes(vc))) {
            vehicleCount += count;
        } else {
            otherCount += count;
        }
    });
    
    // Calculate total objects
    const totalObjects = data.total_objects || (peopleCount + vehicleCount + otherCount);
    
    // Calculate difference from previous count
    const diff = totalObjects - dashboardState.objectCount;
    
    // Update dashboard state
    dashboardState.objectCount = totalObjects;
    dashboardState.peopleCount = peopleCount;
    dashboardState.vehicleCount = vehicleCount;
    dashboardState.otherCount = otherCount;
    
    // Calculate average confidence
    if (data.confidence_scores && data.confidence_scores.length > 0) {
        const sum = data.confidence_scores.reduce((a, b) => a + b, 0);
        dashboardState.avgConfidence = sum / data.confidence_scores.length;
    }
    
    // Update UI
    updateObjectCounts(diff);
    updatePerformanceMetrics();
    updateConfidenceMetrics();
    
    // Process any new detection events
    if (diff > 0) {
        simulateDetectionEvents(diff);
    }
}

// Update object count displays
function updateObjectCounts(diff) {
    // Update total count
    objectCountEl.textContent = dashboardState.objectCount;
    
    // Show difference with appropriate color
    objectDiffEl.textContent = diff >= 0 ? `+${diff}` : diff;
    objectDiffEl.className = diff >= 0 ? 'ml-2 text-sm text-green-500' : 'ml-2 text-sm text-red-500';
    
    // Update category counts
    peopleCountEl.textContent = dashboardState.peopleCount;
    vehicleCountEl.textContent = dashboardState.vehicleCount;
    otherCountEl.textContent = dashboardState.otherCount;
    
    // Update progress bars
    const total = dashboardState.objectCount || 1; // Avoid division by zero
    peopleBarEl.style.width = `${(dashboardState.peopleCount / total) * 100}%`;
    vehicleBarEl.style.width = `${(dashboardState.vehicleCount / total) * 100}%`;
    otherBarEl.style.width = `${(dashboardState.otherCount / total) * 100}%`;
}

// Update performance metrics displays
function updatePerformanceMetrics() {
    // Simulate performance metrics if not provided by API
    const currentFps = dashboardState.fps || (20 + Math.random() * 10);
    const currentLatency = dashboardState.latency || (80 + Math.random() * 40);
    
    fpsValueEl.textContent = currentFps.toFixed(1);
    latencyValueEl.innerHTML = `${Math.round(currentLatency)}<span class="text-lg">ms</span>`;
    
    // Update performance bar (higher FPS = better performance)
    const performancePercentage = Math.min(100, (currentFps / 30) * 100);
    performanceBarEl.style.width = `${performancePercentage}%`;
}

// Update confidence metrics
function updateConfidenceMetrics() {
    const confidencePercentage = (dashboardState.avgConfidence * 100).toFixed(1);
    avgConfidenceEl.textContent = `${confidencePercentage}%`;
}

// Update last updated timestamp
function updateLastUpdated() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    lastUpdatedEl.textContent = `${hours}:${minutes}:${seconds}`;
}

// Add detection event to the log
function addDetectionEvent(event) {
    // Clear "waiting for events" message if present
    if (detectionLogEl.children.length === 1 && 
        detectionLogEl.children[0].children[0].colSpan === 4) {
        detectionLogEl.innerHTML = '';
    }
    
    // Create row for new detection
    const row = document.createElement('tr');
    row.className = 'border-t border-gray-700 highlight-row';
    
    // Determine object class color
    let objectColorClass = 'bg-yellow-500 bg-opacity-20 text-yellow-400';
    if (event.object.toLowerCase().includes('person')) {
        objectColorClass = 'bg-blue-500 bg-opacity-20 text-blue-400';
    } else if (['car', 'truck', 'bus', 'motorcycle', 'bicycle'].some(v => event.object.toLowerCase().includes(v))) {
        objectColorClass = 'bg-purple-500 bg-opacity-20 text-purple-400';
    }
    
    // Add row content
    row.innerHTML = `
        <td class="py-3">${event.time}</td>
        <td class="py-3">
            <span class="${objectColorClass} text-xs py-1 px-2 rounded-full">${event.object}</span>
        </td>
        <td class="py-3">${event.confidence}%</td>
        <td class="py-3">${event.location}</td>
    `;
    
    // Add to beginning of table
    detectionLogEl.insertBefore(row, detectionLogEl.firstChild);
    
    // Remove oldest row if more than 5
    if (detectionLogEl.children.length > 5) {
        detectionLogEl.removeChild(detectionLogEl.lastChild);
    }
}

// Simulate detection events
function simulateDetectionEvents(count) {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes}:${seconds}`;
    
    const objectTypes = [];
    
    if (dashboardState.peopleCount > 0) {
        objectTypes.push('Person');
    }
    
    if (dashboardState.vehicleCount > 0) {
        objectTypes.push('Car', 'Truck', 'Bus', 'Motorcycle');
    }
    
    if (dashboardState.otherCount > 0) {
        objectTypes.push('Dog', 'Cat', 'Bird', 'Backpack');
    }
    
    if (objectTypes.length === 0) {
        objectTypes.push('Person', 'Car', 'Dog');
    }
    
    for (let i = 0; i < Math.min(count, 3); i++) {
        const objectType = objectTypes[Math.floor(Math.random() * objectTypes.length)];
        const confidence = 80 + Math.floor(Math.random() * 19); // 80-99%
        
        const x = Math.floor(Math.random() * 384); // Match your video resolution
        const y = Math.floor(Math.random() * 288);
        let location;
        
        if (y < 96) {
            location = 'Top';
        } else if (y > 192) {
            location = 'Bottom';
        } else {
            location = 'Center';
        }
        
        if (x < 128) {
            location += ' left';
        } else if (x > 256) {
            location += ' right';
        } else if (location !== 'Center') {
            location += ' center';
        }
        
        location += ` (${x}, ${y})`;
        
        addDetectionEvent({
            time: timeString,
            object: objectType,
            confidence: confidence,
            location: location
        });
    }
}

// Fallback simulation when API is not available
function simulateFallbackData() {
    if (dashboardState.apiConnected) return;
    
    console.log('Using fallback simulation data (API not available)');
    
    // Simulate object count changes
    if (Math.random() > 0.7) {
        const randomChange = Math.floor(Math.random() * 3) - 1; // -1, 0, or +1
        
        const category = Math.random();
        let peopleChange = 0;
        let vehicleChange = 0;
        let otherChange = 0;
        
        if (category < 0.6) {
            peopleChange = randomChange;
        } else if (category < 0.9) {
            vehicleChange = randomChange;
        } else {
            otherChange = randomChange;
        }
        
        const newPeopleCount = Math.max(0, dashboardState.peopleCount + peopleChange);
        const newVehicleCount = Math.max(0, dashboardState.vehicleCount + vehicleChange);
        const newOtherCount = Math.max(0, dashboardState.otherCount + otherChange);
        const newObjectCount = newPeopleCount + newVehicleCount + newOtherCount;
        
        const diff = newObjectCount - dashboardState.objectCount;
        
        dashboardState.objectCount = newObjectCount;
        dashboardState.peopleCount = newPeopleCount;
        dashboardState.vehicleCount = newVehicleCount;
        dashboardState.otherCount = newOtherCount;
        
        updateObjectCounts(diff);
        
        if (diff > 0) {
            simulateDetectionEvents(diff);
        }
    }
    
    dashboardState.lastUpdated = Date.now();
    updateLastUpdated();
}

// Start the dashboard when the DOM is loaded
document.addEventListener('DOMContentLoaded', initDashboard);