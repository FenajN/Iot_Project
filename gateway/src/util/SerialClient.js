const { SerialPort } = require("serialport")
const { ReadlineParser } = require("@serialport/parser-readline")
const { EventEmitter } = require("events")

module.exports = class SerialClient extends EventEmitter {
    constructor({ path = "", baudRate = 115200}) {
        super()
        this.serialport = new SerialPort({
            path: path,
            baudRate: baudRate
        })
        this.parser = this.serialport.pipe(new ReadlineParser({ delimiter: "\n" }))
        this.parser.on("data", (line) => {
            const result = this.#parseData(line)
            if (result) {
                const { topic, payload } = result
                this.emit("message", topic, payload)
            }
        })
        console.log("Serial Client connected on", path, "with baudRate", baudRate)
    }
    #parseData(line) {
        try {
            const [topic, payload] = JSON.parse(line)
            return { topic, payload }
        } catch (err) {
            console.error("Serial Client", "failed to parse data", err)
        }
    }
    publish(topic, value) {
        const msg = [topic, value]
        this.serialport.write(JSON.stringify(msg) + "\n")
    }
    subscribe(topic, payload, pt = 3) {
        const msg = ["$sub", { topic, payload, pt }]
        this.serialport.write(JSON.stringify(msg) + "\n")
    }
}