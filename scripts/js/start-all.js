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
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} sh -c "${cmd.replace(/"/g, '\\"')}"`
try {
  console.log("Stopping all remote services...")

  const remoteCommand = [
    `pkill -f apps/project-super-awesome-team-1/mqtt-broker || true`,
    `pkill -f apps/project-super-awesome-team-1/backend || true`,
    `pkill -f apps/project-super-awesome-team-1/frontend || true`
  ].join(" && ")

  execSync(ssh(remoteCommand), { stdio: "inherit" })

  console.log("All services stopped.")
} catch (err) {
  console.error("Failed to stop services:", err.message)
}