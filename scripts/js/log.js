const { spawn } = require("child_process")
const path = require("path")
const config = require("../config.json")

// configs
const INSTANCE_USER = config.INSTANCE_USER
const INSTANCE_HOST = config.INSTANCE_HOST

// paths
const INSTANCE_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/instance-ssh-key.pem")

// exec
const service = process.argv[2]
if (!service) {
  console.error("Usage: node log.js [backend|frontend|mqtt]")
  process.exit(1)
}
const servicePathMap = {
  backend: "backend/backend.log",
  frontend: "frontend/frontend.log",
  "mqtt-broker": "mqtt-broker/mqtt.log"
}
const logPath = servicePathMap[service]
if (!logPath) {
  console.error(`Invalid service: ${service}`)
  process.exit(1)
}
const remotePath = `~/apps/project-super-awesome-team-1/${logPath}`
const tail = spawn("ssh", [
  "-i", INSTANCE_SSH_KEY_PATH,
  `${INSTANCE_USER}@${INSTANCE_HOST}`,
  `tail -f ${remotePath}`
])
tail.stdout.on("data", (data) => process.stdout.write(data))
tail.stderr.on("data", (data) => process.stderr.write(data))