# Video Player Module

## Overview
This is a custom video player implementation designed to handle ad-supported video streaming with support for VAST tags, DFP (Google Ad Manager) integration, and comprehensive tracking capabilities.

## Files

### player.js
The main player module containing:
- Video initialization and configuration
- VAST tag support for video advertisements
- DFP (Google Ad Manager) integration
- Viewability tracking and event logging
- Device-specific configuration (mobile vs desktop)
- Adblock detection
- Tab activity detection for optimization

## Features

- **VAST Support**: Compatible with VAST (Video Ad Serving Template) tags for flexible ad serving
- **DFP Integration**: Seamless integration with Google Ad Manager (DFP)
- **Cross-Device Support**: Mobile and desktop specific configurations
- **Event Tracking**: Comprehensive event logging system with tracking callbacks
- **Viewability Monitoring**: Built-in viewability detection and reporting
- **Adblock Detection**: Detects if users have ad blockers enabled
- **Performance Optimization**: Tab activity detection to optimize resource usage

## Configuration

The player accepts configuration through multiple channels:
- Device-specific settings (mobile vs desktop)
- VAST tags for ad serving
- DFP integration settings
- Custom aesthetic and player settings
- Event callback functions for tracking

## Integration

To initialize the player:
```javascript
init_vdo(adUnitData, videoElement, utilities, rootElement)
```

### Parameters:
- **adUnitData**: Ad unit configuration including domain, unit ID, VAST tags
- **videoElement**: Video element reference
- **utilities**: Utility functions and DOM/window references
- **rootElement**: Parent container element

## Events

The player supports tracking events including:
- `pInit` - Player initialization
- Additional events through the tracking callback function (`tevt`)

## Dependencies

- VAST-compatible ad network
- Google Ad Manager (DFP) - optional
- Prebid.js - for header bidding support

## Browser Support

- Modern browsers with HTML5 video support
- Mobile and desktop environments

## Notes

- The player includes logic to detect and work with various ad container configurations
- Supports both standard and 1x1 ad unit configurations
- Includes fallback mechanisms for ad blocker scenarios
