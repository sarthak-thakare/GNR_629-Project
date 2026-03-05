import React, { useState } from 'react';
import { Search, Map as MapIcon, Database, Check } from 'lucide-react';
import MapComponent from './components/MapComponent';
import { xmlParser } from './utils/xmlParser';

function App() {
  const [service, setService] = useState('WMS');
  const [url, setUrl] = useState('http://localhost:8080/geoserver/wms');

  // Capabilities State
  const [xmlRaw, setXmlRaw] = useState('');
  const [parsed, setParsed] = useState({ layers: [], formats: [], srs: [], bbox: [] });

  // Form State
  const [selectedLayer, setSelectedLayer] = useState('');
  const [selectedSrs, setSelectedSrs] = useState('EPSG:4326');
  const [selectedFormat, setSelectedFormat] = useState('image/png');
  const [bboxInput, setBboxInput] = useState('');

  // Map Layers
  const [wmsLayers, setWmsLayers] = useState([]);

  const fetchCapabilities = async () => {
    try {
      setXmlRaw('Fetching...');

      // Allow Vercel to override the proxy URL via VITE_PROXY_URL
      const proxyBaseUrl = import.meta.env.VITE_PROXY_URL || 'http://localhost:3001/proxy';

      const queryUrl = `${url}?service=${service}&version=1.1.1&request=GetCapabilities`;
      const proxyUrl = `${proxyBaseUrl}?url=${encodeURIComponent(queryUrl)}`;

      const res = await fetch(proxyUrl);
      const text = await res.text();
      setXmlRaw(text);

      const result = xmlParser.parseCapabilities(text, service);
      if (!result.error) {
        setParsed(result);
        if (result.layers?.length > 0) setSelectedLayer(result.layers[0]);
        if (result.formats?.length > 0) setSelectedFormat(result.formats[0]);
        if (result.srs?.length > 0) setSelectedSrs('EPSG:4326');
        if (result.bbox) setBboxInput(result.bbox.join(','));
      } else {
        setParsed({ layers: [], formats: [], srs: [], bbox: [], error: result.error });
      }
    } catch (error) {
      setXmlRaw(`Error fetching capabilities: ${error.message}`);
    }
  };

  const addLayerToMap = () => {
    if (!selectedLayer || !bboxInput) {
      alert("Please select a layer and ensure BBOX is populated.");
      return;
    }

    const proxyBaseUrl = import.meta.env.VITE_PROXY_URL || 'http://localhost:3001/proxy';
    const wmsBase = `${proxyBaseUrl}?url=${encodeURIComponent(url)}`;

    const layerConf = {
      url: wmsBase,
      layer: selectedLayer,
      srs: selectedSrs,
      format: selectedFormat,
      bbox: bboxInput,
      bboxArray: bboxInput.split(',').map(Number)
    };

    setWmsLayers([...wmsLayers, layerConf]);
  };

  return (
    <div className="main-layout" style={{ flexDirection: 'column', height: '100vh' }}>
      {/* Top Navbar */}
      <div className="navbar">
        <MapIcon color="var(--primary)" />
        <h1>GeoSpatial Web Client (GNR629 Project 1)</h1>
      </div>

      <div className="main-layout">
        {/* Left Sidebar */}
        <div className="sidebar">
          <div className="tabs">
            <button className={`tab-btn ${service === 'WMS' ? 'active' : ''}`} onClick={() => setService('WMS')}>WMS</button>
            <button className={`tab-btn ${service === 'WFS' ? 'active' : ''}`} onClick={() => setService('WFS')}>WFS</button>
            <button className={`tab-btn ${service === 'WCS' ? 'active' : ''}`} onClick={() => setService('WCS')}>WCS</button>
          </div>

          <div className="control-panel">
            <div className="form-group">
              <label>Server URL</label>
              <input
                className="form-control"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <button className="btn" onClick={fetchCapabilities}>
              <Search size={16} /> Get Capabilities
            </button>

            <hr style={{ borderColor: 'var(--border-color)', margin: '15px 0' }} />

            <div className="form-group">
              <label>Layer / FeatureType</label>
              <select className="form-control" value={selectedLayer} onChange={(e) => setSelectedLayer(e.target.value)}>
                {parsed.layers?.map((l, i) => <option key={i} value={l}>{l}</option>)}
                {parsed.featureTypes?.map((l, i) => <option key={i} value={l}>{l}</option>)}
                {parsed.coverages?.map((l, i) => <option key={i} value={l}>{l}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>SRS / CRS</label>
              <select className="form-control" value={selectedSrs} onChange={(e) => setSelectedSrs(e.target.value)}>
                <option value="EPSG:4326">EPSG:4326</option>
                <option value="EPSG:3857">EPSG:3857</option>
                {parsed.srs?.map((s, i) => <option key={i} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Format</label>
              <select className="form-control" value={selectedFormat} onChange={(e) => setSelectedFormat(e.target.value)}>
                <option value="image/png">image/png</option>
                <option value="image/jpeg">image/jpeg</option>
                {parsed.formats?.map((f, i) => <option key={i} value={f}>{f}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Bounding Box (minX, minY, maxX, maxY)</label>
              <input
                className="form-control"
                value={bboxInput}
                onChange={(e) => setBboxInput(e.target.value)}
                placeholder="-180,-90,180,90"
              />
            </div>

            <button className="btn btn-secondary" onClick={addLayerToMap} style={{ background: 'linear-gradient(to right, #10b981, #059669)', color: 'white' }}>
              <Database size={16} /> Add to Map (GetMap)
            </button>
          </div>

          {/* Parser Info */}
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
              <Check size={14} style={{ verticalAlign: 'middle' }} /> Parsed XML summary
            </div>
            <p style={{ fontSize: '0.8rem' }}>Layers found: {parsed.layers?.length || parsed.featureTypes?.length || 0}</p>
            <p style={{ fontSize: '0.8rem' }}>Formats found: {parsed.formats?.length || 0}</p>
          </div>
        </div>

        {/* Right Side (Map + XML Viewer) */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <MapComponent wmsLayers={wmsLayers} />

          <div className="xml-panel">
            <div className="xml-tabs" style={{ padding: '10px 15px', fontWeight: '600', fontSize: '0.9rem' }}>
              Raw XML Response (GetCapabilities)
            </div>
            <div className="xml-content">
              {xmlRaw || '// No response yet. Click "Get Capabilities" on the left.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
