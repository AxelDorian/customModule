const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const { shouldExcludeHeaderHtml } = require('./scripts/package-utils');
require('dotenv').config({ path: './build-settings.env' });

const distPath = path.join(__dirname, 'dist', 'custom-module');
const targetPath = path.join(__dirname, 'dist', `${process.env.INST_ID}-${process.env.VIEW_ID}`);
const zipPath = path.join(__dirname, 'dist', `${process.env.INST_ID}-${process.env.VIEW_ID}.zip`);
const viewAssetDirectories = ['bsg', 'helveticall', 'helveticat', 'music', 'posters', 'swissbook'];

function removeDirectory(directory, callback) {
    fs.rm(directory, { recursive: true, force: true }, callback);
}

function renameAndArchive() {
    fs.rename(distPath, targetPath, (err) => {
        if (err) throw err;
        console.log(`Renamed directory to ${targetPath}`);

        const output = fs.createWriteStream(zipPath);
        const archive = archiver('zip', { zlib: { level: 9 } });

        output.on('close', () => {
            console.log(`Archive completed: ${archive.pointer()} total bytes`);
            console.log(`Zip file created at: ${zipPath}`);
            console.log('Please upload the zip file to Alma BO custom package section to deploy your custom module.');
        });

        archive.on('warning', (err) => {
            if (err.code === 'ENOENT') {
                console.log('Warning:', err);
            } else {
                throw err;
            }
        });

        archive.on('error', (err) => {
            throw err;
        });

        archive.pipe(output);
        const excludedViewAssets = viewAssetDirectories
            .filter((view) => view !== process.env.ADDON_NAME)
            .map((view) => `assets/${view}`);
        const selectedViewAssets = `assets/${process.env.ADDON_NAME}`;
        archive.directory(targetPath, path.basename(targetPath), (entry) => {
            let entryPath = entry.name.split(path.sep).join('/');
            const entryName = path.basename(entryPath).toLowerCase();
            const isLoadingAnimation = entryPath.toLowerCase() ===
                `${selectedViewAssets}/images/loadinganimations/loadinganimationjson.json`.toLowerCase();
            if (
                entryName === '.gitkeep' ||
                (path.extname(entryName) === '.json' && !isLoadingAnimation) ||
                shouldExcludeHeaderHtml(entryName, process.env.ADDON_NAME)
            ) {
                return false;
            }
            if (excludedViewAssets.some((viewPath) => entryPath === viewPath || entryPath.startsWith(`${viewPath}/`))) {
                return false;
            }

            if (entryPath.startsWith(`${selectedViewAssets}/`)) {
                entry.name = `assets/${entryPath.slice(selectedViewAssets.length + 1)}`;
                return entry;
            }
            if (entryPath === selectedViewAssets) {
                return false;
            }

            const assetsPrefix = 'assets/';
            if (entryPath.startsWith(assetsPrefix)) {
                const relativeAssetPath = entryPath.slice(assetsPrefix.length);
                const selectedViewAssetPath = path.join(
                    targetPath,
                    'assets',
                    process.env.ADDON_NAME,
                    ...relativeAssetPath.split('/')
                );
                if (fs.existsSync(selectedViewAssetPath) && fs.statSync(selectedViewAssetPath).isFile()) {
                    return false;
                }
            }

            return entry;
        });
        archive.finalize();
    });
}

// Check if target directory exists and remove it if it does
if (fs.existsSync(targetPath)) {
    removeDirectory(targetPath, (err) => {
        if (err) throw err;
        renameAndArchive();
    });
} else {
    renameAndArchive();
}
