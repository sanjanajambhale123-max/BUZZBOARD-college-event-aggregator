const express = require('express');
const path = require('path');
const app = express();
const PORT = 8080;

app.use(express.static('.'));
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`BUZZBOARD running at:`);
    console.log(`Local: http://localhost:${PORT}`);
    console.log(`Network: http://YOUR_IP:${PORT}`);
});