#!/bin/bash
# Validate required variables
for var in GIT_SSH_URL APP_DIR DEST_DIR; do
  if [ -z "${!var}" ]; then
    echo "$var is not set. Aborting."
    exit 1
  fi
done
APP_PATH="$DEST_DIR/$APP_DIR"
KEY_PATH="$HOME/secrets/$APP_DIR/git-ssh-key"
# 1. Install Node.js if not present
if ! command -v node &> /dev/null; then
  echo "Node.js not found. Installing..."
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt install -y nodejs
else
  echo "Node.js is already installed."
fi
# 2. Install Mosquitto if not present
if ! dpkg -l | grep -q mosquitto; then
  echo "Mosquitto not found. Installing..."
  sudo apt update
  sudo apt install -y mosquitto mosquitto-clients
else
  echo "Mosquitto is already installed."
fi
# 3. Prepare app directory
echo "Removing existing app directory if it exists..."
rm -rf "$APP_PATH"
# 4. Use uploaded SSH key
if [ ! -f "$KEY_PATH" ]; then
  echo "SSH key not found at $KEY_PATH"
  exit 1
fi
chmod 600 "$KEY_PATH"
echo "Using SSH key: $KEY_PATH"
# 5. Sparse clone specific folders
echo "Cloning selected folders from the repo..."
export GIT_SSH_COMMAND="ssh -i $KEY_PATH -o StrictHostKeyChecking=no"
echo "Git version: $(git --version)"
echo "Preloading GitHub SSH host key to avoid trust prompt..."
ssh -i "$KEY_PATH" -o StrictHostKeyChecking=no -T git@github.com || true
echo "Running: git clone --depth 1 --single-branch --branch main --filter=blob:none --sparse $GIT_SSH_URL $APP_PATH"
git clone --depth 1 --single-branch --branch main --filter=blob:none --sparse "$GIT_SSH_URL" "$APP_PATH"

if [ -d "$APP_PATH" ]; then
  echo "$APP_PATH exists after clone. Listing contents..."
  ls -la "$APP_PATH"
else
  echo "$APP_PATH does NOT exist after clone!"
  exit 1
fi
# 6. Sparse-checkout initialization and folder selection
cd "$APP_PATH"
git sparse-checkout init --cone
git sparse-checkout set backend frontend mqtt-broker
echo "Contents of $APP_PATH after sparse-checkout:"
find . -type f
echo "Setup completed successfully."