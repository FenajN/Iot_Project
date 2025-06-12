const { execSync } = require("child_process")
const path = require("path")
const config = require("../config.json")

// configs
const INSTANCE_USER = config.INSTANCE_USER
const INSTANCE_HOST = config.INSTANCE_HOST

// paths
const INSTANCE_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/instance-ssh-key.pem")

// exec
const ssh = (cmd) =>
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "${cmd}"`
try {
  console.log("Starting all services on remote instance...")
  const remoteCommand = [
    `cd ~/apps/project-super-awesome-team-1/mqtt-broker && unbuffer npm start > mqtt.log 2>&1 &`,
    `cd ~/apps/project-super-awesome-team-1/backend && unbuffer npm start > backend.log 2>&1 &`,
    `cd ~/apps/project-super-awesome-team-1/frontend && unbuffer npm start:public > frontend.log 2>&1 &`
  ].join(" && ")
  execSync(ssh(remoteCommand), { stdio: "inherit" })
  console.log("All services started.")
} catch (err) {
  console.error("Failed to start services:", err.message)
}