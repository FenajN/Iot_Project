const SerialClient = require("../../util/SerialClient")

module.exports = class UsbDonglePairing {
    #serialClient
    #terminated = false
    constructor({ path, baudRate }) {
        this.#serialClient = new SerialClient({ path, baudRate })
    }
    exec() {
        console.log("pairing started\n")
        this.#serialClient.on("message", (topic, payload) => {
            if (topic === "/attach" || topic === "$sub") {
                console.log(topic, payload)
            }
        })
        process.on("SIGINT", this.#stopPairing.bind(this))
        process.on("SIGTERM", this.#stopPairing.bind(this))
        process.on("exit", this.#stopPairing.bind(this))
        this.#serialClient.publish("/pairing-mode/start")
    }
    #stopPairing() {
        if (this.#terminated) { return }
        this.#terminated = true
        this.#serialClient.publish("/pairing-mode/stop")
        console.log("\npairing stopped")
        process.exit()
    }
}