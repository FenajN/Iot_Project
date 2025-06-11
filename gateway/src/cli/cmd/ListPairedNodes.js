const SerialClient = require("../../util/SerialClient")

module.exports = class ListPairedNodes {
    #serialClient
    constructor({ path, baudRate }) {
        this.#serialClient = new SerialClient({ path, baudRate })
    }
    exec() {
        console.log("paired nodes:\n")
        this.#serialClient.once("message", (topic, payload) => {
            if (topic === "/nodes") {
                console.log(topic, payload)
            }
        })
        this.#serialClient.publish("/nodes/get")
    }
}