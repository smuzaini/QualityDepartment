# VSSA - Video Stream Surveillance Analytics Dashboard

This is the frontend component of the VSSA system, a real-time AI-powered video stream analysis platform.

## Features

- **Live Video Stream Display**: Embedded WebRTC stream from MediaMTX
- **Real-time Analytics Dashboard**: 
  - Object detection counts
  - Performance metrics (FPS & latency)
  - Model information
  - Stream details
- **Detection Event Log**: Shows recent object detections with timestamps
- **Responsive Design**: Works on desktop and mobile devices

## Setup

1. Place these files in the `web-test` directory of your project
2. Make sure the NGINX container is running:
   ```
   docker-compose up -d web-server
   ```
3. Access the dashboard at: http://localhost:8080

## File Structure

- `index.html` - Main HTML structure
- `styles.css` - CSS styling and animations
- `app.js` - Dashboard functionality and simulated data

## Customization

### Changing the Stream Source

Edit the iframe src in `index.html`:

```html


```

### Connecting to Real Data

The current implementation uses simulated data in `app.js`. To connect to real data:

1. Replace the `simulateUpdates()` function with API calls to your backend
2. Implement WebSocket or polling to get real-time updates from your AI worker

## Next Steps

- [ ] Add authentication for secure access
- [ ] Implement WebSocket connection to AI worker for real-time data
- [ ] Add historical data graphs and analytics
- [ ] Create camera/stream selection functionality
- [ ] Add alert configuration for specific object detection events
