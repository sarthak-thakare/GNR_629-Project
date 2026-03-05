# Project Handoff: GNR629 Project 1

This document summarizes the progress made so far on **GNR629: Geospatial Standards, Interoperability and Knowledge Discovery (Project 1)** and outlines what needs to be done next.

## 🟢 What Has Been Completed (Database & Server Setup)

The foundational spatial database and GeoServer configurations have been successfully completed locally.

1. **PostgreSQL + PostGIS Setup**:
   - Database `gnr629_project` created with the `postgis` & `postgis_raster` extensions.
   - User `gnr_user` (password: `gnr629pass`) granted privileges.

2. **Data Acquisition & Import**:
   - **Vector Data (Natural Earth)**: Downloaded and imported Admin Countries, States, Populated Places, Urban Areas, and Roads into PostGIS.
   - **Custom Layer**: Created `custom_poi` table from a CSV (Points of Interest in Mumbai) and populated it with `ST_MakePoint` geometries.
   - **Raster Data**: Downloaded SRTM DEM (90m, Tile 54_08 for Western India) as a GeoTIFF.
   - *All spatial data was assigned and verified to use `EPSG:4326` (WGS 84).*

3. **GeoServer Publishing**:
   - Workspace `gnr629` (`http://gnr629.iitb.ac.in`) created.
   - **PostGIS Vector Store** connected and 6 layers published (`admin_countries`, `admin_states`, `populated_places`, `urban_areas`, `roads`, `custom_poi`).
   - **GeoTIFF Raster Store** created and `srtm_54_08` layer published.
   - **Fixes Applied**: The native and LatLon bounding boxes for all 7 layers were explicitly calculated and updated via the REST API to fix an issue where the OpenLayers preview was rendering an empty map.

**Verification Status**: All layers are viewable via GeoServer's Layer Preview (OpenLayers).

---

## 🟡 What Is Left (Client/Server Implementation)

The next step is to fulfil the core requirement of the PDF assignment: **Develop a Web Client to access and retrieve geospatial data from a WMS/WFS Server.**

The implementation plan ([implementation_plan.md](./implementation_plan.md)) outlines building this inside the current directory (`e:\sem6\GNR629\project 1\new`). 

Here are the pending tasks for the teammate:

1. **Build the Node.js/Express Proxy Backend** (`new/server`):
   - Create an Express server (e.g., on port 3001).
   - Implement a generic `GET /proxy?url=...` endpoint using `axios` to fetch data from GeoServer (or external servers like Bhuvan) and return it to the frontend.
   - This proxy is essential to circumvent strict CORS policies on external WMS servers.

2. **Build the React + Vite Frontend** (`new/client`):
   - Initialize the Vite React app.
   - **UI Design**: Implement a modern, visually appealing UI (dark glassmorphism theme suggested) using Vanilla CSS.
   - **Map Component**: Integrate `OpenLayers` to render an OpenStreetMap base layer alongside stacked WMS/WFS layers.
   - **Control Panel**: Add forms and dropdowns to allow users to build WMS/WFS/WCS requests (select Service, Layer, SRS, BBox, Format, etc.).
   - **XML Parsing**: Implement pure JS DOMParser logic (e.g., in a `utils/wmsParser.js` file) to ingest `GetCapabilities` XML responses and populate the dropdowns.
   - **Response Viewer**: Build a split-pane or tabbed view showing the raw formatted XML from the server next to the parsed values.

### How to Get Started Next Time
1. Ensure your local PostgreSQL is running.
2. Ensure your local GeoServer is running (typically from `startup.bat` via Tomcat or the standalone binary).
3. Review the `implementation_plan.md` artifact to guide the scaffolding of the client and proxy directories.
