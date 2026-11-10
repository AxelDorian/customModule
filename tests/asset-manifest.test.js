const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('collectManifestFromDirectory returns sorted relative paths and ignores stale manifests', async (t) => {
  const { collectManifestFromDirectory, normalizeManifestPath } = await import('../proxy/proxy-utils.mjs');
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-manifest-'));
  t.after(() => fs.rmSync(tempRoot, { recursive: true, force: true }));

  const outputRoot = path.join(tempRoot, 'dist', 'custom-module');
  fs.mkdirSync(path.join(outputRoot, 'assets', 'images', 'icons'), { recursive: true });

  const files = [
    'remoteEntry.js',
    'assets/custom.css',
    'assets/images/logo.svg',
    'assets/images/icons/test.svg',
    'asset-manifest.json',
  ];

  for (const relativePath of files) {
    const fullPath = path.join(outputRoot, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, 'content');
  }

  const manifest = collectManifestFromDirectory(outputRoot);
  const secondManifest = collectManifestFromDirectory(outputRoot);
  assert.deepEqual(manifest, secondManifest);
  assert.deepEqual(manifest.files.sort(), [
    'assets/custom.css',
    'assets/images/icons/test.svg',
    'assets/images/logo.svg',
    'remoteEntry.js',
  ]);
  assert.deepEqual(manifest.directories.sort(), [
    'assets',
    'assets/images',
    'assets/images/icons',
  ]);
  assert.equal(normalizeManifestPath(path.join(outputRoot, 'assets', 'images', 'logo.svg'), outputRoot), 'assets/images/logo.svg');
});

test('deepMerge unions files and directories from remote and local manifests', async () => {
  const { deepMerge } = await import('../proxy/proxy-utils.mjs');

  const targetManifest = {
    files: ['assets/landingpage/icon1.svg', 'assets/landingpage/search.svg'],
    directories: ['assets/landingpage'],
  };
  const localManifest = {
    files: ['main.js', 'styles.css'],
    directories: ['assets'],
  };

  const merged = deepMerge(targetManifest, localManifest);

  assert.deepEqual(merged.files, [
    'assets/landingpage/icon1.svg',
    'assets/landingpage/search.svg',
    'main.js',
    'styles.css',
  ]);
  assert.deepEqual(merged.directories, ['assets/landingpage', 'assets']);
});

test('collectManifestFromDirectory returns an empty manifest when the output directory is missing', async () => {
  const { collectManifestFromDirectory } = await import('../proxy/proxy-utils.mjs');
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-manifest-missing-'));

  try {
    const missingRoot = path.join(tempRoot, 'missing-output');
    assert.deepEqual(collectManifestFromDirectory(missingRoot), { files: [], directories: [] });
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});
