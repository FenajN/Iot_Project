const { execSync } = require("child_process")
const fs = require("fs")
const path = require("path")
const config = require("../config.json")

// configs
const GIT_SSH_URL = config.GIT_SSH_URL
const INSTANCE_USER = config.INSTANCE_USER
const INSTANCE_HOST = config.INSTANCE_HOST

// dirs
const REMOTE_APPS_DIR = `/home/${INSTANCE_USER}/apps`
const REMOTE_TEMP_DIR = `/home/${INSTANCE_USER}/temp`

// paths
const GIT_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/git-ssh-key")
const INSTANCE_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/instance-ssh-key.pem")
const BASH_FILE_PATH = path.resolve(__dirname, "../bash/setup.sh")

// bash script
const BASH_SCRIPT = fs.readFileSync(BASH_FILE_PATH, "utf8")
const ENV = `
export GIT_SSH_URL="${GIT_SSH_URL}"
export INSTANCE_USER="${INSTANCE_USER}"
export INSTANCE_HOST="${INSTANCE_HOST}"
`
const BASH_SCRIPT_WITH_ENV = `${ENV}\n${BASH_SCRIPT}`

// exec
console.log("Initializing directories ...")
execSync(`ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "mkdir -p '${REMOTE_APPS_DIR}'"`)
execSync(`ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "mkdir -p '${REMOTE_TEMP_DIR}'"`)
console.log('Initializing temporary file "git-ssh-key-temp" ...')
execSync(
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "cat > ${REMOTE_TEMP_DIR}/git-ssh-key-temp"`,
  {
    input: fs.readFileSync(GIT_SSH_KEY_PATH, "utf8"),
    stdio: ["pipe", "inherit", "inherit"]
  }
)
console.log('Uploading bash script "setup-temp.sh" ...')
execSync(
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "cat > ${REMOTE_TEMP_DIR}/setup-temp.sh"`,
  {
    input: BASH_SCRIPT_WITH_ENV,
    stdio: ["pipe", "inherit", "inherit"]
  }
)
console.log("Executing remote bash script ...");
execSync(
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "bash ${REMOTE_TEMP_DIR}/setup-temp.sh"`,
  {
    stdio: "inherit"
  }
)
console.log("Removing temporary files ...")
execSync(
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "rm -f '${REMOTE_TEMP_DIR}/git-ssh-key-temp' '${REMOTE_TEMP_DIR}/setup-temp.sh'"`,
  {
    stdio: ["ignore", "inherit", "inherit"]
  }
)
console.log("Listing remote directory structure (excluding hidden files and node_module directory):")
execSync(
  `ssh -i "${INSTANCE_SSH_KEY_PATH}" ${INSTANCE_USER}@${INSTANCE_HOST} "tree -a --prune -I '.*|node_modules'"`,
  { stdio: "inherit" }
)
console.log("Execution completed.")