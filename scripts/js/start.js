const { execSync } = require("child_process")
const path = require("path")
const config = require("../config.json")

// configs
const INSTANCE_USER = config.INSTANCE_USER
const INSTANCE_HOST = config.INSTANCE_HOST

// paths
const INSTANCE_SSH_KEY_PATH = path.resolve(__dirname, "../secrets/instance-ssh-key.pem")
const REMOTE_APP_PATH = "/home/ubuntu/apps/project-super-awesome-team-1"

const services = [
  {
    name: "backend",
    path: "backend",
    cmd: "npm install && npm start",
  },
  {
    name: "frontend",
    path: "frontend",
    cmd: "npm install && npm start & npm run start:public",
  },
  {
    name: "mqtt-broker",
    path: "mqtt-broker",
    cmd: "npm install && npm start",
  },
]

services.forEach(({ name, path: relPath, cmd }) => {
  console.log(`\n>>> Starting ${name} <<<\n`)
  const sshCommand = [
    `ssh -i "${INSTANCE_SSH_KEY_PATH}"`,
    `${INSTANCE_USER}@${INSTANCE_HOST}`,
    `"cd ${REMOTE_APP_PATH}/${relPath} && ${cmd}"`
  ].join(" ")
  
  try {
    execSync(sshCommand, { stdio: "inherit" })
  } catch (err) {
    console.error(`Failed to start ${name}:`, err.message)
  }
})