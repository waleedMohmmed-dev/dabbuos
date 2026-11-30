const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const dir = path.join(__dirname, '../public/images/products');

async function optimizeAll() {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.webp'));
  console.log(`Found ${files.length} webp images to optimize in ${dir}.`);

  let totalBefore = 0;
  let totalAfter = 0;

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const beforeStat = fs.statSync(fullPath);
    totalBefore += beforeStat.size;

    const inputBuffer = fs.readFileSync(fullPath);
    const meta = await sharp(inputBuffer).metadata();

    let pipeline = sharp(inputBuffer);
    if (meta.width > 640) {
      pipeline = pipeline.resize(640, null, {
        fit: 'inside',
        withoutEnlargement: true
      });
    }

    const optimizedBuffer = await pipeline
      .webp({ quality: 80, effort: 6 })
      .toBuffer();

    fs.writeFileSync(fullPath, optimizedBuffer);
    const afterStat = fs.statSync(fullPath);
    totalAfter += afterStat.size;

    const pct = (((beforeStat.size - afterStat.size) / beforeStat.size) * 100).toFixed(0);
    console.log(
      `${file.padEnd(28)}: ${(beforeStat.size / 1024).toFixed(1)} KB -> ${(afterStat.size / 1024).toFixed(1)} KB (${pct >= 0 ? '-' : '+'}${Math.abs(pct)}%)`
    );
  }

  console.log('==================================================');
  console.log(`TOTAL BEFORE: ${(totalBefore / 1024 / 1024).toFixed(2)} MB`);
  console.log(`TOTAL AFTER:  ${(totalAfter / 1024 / 1024).toFixed(2)} MB`);
  console.log(`TOTAL SAVED:  ${(((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1)}% reduction!`);
}

optimizeAll().catch(console.error);
