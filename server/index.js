const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors()); // Allow all origins for dev

// Proxy endpoint
app.get('/proxy', async (req, res) => {
    const targetUrl = req.query.url;
    if (!targetUrl) {
        return res.status(400).send('Missing url parameter');
    }

    try {
        console.log(`Proxying request to: ${targetUrl}`);

        // Handle image requests (GetMap) differently than XML (GetCapabilities/GetFeature)
        const isImage = targetUrl.toLowerCase().includes('format=image');

        const response = await axios({
            method: 'get',
            url: targetUrl,
            responseType: isImage ? 'arraybuffer' : 'text',
        });

        const contentType = response.headers['content-type'];
        if (contentType) {
            res.setHeader('Content-Type', contentType);
        }

        res.send(response.data);

    } catch (error) {
        console.error('Proxy Error:', error.message);
        if (error.response) {
            res.status(error.response.status).send(error.response.data);
        } else {
            res.status(500).send('Internal Server Error while proxying request');
        }
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`CORS Proxy Server running on http://localhost:${PORT}`);
});
