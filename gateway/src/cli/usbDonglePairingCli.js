const minimist = require("minimist")
const args = minimist(process.argv.slice(2))
const UsbDonglePairing = require("./cmd/UsbDonglePairing")

const usbDonglePairing = new UsbDonglePairing({
    path: args.path,
    baudRate: args.baudRate
})
usbDonglePairing.exec()