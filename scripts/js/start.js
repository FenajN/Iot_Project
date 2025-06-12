const { spawn } = require("child_process")
const path = require("path")
const config = require("../config.json")

// configs
const INSTANCE_USER = config.INSTANCE_USER
const INSTANCE_HOST = config.INSTANCE_HOST

// paths
const INSTANCE_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/instance-ssh-key.pem")

// exec
const SERVICES = {
  backend: {
    dir: `/home/${INSTANCE_USER}/apps/project-super-awesome-team-1/backend`,
    cmd: "npm start",
    label: "Backend"
  },
  frontend: {
    dir: `/home/${INSTANCE_USER}/apps/project-super-awesome-team-1/frontend`,
    cmd: "npm run start:public",
    label: "Frontend"
  },
  "mqtt-broker": {
    dir: `/home/${INSTANCE_USER}/apps/project-super-awesome-team-1/mqtt-broker`,
    cmd: "npm start",
    label: "MQTT Broker"
  }
}
const service = process.argv[2]
if (!SERVICES[service]) {
  console.error(`Usage: node start.js <backend|frontend|mqtt-broker>`)
  process.exit(1)
}
const { dir, cmd, label } = SERVICES[service]
const REMOTE_COMMAND = [
  `cd ${dir}`,
  cmd,
  'bash -l'
].join(' && ')
console.log(`Starting ${label} remotely (attached). When you stop the service, you'll drop into Ubuntu shell.`)
const ssh = spawn(
  "ssh",
  [
    "-t",
    "-i", INSTANCE_SSH_KEY_PATH,
    `${INSTANCE_USER}@${INSTANCE_HOST}`,
    REMOTE_COMMAND
  ],
  { stdio: "inherit" }
)

ssh.on("exit", code => {
  console.log("SSH session ended.")
})