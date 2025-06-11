const { spawn } = require("child_process")
const Dotconf = require("./Dotconf")
const net = require("net")

module.exports = class MqttBroker {
  #mosquitto
  #isPortInUse(port, host) {
    return new Promise((resolve) => {
      const tester = net
        .createServer()
        .once("error", (err) => {
          if (err.code === "EADDRINUSE") {
            resolve(true)
          } else {
            resolve(false)
          }
        })
        .once("listening", () => {
          tester.close(() => resolve(false))
        })
        .listen(port, host)
    })
  }
  async start(configPath) {
    const confJson = Dotconf.toJSON(configPath)
    const listenerConfig = confJson.listener
    const port = listenerConfig[0]
    const host = listenerConfig[1]
    const allowAnonymous = confJson.allow_anonymous
    if (await this.#isPortInUse(port, host)) {
      throw new Error(`MQTT Broker address ${host}:${port} is already in use`)
    }
    return new Promise((resolve, reject) => {
      this.#mosquitto = spawn("mosquitto", ["-c", configPath, "-v"], {
        shell: true,
      })
      this.#mosquitto.stderr.on("data", (data) => {
        const lines = data.toString().trim().split("\n")
        for (const line of lines) {
          const trimmedLine = line.trim()
          if (
            trimmedLine.includes("mosquitto version") &&
            trimmedLine.includes("running")
          ) {
            console.log("MQTT Broker running on address", `${host}:${port}`)
            console.log(
              `MQTT Broker (allow_anonymous = ${allowAnonymous || false})`,
              allowAnonymous === true ? "does not require" : "require",
              "authentication"
            )
            resolve()
            break
          }
        }
      })
      this.#mosquitto.on("exit", (code) => {
        if (code !== 0) {
          if (code == 3) {
            console.error(
              "MQTT Broker exited with code 3 — check .conf configuration file (invalid path or content)."
            )
          }
          reject(new Error(`MQTT Broker exited with code ${code}`))
        }
      })
      process.on("SIGINT", () => {
        this.#stop()
      })
      process.on("SIGTERM", () => {
        this.#stop()
      })
    })
  }
  #stop() {
    if (this.#mosquitto) {
      this.#mosquitto.once("exit", () => {
        console.log("MQTT Broker terminated")
        process.exit()
      })
      this.#mosquitto.kill()
    }
  }
}