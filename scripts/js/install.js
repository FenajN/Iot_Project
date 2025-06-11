const { execSync } = require("child_process")
const fs = require("fs")
const path = require("path")
const config = require("../config.json")

const APP_DIR = config.APP_DIR
const DEST_DIR = config.DEST_DIR
const GIT_SSH_URL = config.GIT.SSH_URL
const INSTANCE_USER = config.AWS_INSTANCE.USER
const INSTANCE_HOST = config.AWS_INSTANCE.HOST
const AWS_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/aws-ssh-key.pem")
const GIT_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/git-ssh-key")
const BASH_FILE_PATH = path.resolve(__dirname, "../bash/install.sh")
const REMOTE_KEY_DIR = `/home/${INSTANCE_USER}/secrets/${APP_DIR}`
const REMOTE_KEY_PATH = `${REMOTE_KEY_DIR}/git-ssh-key`
const REMOTE_SCRIPT_PATH = `/home/${INSTANCE_USER}/install-temp.sh`

console.log("uploading secrets...")
execSync(`ssh -i "${AWS_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "mkdir -p '${REMOTE_KEY_DIR}'"`)
execSync(`scp -i "${AWS_SSH_KEY_PATH}" "${GIT_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST}:${REMOTE_KEY_PATH}`)
console.log("uploading bash script...")
const bashScript = fs.readFileSync(BASH_FILE_PATH, "utf8")
const envScript = `
export GIT_SSH_URL="${GIT_SSH_URL}"
export APP_DIR="${APP_DIR}"
export DEST_DIR="${DEST_DIR}"
`
const tempScript = `${envScript}\n${bashScript}`
const tempScriptPath = path.resolve(__dirname, "../bash/install-temp.sh")
fs.writeFileSync(tempScriptPath, tempScript)
execSync(`scp -i "${AWS_SSH_KEY_PATH}" "${tempScriptPath}" ${INSTANCE_USER}@${INSTANCE_HOST}:${REMOTE_SCRIPT_PATH}`)
console.log("executing remote script...")
try {
  const output = execSync(`ssh -i "${AWS_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "bash ${REMOTE_SCRIPT_PATH}"`, {
    stdio: "inherit"
  })
} catch (err) {
  console.error("Remote execution failed:", err.message)
  process.exit(1)
}
console.log("SSH script execution finished.")