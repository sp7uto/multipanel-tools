# Recovery / Odzyskiwanie

Keep both original 16 MiB BIN files and the matching SHA-256 report offline. Do not publish them. / Zachowaj obie kopie i raport poza repozytorium.

M5Paper first installation is experimental and erases all flash. Use stable USB power. Do not use a damaged or swollen battery. The installer checks classic ESP32 eFuse security flags, two saved backups and the live flash digest before writing. It does not modify eFuses.

If the first installation fails, stop. For an unencrypted M5Paper with secure boot disabled, use Espressif esptool 4.8.1 on Windows to restore the original complete image. First verify COM port and compare both backup SHA-256 hashes using Get-FileHash. Example commands (replace COMx with the actual port):

```powershell
python -m esptool --chip esp32 --port COMx flash_id
python -m esptool --chip esp32 --port COMx --baud 115200 --after no_reset write_flash --flash_mode keep --flash_freq keep --flash_size keep 0x0 m5paper-v1.1-factory-1.bin
python -m esptool --chip esp32 --port COMx --baud 115200 --after no_reset read_flash 0x0 0x1000000 restore-check.bin
Get-FileHash m5paper-v1.1-factory-1.bin,restore-check.bin -Algorithm SHA256
```

Only after matching readback, reset the device normally. Recovery must be verified on hardware; no successful restore is claimed yet. Stop on any error or hash mismatch. No eFuse writes or forced security bypass.
