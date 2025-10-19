const fs = require('fs');
const https = require('https');
const path = require('path');

const modelsDir = path.join(__dirname, '../public/models');
const baseUrl = 'https://github.com/justadudewhohacks/face-api.js/raw/master/weights';

const models = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1'
];

if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
}

models.forEach(model => {
  const file = fs.createWriteStream(path.join(modelsDir, model));
  https.get(`${baseUrl}/${model}`, response => {
    response.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log(`Downloaded ${model}`);
    });
  }).on('error', err => {
    fs.unlink(path.join(modelsDir, model));
    console.error(`Error downloading ${model}:`, err.message);
  });
});