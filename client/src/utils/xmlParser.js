/**
 * Parses XML responses from WMS/WFS/WCS GetCapabilities
 */
export const xmlParser = {
    parseCapabilities: (xmlString, serviceType) => {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlString, "application/xml");

            // Check for parse errors
            if (xmlDoc.getElementsByTagName("parsererror").length > 0) {
                throw new Error("Invalid XML document");
            }

            if (serviceType === 'WMS') {
                return parseWMS(xmlDoc);
            } else if (serviceType === 'WFS') {
                return parseWFS(xmlDoc);
            } else if (serviceType === 'WCS') {
                return parseWCS(xmlDoc);
            }
            return { raw: xmlString };
        } catch (error) {
            console.error("XML Parsing Error:", error);
            return { error: error.message };
        }
    }
};

const parseWMS = (xmlDoc) => {
    const result = {
        layers: [],
        formats: [],
        srs: [],
    };

    // Parse Layers
    const layers = xmlDoc.querySelectorAll("Layer > Name");
    layers.forEach(l => {
        if (l.textContent && !result.layers.includes(l.textContent)) {
            result.layers.push(l.textContent);
        }
    });

    // Parse Formats (from GetMap)
    const getMapFormats = xmlDoc.querySelectorAll("GetMap > Format");
    getMapFormats.forEach(f => {
        if (f.textContent && !result.formats.includes(f.textContent)) {
            result.formats.push(f.textContent);
        }
    });

    // Parse SRS / CRS
    const crsList = xmlDoc.querySelectorAll("Layer > CRS, Layer > SRS");
    crsList.forEach(c => {
        if (c.textContent && !result.srs.includes(c.textContent)) {
            result.srs.push(c.textContent);
        }
    });

    // Native Bbox for first layer as hint
    const bboxNode = xmlDoc.querySelector("BoundingBox, LatLonBoundingBox, EX_GeographicBoundingBox");
    if (bboxNode) {
        if (bboxNode.tagName === 'EX_GeographicBoundingBox') {
            result.bbox = [
                parseFloat(bboxNode.querySelector("westBoundLongitude")?.textContent || -180),
                parseFloat(bboxNode.querySelector("southBoundLatitude")?.textContent || -90),
                parseFloat(bboxNode.querySelector("eastBoundLongitude")?.textContent || 180),
                parseFloat(bboxNode.querySelector("northBoundLatitude")?.textContent || 90)
            ];
        } else {
            result.bbox = [
                parseFloat(bboxNode.getAttribute("minx") || -180),
                parseFloat(bboxNode.getAttribute("miny") || -90),
                parseFloat(bboxNode.getAttribute("maxx") || 180),
                parseFloat(bboxNode.getAttribute("maxy") || 90)
            ];
        }
    }

    return result;
};

const parseWFS = (xmlDoc) => {
    const result = {
        featureTypes: [],
        formats: []
    };

    const features = xmlDoc.querySelectorAll("FeatureType > Name");
    features.forEach(f => {
        if (f.textContent && !result.featureTypes.includes(f.textContent)) {
            result.featureTypes.push(f.textContent);
        }
    });

    const outputFormats = xmlDoc.querySelectorAll("GetFeature > ResultFormat > *");
    // Depending on WFS version, output formats are listed differently
    if (outputFormats.length > 0) {
        outputFormats.forEach(f => result.formats.push(f.tagName));
    } else {
        const formats = xmlDoc.querySelectorAll("Operation[name='GetFeature'] Parameter[name='outputFormat'] Value");
        formats.forEach(f => result.formats.push(f.textContent));
    }

    return result;
};

const parseWCS = (xmlDoc) => {
    const result = {
        coverages: [],
        formats: []
    };

    const coverages = xmlDoc.querySelectorAll("CoverageOfferingBrief > name, CoverageSummary > CoverageId");
    coverages.forEach(c => {
        if (c.textContent) result.coverages.push(c.textContent);
    });

    return result;
};
