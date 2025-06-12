const { spawn } = require("child_process")
const path = require("path")
const config = require("../config.json")

// configs
const INSTANCE_USER = config.INSTANCE_USER
const INSTANCE_HOST = config.INSTANCE_HOST

// paths
const INSTANCE_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/instance-ssh-key.pem")

// exec
const ssh = spawn("ssh", ["-i", INSTANCE_SSH_KEY_PATH, `${INSTANCE_USER}@${INSTANCE_HOST}`], { stdio: "inherit" })
ssh.on("exit", (code) => { console.log(`SSH session ended with code ${code}`) })