const fs = require("fs")

module.exports = class Dotconf {
    static toJSON(filePath) {
        const result = {}
        const content = fs.readFileSync(filePath, "utf-8")
        const cast = (val) => {
            if (val === "true") return true
            if (val === "false") return false
            if (!isNaN(val) && val.trim() !== "") { return Number(val) }
            return val
        }
        content.split('\n').forEach(line => {
            line = line.trim()
            if (!line || line.startsWith('#')) { return }
            const [key, ...values] = line.split(/\s+/)
            result[key] = values.length === 1 ? cast(values[0]) : values.map(cast)
        })
        return result
    }
}