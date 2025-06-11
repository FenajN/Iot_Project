const { execSync } = require("child_process")
const { SerialPort } = require("serialport")
const { promisify } = require("util")
const usb = require("usb")
const os = require("os")

module.exports = class ListSerialPorts {
  static async #getSerialNumberFromDescriptor(vendorId, productId) {
    const vid = vendorId?.toLowerCase()
    const pid = productId?.toLowerCase()
    for (const device of usb.getDeviceList()) {
      const { idVendor, idProduct, iSerialNumber } = device.deviceDescriptor
      const devVid = idVendor.toString(16).padStart(4, "0").toLowerCase()
      const devPid = idProduct.toString(16).padStart(4, "0").toLowerCase()
      if (devVid === vid && devPid === pid) {
        try {
          device.open()
          const getDescriptor = promisify(device.getStringDescriptor).bind(device)
          return await getDescriptor(iSerialNumber)
        } catch (_) {}
      }
    }
    return null
  }
  static #getSerialNumberFromPnpId(pnpId) {
    try {
      const normalized = pnpId.replace(/\\\\/g, "\\")
      const command = `powershell -Command "Get-PnpDeviceProperty -InstanceId '${normalized}' -KeyName 'DEVPKEY_Device_Parent' | Select-Object -ExpandProperty Data"`
      const parentInstanceId = execSync(command, { encoding: "utf8" }).trim()
      const match = parentInstanceId.match(/\\([^\\]+)$/)
      return match ? match[1] : null
    }  catch (err) {
    return null
    }
  }
  static async execute() {
    try {
      const isWindows = os.platform() === "win32"
      const ports = await SerialPort.list()
      for (let index = 0; index < ports.length; index++) {
        const port = ports[index]
        const serialNumber = isWindows ? this.#getSerialNumberFromPnpId(port.pnpId) : await this.#getSerialNumberFromDescriptor(port.vendorId, port.productId)
        console.log({
          port: index + 1,
          locationId: port.locationId,
          manufacturer: port.manufacturer,
          path: port.path,
          pnpId: port.pnpId,
          productId: port.productId,
          serialNumber: serialNumber,
          vendorId: port.vendorId
        })
      }
    } catch (err) {
      console.error("Error listing serial ports:", err)
    }
  }
}