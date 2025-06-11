# npm commands
npm start
npm run "serial-ports/list"  // list active serial ports, will show COM and serial number
npm run "pairing-mode/start" -- --path="COM"  // set path to current usb dongle path ex: COM3
npm run "paired-nodes/list" -- --path="COM"  // set path to current usb dongle path ex: COM3