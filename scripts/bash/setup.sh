#!/bin/bash

# start
echo "Running script: $(basename "$0") ..."

# verify vars
echo "Verifying required vars ..."
REQUIRED_VARS=("GIT_SSH_URL" "INSTANCE_USER" "INSTANCE_HOST")
echo "GIT_SSH_URL = $GIT_SSH_URL"
echo "INSTANCE_USER = $INSTANCE_USER"
echo "INSTANCE_HOST = $INSTANCE_HOST"
for var in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!var}" ]; then
    echo "Error: Missing required environment variable: $var"
    exit 1
  fi
done

# config
APPS_DIR_PATH="/home/$INSTANCE_USER/apps"
TEMP_DIR_PATH="/home/$INSTANCE_USER/temp"

# verify dirs
echo "Verifying dirs ..."
if [ ! -d "$APPS_DIR_PATH" ]; then
  echo "Error: apps directory not found at $APPS_DIR_PATH"
  exit 1
fi
if [ ! -d "$TEMP_DIR_PATH" ]; then
  echo "Error: temp directory not found at $TEMP_DIR_PATH"
  exit 1
fi

# setup git ssh
echo "Verifying required git-ssh-key-temp file ..."
GIT_SSH_KEY_TEMP_PATH="$TEMP_DIR_PATH/git-ssh-key-temp"
if [ ! -f "$GIT_SSH_KEY_TEMP_PATH" ]; then
  echo "Error: git-ssh-key-temp file not found at $GIT_SSH_KEY_TEMP_PATH"
  exit 1
fi
echo "Securing SSH key permissions ..."
chmod 600 "$GIT_SSH_KEY_TEMP_PATH"
echo "Setting up GIT_SSH_COMMAND ... "
export GIT_SSH_COMMAND="ssh -i $GIT_SSH_KEY_TEMP_PATH -o StrictHostKeyChecking=no"
echo "Verifying GitHub access ..."
ssh -i "$GIT_SSH_KEY_TEMP_PATH" -o StrictHostKeyChecking=no -T git@github.com || true

echo "Starting deployment ..."

# initialize dependencies
echo "Initializing dependencies ..."
if dpkg -l | grep -q nodejs; then
  echo "Node.js is already installed."
else
  echo "Installing Node.js ..."
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
if dpkg -l | grep -q mosquitto; then
  echo "Mosquitto is already installed."
else
  echo "Installing Mosquitto ..."
  sudo apt-get update
  sudo apt-get install -y mosquitto mosquitto-clients
fi
if dpkg -l | grep -q tree; then
  echo "tree is already installed."
else
  echo "Installing tree ..."
  sudo apt-get install -y tree
fi

# clone or pull from git
REPO_DIR_NAME=$(basename "$GIT_SSH_URL" .git)
APP_DIR_PATH="$APPS_DIR_PATH/$REPO_DIR_NAME"
if [ -d "$APP_DIR_PATH/.git" ]; then
  echo "App directory exists. Pulling updates ..."
  cd "$APP_DIR_PATH"
  git sparse-checkout init --cone
  git sparse-checkout set backend frontend mqtt-broker
  git pull origin main
else
  echo "App directory does not exist. Cloning ..."
  cd "$APPS_DIR_PATH"
  git clone --depth 1 --filter=blob:none --sparse --branch main "$GIT_SSH_URL"
  cd "$REPO_DIR_NAME"
  git sparse-checkout init --cone
  git sparse-checkout set backend frontend mqtt-broker
fi

# install node dependencies
echo "Installing Node.js dependencies for all apps ..."
for dir in backend frontend mqtt-broker; do
  TARGET="$APP_DIR_PATH/$dir"
  if [ -f "$TARGET/package.json" ]; then
    echo "Installing dependencies in $dir ..."
    cd "$TARGET"
    npm install
  else
    echo "No package.json found in $dir — skipping install."
  fi
done

echo "Completed script execution: $(basename "$0")"