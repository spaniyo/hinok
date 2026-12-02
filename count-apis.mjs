import fs from 'fs';
import path from 'path';

const routesDir = './server/src/routes';
const files = fs.readdirSync(routesDir).filter((f) => f.endsWith('.js'));
let total = 0;
const report = {};

for (const f of files) {
  const code = fs.readFileSync(path.join(routesDir, f), 'utf8');
  const matches = [...code.matchAll(/router\.(get|post|put|delete|patch)\(['"]([^'"]+)['"]/g)];
  const mod = f.replace('.js', '');
  report[mod] = matches.map((m) => ({
    method: m[1].toUpperCase(),
    route: `/api/${mod}${m[2] === '/' ? '' : m[2]}`,
  }));
  total += matches.length;
}

console.log(`TOTAL ENDPOINTS: ${total}\n`);
for (const [mod, endpoints] of Object.entries(report)) {
  console.log(`📁 Module: ${mod.toUpperCase()} (${endpoints.length} endpoints)`);
  for (const ep of endpoints) {
    console.log(`   ${ep.method.padEnd(6)} ${ep.route}`);
  }
  console.log('');
}
