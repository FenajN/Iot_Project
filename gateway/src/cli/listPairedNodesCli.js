const minimist = require("minimist")
const args = minimist(process.argv.slice(2))
const ListPairedNodes = require("./cmd/ListPairedNodes")

const listPairedNodes = new ListPairedNodes({
    path: args.path,
    baudRate: args.baudRate
})
listPairedNodes.exec()