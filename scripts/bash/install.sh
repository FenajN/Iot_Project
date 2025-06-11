#!/bin/bash

# Validate required environment variables
if [ -z "$GIT_URL" ]; then
  echo "GIT_URL is not set. Aborting."
  exit 1
fi

if [ -z "$APP_DIR" ]; then
  echo "APP_DIR is not set. Aborting."
  exit 1
fi

if [ -z "$DEST_DIR" ]; then
  echo "DEST_DIR is not set. Aborting."
  exit 1
fi

APP_PATH="$DEST_DIR/$APP_DIR"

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

# 3. Sparse clone specific folders
echo "Cloning only required folders from the repo..."

rm -rf "$APP_PATH"
mkdir -p "$APP_PATH"
cd "$APP_PATH"

git init
git remote add origin "$GIT_URL"
git sparse-checkout init --cone
git sparse-checkout set backend frontend mqtt-broker
git pull origin main  # Change branch if needed

# 4. Copy to DEST_DIR root
echo "Copying selected folders to $DEST_DIR"
rm -rf "$DEST_DIR/backend" "$DEST_DIR/frontend" "$DEST_DIR/mqtt-broker"
cp -r "$APP_PATH/backend" "$DEST_DIR/"
cp -r "$APP_PATH/frontend" "$DEST_DIR/"
cp -r "$APP_PATH/mqtt-broker" "$DEST_DIR/"

echo "Sparse checkout and setup completed."