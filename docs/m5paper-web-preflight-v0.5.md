# M5Paper Web Serial preflight v0.5 / Akceptacja sprzętowa

Owner-reported hardware test, M5Paper v1.1, firmware v0.5.3.4, 2026-11-30. Preflight source: `41e436bcc039315419a0be869d3243d4e5c8dc4e`.

- ESP32-D0WDQ6-V3 rev. 3; CP210x; flash JEDEC 0x186020 (16 MiB).
- esptool-js 0.7.1, baud 115200, serial buffer 65536 bytes.
- Two partition reads match SHA-256 `9af3af2b74e944337ba85f2b0027ee80df160579a1ab746ba0f95853f618cd60`.
- Two 64 KiB application reads (16 x 4096 bytes each) match SHA-256 `f6bb912f96224418f88931bce19127def921280017ab8d707a373b35be069293`.
- All 35 trailing 16-byte digest packets consumed; digest values not independently checked.
- RTS reset 106 ms; reader lock released, disconnect 9 ms.
- `READ_TEST_OK=1`, `DISCONNECT_OK=1`, `FLASH_WRITE_USED=0`, `PREFLIGHT_OK=1`.

PL: Potwierdzono odczyt, reset i zwolnienie portu USB. Nie potwierdzono jeszcze odczytu całej aplikacji ani zapisu. Nie odblokowywać pierwszej instalacji, pełnego kasowania ani publicznej aktualizacji na podstawie tego testu.

EN: Read-only preflight accepted. Full application read and flash write remain unvalidated. First-install, full erase and public update remain blocked.
