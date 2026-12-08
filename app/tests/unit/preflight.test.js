import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('preflight: package.json dan DENAH_3D.json tersedia dan valid', () => {
  const pkgPath = path.resolve('package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  assert.equal(pkg.name, 'greenhouse-iot-sekolah');
  assert.ok(pkg.dependencies.three);

  const denahPath = path.resolve('../Greenhouse_IoT_Starter_v0.1/assets/DENAH_3D.json');
  const denah = JSON.parse(fs.readFileSync(denahPath, 'utf8'));
  assert.equal(denah.beds.length, 2);
  assert.equal(denah.camera.focus_ready_ms, 1550);
});
