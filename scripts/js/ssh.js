const { spawn } = require("child_process")
const path = require("path")
const config = require("../config.json")

const KEY_PATH = path.resolve(__dirname, "../secret/main-key-pair.pem")
const INSTANCE_USER = config.AWS_INSTANCE.USER
const INSTANCE_HOST = config.AWS_INSTANCE.HOST

const ssh = spawn("ssh", ["-i", KEY_PATH, `${INSTANCE_USER}@${INSTANCE_HOST}`], { stdio: "inherit" })
ssh.on("exit", (code) => { console.log(`SSH session ended with code ${code}`) })