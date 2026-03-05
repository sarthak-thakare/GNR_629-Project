import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import ImageLayer from 'ol/layer/Image';
import ImageWMS from 'ol/source/ImageWMS';
import { Layers } from 'lucide-react';

const MapComponent = ({ wmsLayers }) => {
    const mapElement = useRef();
    const mapRef = useRef(null);
    const [olLayers, setOlLayers] = useState([]);

    useEffect(() => {
        if (!mapRef.current) {
            const initialMap = new Map({
                target: mapElement.current,
                layers: [
                    new TileLayer({
                        source: new OSM(),
                        title: 'OSM Base Map'
                    })
                ],
                view: new View({
                    center: [8131599, 2186715], // Approximate center of India in EPSG:3857
                    zoom: 5
                })
            });
            mapRef.current = initialMap;
        }

        // Add WMS Layers requested by App
        if (wmsLayers && mapRef.current) {
            const currentLayers = mapRef.current.getLayers().getArray();

            // Remove old WMS layers not in the list (except OSM)
            currentLayers.slice(1).forEach(layer => mapRef.current.removeLayer(layer));

            wmsLayers.forEach((wmsConf, idx) => {
                const wmsSource = new ImageWMS({
                    url: wmsConf.url,
                    params: {
                        'LAYERS': wmsConf.layer,
                        'SRS': wmsConf.srs,
                        'FORMAT': wmsConf.format,
                        'BBOX': wmsConf.bbox
                    },
                    ratio: 1,
                    serverType: 'geoserver',
                    crossOrigin: 'anonymous'
                });

                const wmsLayer = new ImageLayer({
                    source: wmsSource,
                    title: wmsConf.layer,
                    zIndex: idx + 1
                });

                mapRef.current.addLayer(wmsLayer);
            });

            // If a new layer was added, fly to its bbox
            if (wmsLayers.length > 0) {
                const last = wmsLayers[wmsLayers.length - 1];
                if (last.bboxArray && last.srs === 'EPSG:4326') {
                    // Coordinates usually provided in Lon/Lat natively, transform them if projecting to 3857
                    const extent = last.bboxArray;
                    import('ol/proj').then(({ transformExtent }) => {
                        const projExtent = transformExtent(extent, 'EPSG:4326', 'EPSG:3857');
                        mapRef.current.getView().fit(projExtent, { padding: [50, 50, 50, 50], duration: 1000 });
                    });
                }
            }

            setOlLayers([...wmsLayers]);
        }

        return () => { };
    }, [wmsLayers]);

    return (
        <div className="map-container">
            <div ref={mapElement} className="map-view" />

            {olLayers.length > 0 && (
                <div className="layer-manager">
                    <div className="layer-manager-header">
                        <Layers size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                        Active WMS Layers
                    </div>
                    <div className="layer-list">
                        {olLayers.map((l, i) => (
                            <div key={i} className="layer-item">
                                <span className="layer-item-title" title={l.layer}>{l.layer}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MapComponent;
