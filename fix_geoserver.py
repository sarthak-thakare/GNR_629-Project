import urllib.request
import urllib.error
import base64
import logging

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')

GEOSERVER_URL = "http://localhost:8080/geoserver/rest"
USER = "admin"
PASS = "geoserver"
WORKSPACE = "gnr629"
DATASTORE = "postgis_gnr629"
COVERAGESTORE = "srtm_dem"

def request(method, path, data=None, content_type="application/xml"):
    url = f"{GEOSERVER_URL}{path}"
    req = urllib.request.Request(url, method=method)
    auth_b64 = base64.b64encode(f"{USER}:{PASS}".encode()).decode()
    req.add_header('Authorization', f'Basic {auth_b64}')
    if data:
        req.add_header('Content-Type', content_type)
        req.data = data.encode()
    try:
        with urllib.request.urlopen(req) as res: return res.status, res.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()

def fix_vector_layer(layer):
    xml_data = f"""
    <featureType>
      <name>{layer}</name>
      <nativeCRS>EPSG:4326</nativeCRS>
      <srs>EPSG:4326</srs>
      <enabled>true</enabled>
      <projectionPolicy>FORCE_DECLARED</projectionPolicy>
    </featureType>"""
    status, res = request("PUT", f"/workspaces/{WORKSPACE}/datastores/{DATASTORE}/featuretypes/{layer}", xml_data)
    logging.info(f"Vector {layer}: {status}")
    
    # Recalculate BBoxes
    calc_data = f"""
    <featureType>
      <name>{layer}</name>
    </featureType>"""
    request("PUT", f"/workspaces/{WORKSPACE}/datastores/{DATASTORE}/featuretypes/{layer}?recalculate=nativebbox,latlonbbox", calc_data)

def fix_raster_layer(layer):
    xml_data = f"""
    <coverage>
      <name>{layer}</name>
      <nativeCRS>EPSG:4326</nativeCRS>
      <srs>EPSG:4326</srs>
      <enabled>true</enabled>
      <projectionPolicy>FORCE_DECLARED</projectionPolicy>
    </coverage>"""
    status, res = request("PUT", f"/workspaces/{WORKSPACE}/coveragestores/{COVERAGESTORE}/coverages/{layer}", xml_data)
    logging.info(f"Raster {layer}: {status}")
    
    # Recalculate BBoxes
    calc_data = f"""
    <coverage>
      <name>{layer}</name>
    </coverage>"""
    request("PUT", f"/workspaces/{WORKSPACE}/coveragestores/{COVERAGESTORE}/coverages/{layer}?recalculate=nativebbox,latlonbbox", calc_data)

def main():
    vectors = ["admin_countries", "admin_states", "populated_places", "urban_areas", "roads", "custom_poi"]
    for v in vectors: fix_vector_layer(v)
    fix_raster_layer("srtm_54_08")

if __name__ == "__main__": main()
