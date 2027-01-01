const e=`globalThis.DarklabsZip = (() => {
    const Table = Uint32Array.from({length: 256}, (_, index) => {
        let value = index
        for (let bit = 0; bit < 8; bit++) {value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1}
        return value
    })
    const crc32 = bytes => {
        let crc = 0xFFFFFFFF
        for (const byte of bytes) {crc = Table[(crc ^ byte) & 0xFF] ^ (crc >>> 8)}
        return (crc ^ 0xFFFFFFFF) >>> 0
    }
    // each field is [byte count, value]
    const record = fields => {
        const view = new DataView(new ArrayBuffer(fields.reduce((sum, [size]) => sum + size, 0)))
        fields.reduce((offset, [size, value]) => {
            if (size === 2) {view.setUint16(offset, value, true)} else {view.setUint32(offset, value, true)}
            return offset + size
        }, 0)
        return new Uint8Array(view.buffer)
    }
    const encode = files => {
        const now = new Date()
        const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1
        const date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate()
        const parts = []
        const directory = []
        let offset = 0
        for (const {path, bytes} of files) {
            const name = new TextEncoder().encode(path)
            // version 2.0, UTF-8 names, stored without compression
            const shared = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc32(bytes)],
                [4, bytes.length], [4, bytes.length], [2, name.length], [2, 0]]
            const header = record([[4, 0x04034B50], ...shared])
            parts.push(header, name, bytes)
            directory.push(record([[4, 0x02014B50], [2, 20], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), name)
            offset += header.length + name.length + bytes.length
        }
        const size = directory.reduce((sum, bytes) => sum + bytes.length, 0)
        const end = record([[4, 0x06054B50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]])
        return new Blob([...parts, ...directory, end], {type: "application/zip"})
    }
    return {encode}
})()
`;export{e as default};
//# sourceMappingURL=zip.1bda6d9f-e39c-4439-bebe-d66b118b831a.js.map
