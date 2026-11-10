const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const viewName = process.argv[2] || 'helveticat';
const envPath = path.join(repoRoot, 'build-settings.env');

const viewConfigs = {
  helveticat: {
    INST_ID: '41SNL_51_INST',
    VIEW_ID: 'helveticat_nde',
    ASSET_BASE_URL: '/nde/custom/41SNL_51_INST-helveticat_nde',
    ENABLE_METAGRID: 'true',
    ENABLE_EXTERNAL_SEARCH: 'true',
    ADDON_NAME: 'helveticat'
  },
  swissbook: {
    INST_ID: '41SNL_51_INST',
    VIEW_ID: 'swissbook_nde',
    ASSET_BASE_URL: '/nde/custom/41SNL_51_INST-swissbook_nde',
    ENABLE_METAGRID: 'true',
    ENABLE_EXTERNAL_SEARCH: 'false',
    ADDON_NAME: 'swissbook'
  },
  music: {
    INST_ID: '41SNL_51_INST',
    VIEW_ID: 'music_nde',
    ASSET_BASE_URL: '/nde/custom/41SNL_51_INST-music_nde',
    ENABLE_METAGRID: 'true',
    ENABLE_EXTERNAL_SEARCH: 'false',
    ADDON_NAME: 'music'
  },
  helveticall: {
    INST_ID: '41SNL_51_INST',
    VIEW_ID: 'helveticall_nde',
    ASSET_BASE_URL: '/nde/custom/41SNL_51_INST-helveticall_nde',
    ENABLE_METAGRID: 'true',
    ENABLE_EXTERNAL_SEARCH: 'true',
    ADDON_NAME: 'helveticall'
  },
  bsg: {
    INST_ID: '41SNL_54_INST',
    VIEW_ID: 'bsg_nde',
    ASSET_BASE_URL: '/nde/custom/41SNL_54_INST-bsg_nde',
    ENABLE_METAGRID: 'true',
    ENABLE_EXTERNAL_SEARCH: 'true',
    ADDON_NAME: 'bsg'
  },
  posters: {
    INST_ID: '41SNL_53_INST',
    VIEW_ID: 'posters_nde',
    ASSET_BASE_URL: '/nde/custom/41SNL_53_INST-posters_nde',
    ENABLE_METAGRID: 'false',
    ENABLE_EXTERNAL_SEARCH: 'false',
    ADDON_NAME: 'posters'
  }
};

if (!viewConfigs[viewName]) {
  console.error(`Unknown view: ${viewName}. Available: ${Object.keys(viewConfigs).join(', ')}`);
  process.exit(1);
}

const config = viewConfigs[viewName];
const lines = Object.entries(config)
  .map(([key, value]) => `${key}=${value}`)
  .join('\n') + '\n';

fs.writeFileSync(envPath, lines);
console.log(`Wrote build settings for view: ${viewName}`);
console.log(lines);

const build = spawnSync('npm', ['run', 'build'], {
  cwd: repoRoot,
  stdio: 'inherit',
  shell: true
});

if (build.status !== 0) {
  process.exit(build.status || 1);
}

console.log(`Build completed for view: ${viewName}`);
