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
  console.log("Stopping all remote services...")

  const killCommand = `
    pkill -f 'npm start' || true
    pkill -f 'npm start:public' || true
  `

  execSync(ssh(killCommand), { stdio: "inherit" })

  console.log("All services stopped.")
} catch (err) {
  console.error("Failed to stop services:", err.message)
}