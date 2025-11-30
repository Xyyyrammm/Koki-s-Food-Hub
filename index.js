const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Serve frontend files
app.use(express.static('public'));

// Parse JSON from frontend
app.use(express.json());

// Route to save data
app.post('/save', (req, res) => {
    const data = req.body;
    const file = 'data.json';
    let json = [];
    if (fs.existsSync(file)) {
        json = JSON.parse(fs.readFileSync(file));
    }
    json.push(data);
    fs.writeFileSync(file, JSON.stringify(json, null, 2));
    res.sendStatus(200);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
