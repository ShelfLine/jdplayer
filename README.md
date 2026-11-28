# NoiseFit Pulse 2 Pro — Web Bluetooth Connect & Theme Studio

A local web app for connecting your **NoiseFit Pulse 2 Pro** (`ColorFit Pulse 2 Pro`) via **Web Bluetooth** and designing custom `240 × 280` watch themes (backgrounds, custom photos, clock layouts, fonts, colors, and health widgets).

## How to Run on Windows

Web Bluetooth (`navigator.bluetooth`) requires `http://localhost` (or `https://`) and **Google Chrome** or **Microsoft Edge** — it will not work if opened directly via `file://`.

1. Double-click **`start.bat`** (or run `powershell -ExecutionPolicy Bypass -File .\server.ps1`).
2. It opens `http://localhost:8080/` in your default browser (use Chrome or Edge).
3. On your phone, temporarily disconnect or force-stop the **NoiseFit** app so the watch's BLE connection slot is free.
4. Turn on Bluetooth on your PC, go to **BLE Connect & Sync**, and click **Scan & Connect Watch**.

## Important Note About Watchface Flashing

NoiseFit Pulse 2 Pro uses a proprietary, undocumented BLE protocol for writing custom watchfaces to flash memory (and different hardware batches use different OEM chipsets/UUIDs).

This app already handles:
- Real Web Bluetooth scanning, pairing, and GATT service/characteristic discovery
- Standard telemetry reads (Battery, Device Info, Heart Rate notifications where exposed)
- Live `240 × 280` Theme Studio + `PNG` and `RGB565 .bin` export
- Live GATT Explorer, Notification listener, and Hex command sender

If your watch requires a specific vendor handshake to apply a watchface over BLE:
1. Connect your watch in the app and click **Export GATT Profile JSON** in the **GATT Explorer & Logs** tab.
2. (Optional) Capture an Android **Bluetooth HCI Snoop Log** while applying a watchface inside the official NoiseFit app so we can extract the exact packet header/handshake and add native one-click flashing for your firmware.
