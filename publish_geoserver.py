import urllib.request
import urllib.error
import base64
import json
import logging
import sys
import xml.etree.ElementTree as ET

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')

GEOSERVER_URL = "http://localhost:8080/geoserver/rest"
USER = "admin"
PASS = "geoserver"

def request(method, path, data=None, content_type="application/xml"):
    url = f"{GEOSERVER_URL}{path}"
    req = urllib.request.Request(url, method=method)
    
    auth_str = f"{USER}:{PASS}"
    auth_b64 = base64.b64encode(auth_str.encode('utf-8')).decode('utf-8')
    req.add_header('Authorization', f'Basic {auth_b64}')
    
    if data:
        if isinstance(data, str):
            data = data.encode('utf-8')
        req.add_header('Content-Type', content_type)
        req.data = data
        
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, response.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        if e.code == 409 or e.code == 401 or e.code == 404 or e.code == 400:
            return e.code, e.read().decode('utf-8')
        raise
        
def create_workspace(ws_name, uri):
    logging.info(f"Creating workspace '{ws_name}'...")
    data = f"<workspace><name>{ws_name}</name></workspace>"
    status, _ = request("POST", "/workspaces", data)
    if status == 201:
        logging.info(f"Workspace '{ws_name}' created.")
    elif status == 401:
        logging.error("Unauthorized: Invalid credentials.")
        sys.exit(1)
    elif status == 409 or "already exists" in _:
        logging.info(f"Workspace '{ws_name}' already exists.")
    else:
        logging.error(f"Failed to create workspace '{ws_name}': {status} {_}")

    # Set namespace URI
    ns_data = f"<namespace><prefix>{ws_name}</prefix><uri>{uri}</uri></namespace>"
    status, _ = request("PUT", f"/namespaces/{ws_name}", ns_data)
    if status == 200 or status == 201:
        logging.info(f"Namespace URI '{uri}' configured.")

def create_postgis_store(ws_name, store_name, db_name, db_user, db_pass):
    logging.info(f"Creating PostGIS datastore '{store_name}'...")
    data = f"""<dataStore>
      <name>{store_name}</name>
      <connectionParameters>
        <entry key="host">localhost</entry>
        <entry key="port">5432</entry>
        <entry key="database">{db_name}</entry>
        <entry key="user">{db_user}</entry>
        <entry key="passwd">{db_pass}</entry>
        <entry key="dbtype">postgis</entry>
      </connectionParameters>
    </dataStore>"""
    status, _ = request("POST", f"/workspaces/{ws_name}/datastores", data)
    if status == 201:
        logging.info(f"Datastore '{store_name}' created.")
    elif status == 409 or "already exists" in _:
        logging.info(f"Datastore '{store_name}' already exists.")
    else:
        logging.error(f"Failed to create datastore '{store_name}': {status} {_}")

def publish_vector_layer(ws_name, store_name, table_name):
    logging.info(f"Publishing vector layer '{table_name}'...")
    data = f"<featureType><name>{table_name}</name></featureType>"
    status, _ = request("POST", f"/workspaces/{ws_name}/datastores/{store_name}/featuretypes", data)
    if status == 201:
        logging.info(f"Layer '{table_name}' published.")
    elif status == 409 or "already exists" in _:
        logging.info(f"Layer '{table_name}' already published.")
    else:
        logging.error(f"Failed to publish layer '{table_name}': {status} {_}")
        
def create_geotiff_store(ws_name, store_name, tiff_path):
    logging.info(f"Creating GeoTIFF store '{store_name}'...")
    status, _ = request("PUT", f"/workspaces/{ws_name}/coveragestores/{store_name}/external.geotiff", data=tiff_path, content_type="text/plain")
    if status == 201 or status == 200:
        logging.info(f"GeoTIFF store '{store_name}' created via external file.")
    elif status == 409:
        logging.info(f"GeoTIFF store '{store_name}' already exists.")
    else:
        logging.error(f"Failed to create GeoTIFF store '{store_name}': {status} {_}")

def main():
    logging.info("Checking GeoServer connection...")
    try:
        request("GET", "/workspaces")
    except Exception as e:
        logging.error(f"Could not connect to GeoServer. Is it running on {GEOSERVER_URL}? Error: {e}")
        sys.exit(1)

    # 1. Create Workspace
    ws_name = "gnr629"
    namespace_uri = "http://gnr629.iitb.ac.in"
    create_workspace(ws_name, namespace_uri)
    
    # 2. Connect GeoServer to PostGIS
    store_name = "postgis_gnr629"
    db_name = "gnr629_project"
    db_user = "gnr_user"
    db_pass = "gnr629pass"
    create_postgis_store(ws_name, store_name, db_name, db_user, db_pass)
    
    # Publish tables
    tables = [
        "admin_countries",
        "admin_states",
        "populated_places",
        "urban_areas",
        "roads",
        "custom_poi"
    ]
    for table in tables:
        publish_vector_layer(ws_name, store_name, table)
        
    # 3. Add Raster Layer (DEM)
    tiff_store = "srtm_dem"
    # From steps md: file:///home/mradul/Desktop/acads/Sem06/GNR629/project/data/srtm_dem/srtm_54_08.tif
    # Wait, where does the user have it?
    # e:\sem6\GNR629\project 1\new\data\srtm_dem\srtm_54_08.tif
    tiff_path = r"file:///e:/sem6/GNR629/project 1/new/data/srtm_dem/srtm_54_08.tif"
    tiff_path = tiff_path.replace(" ", "%20")
    create_geotiff_store(ws_name, tiff_store, tiff_path)
    
    logging.info("Done! Verification available in GeoServer UI.")

if __name__ == "__main__":
    main()
