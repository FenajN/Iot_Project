const { spawn } = require("child_process")
const fs = require("fs")
const path = require("path")
const config = require("../config.json")

const APP_DIR = config.APP_DIR
const DEST_DIR = config.DEST_DIR
const GIT_URL = config.GIT.URL
const INSTANCE_USER = config.AWS_INSTANCE.USER
const INSTANCE_HOST = config.AWS_INSTANCE.HOST
const KEY_PATH = path.resolve(__dirname, "../secret/main-key-pair.pem")
const BASH_FILE_PATH = path.resolve(__dirname, "../bash/install.sh")

const ssh = spawn("ssh", [
  "-i", KEY_PATH,
  `${INSTANCE_USER}@${INSTANCE_HOST}`,
  `GIT_URL=${GIT_URL} APP_DIR=${APP_DIR} DEST_DIR=${DEST_DIR} bash -s`
])

const stream = fs.createReadStream(BASH_FILE_PATH)
stream.pipe(ssh.stdin)

ssh.stdout.on("data", (data) => { process.stdout.write(data.toString()) })
ssh.stderr.on("data", (data) => { process.stdout.write(data.toString()) })
ssh.on("close", (code) => { console.log(`\nSSH script execution finished with exit code ${code}`) })