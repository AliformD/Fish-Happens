// ---------------------------------------------------------------------------
// zip.js
// Packs a few text files into one .zip download, with no library.
//
// The editor offers a zip for browsers that cannot save straight into a
// folder. The files are stored as they are (no squashing), which every zip
// tool on Windows and Mac can open. Data files are small, so size is no worry.
// ---------------------------------------------------------------------------

const ZIP_CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[n] = c >>> 0;
    }
    return table;
})();

/** The checksum a zip stores for each file, so an unzipper can spot damage. */
function zipCrc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
        crc = ZIP_CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

/**
 * Builds a zip from [{ name, text }] and returns its bytes (a Uint8Array).
 * Names can include folders, like "data/rods.json".
 */
function buildZip(files) {
    const encoder = new TextEncoder();
    const chunks = [];
    const directory = [];
    let offset = 0;

    function header(size) {
        const bytes = new Uint8Array(size);
        return { bytes: bytes, view: new DataView(bytes.buffer) };
    }

    for (const file of files) {
        const nameBytes = encoder.encode(file.name);
        const data = encoder.encode(file.text);
        const crc = zipCrc32(data);

        const local = header(30);
        local.view.setUint32(0, 0x04034b50, true);
        local.view.setUint16(4, 20, true);       // version needed
        local.view.setUint16(6, 0x0800, true);   // names are UTF-8
        local.view.setUint16(8, 0, true);        // stored, not squashed
        local.view.setUint32(14, crc, true);
        local.view.setUint32(18, data.length, true);
        local.view.setUint32(22, data.length, true);
        local.view.setUint16(26, nameBytes.length, true);
        chunks.push(local.bytes, nameBytes, data);

        const central = header(46);
        central.view.setUint32(0, 0x02014b50, true);
        central.view.setUint16(4, 20, true);
        central.view.setUint16(6, 20, true);
        central.view.setUint16(8, 0x0800, true);
        central.view.setUint32(16, crc, true);
        central.view.setUint32(20, data.length, true);
        central.view.setUint32(24, data.length, true);
        central.view.setUint16(28, nameBytes.length, true);
        central.view.setUint32(42, offset, true);
        directory.push(central.bytes, nameBytes);

        offset += 30 + nameBytes.length + data.length;
    }

    const directorySize = directory.reduce((sum, part) => sum + part.length, 0);
    const end = header(22);
    end.view.setUint32(0, 0x06054b50, true);
    end.view.setUint16(8, files.length, true);
    end.view.setUint16(10, files.length, true);
    end.view.setUint32(12, directorySize, true);
    end.view.setUint32(16, offset, true);

    const all = chunks.concat(directory, [end.bytes]);
    const total = all.reduce((sum, part) => sum + part.length, 0);
    const out = new Uint8Array(total);
    let at = 0;
    for (const part of all) {
        out.set(part, at);
        at += part.length;
    }
    return out;
}
