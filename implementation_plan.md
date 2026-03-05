# Geospatial Web Client - Implementation Plan

## Goal Description
Develop an integrated Client-Server based Interoperable GIS system (Web Client) to access and retrieve geospatial data from local and external WMS/WFS servers. The client will be built in the `new` directory, using React + Vite and OpenLayers for mapping. A Node.js + Express backend will act as a proxy to handle CORS issues when querying WMS/WFS servers.

## Proposed Changes

### Backend Proxy Server
The backend service will act as a CORS proxy for the frontend.

#### [NEW] server/index.js
A simple Express app that takes a `url` parameter, performs a GET request using Axios, and returns the response (handles both XML text and binary images for GetMap).

#### [NEW] server/package.json
Holds dependencies (`express`, `axios`, `cors`) and the `npm start` script.

---

### Frontend Web Client
A React application styled nicely using Vanilla CSS, as per the aesthetic requirement.

#### [NEW] client/package.json & vite.config.js
Standard Vite + React setup. Dependencies: `react`, `ol` (OpenLayers), `lucide-react` (for icons).

#### [NEW] client/src/index.css
Modern dark-theme glassmorphism CSS definitions for a responsive layout.

#### [NEW] client/src/App.jsx
The main layout integrating a Sidebar for controls (Server selection, Layers, SRS, BBox, Format, Size), the OpenLayers Map, and the XML Response viewer tabs.

#### [NEW] client/src/utils/wmsParser.js
A utility class to parse `GetCapabilities` XML for WMS and WFS, extracting the values for Layers, SRS, and bounding boxes.

#### [NEW] client/src/components/MapComponent.jsx
The OpenLayers component. It handles adding the OSM base layer, and dynamically loading WMS image layers and WFS vector features on top of each other.

#### [NEW] client/src/components/ControlsPanel.jsx
Form controls allowing users to execute `GetCapabilities`, select parameters from dropdowns, and run `GetMap` or `GetFeature` requests.

#### [NEW] client/src/components/ResponseViewer.jsx
A tabbed view displaying:
1. The raw formatted XML response document.
2. The parsed values.

## Verification Plan

### Automated Tests
1. Verify that the proxy server responds on port 3001.
2. Verify that the Vite development server compiles and serves on port 5173.

### Manual Verification
1. I will ask the user to view the web app at `http://localhost:5173`
2. Test submitting a `GetCapabilities` request to the local Geoserver (`http://localhost:8080/geoserver/wms`).
3. Ensure the XML returns and parses the dropdowns.
4. Render a local layer (`gnr629:urban_areas`) over the map.
5. Render an external layer to confirm CORS proxy success.
