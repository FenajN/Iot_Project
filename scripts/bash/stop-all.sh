#!/bin/bash

echo "Stopping all services..."

FOLDERS=("backend" "frontend" "mqtt-broker")
BASE_DIR="$HOME/apps/project-super-awesome-team-1"

for folder in "${FOLDERS[@]}"; do
  PROC_PID=$(ps aux | grep "$BASE_DIR/$folder" | grep "npm start" | grep -v grep | awk '{print $2}')
  if [ -n "$PROC_PID" ]; then
    echo "Stopping $folder (PID: $PROC_PID)..."
    kill -9 "$PROC_PID"
  else
    echo "$folder is not running."
  fi
done

echo "All services stopped."