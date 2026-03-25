import fs from 'fs';
import path from 'path';

const dirs = ['playwright-report', 'test-results'];

dirs.forEach(dir => {
  const dirPath = path.join(process.cwd(), dir);
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
    console.log(`[v0] Removed directory: ${dir}`);
  }
});

console.log('[v0] Cleanup complete');
