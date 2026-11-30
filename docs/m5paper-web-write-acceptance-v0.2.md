# M5Paper Web App Write Pilot v0.2 / Akceptacja sprzętowa

2026-11-30 — owner-reported physical M5Paper v1.1 test. Accepted firmware v0.5.3.4; pilot source `c68d10b4d3fcc9dcb7ad3d9148db5b5ca86a2eac`.

- esptool-js 0.7.1, actual 460800 baud, 65536-byte serial buffer, trailing digest consumption and reader lock release.
- Reference SHA-256 `26dfe9109bb2d65439dc192efa52d571eac8c7a43c40246c664df639f3a454f1`; image 2753536 bytes, MD5 `3dbaee96c325ad6e53184389c5cbd7da`.
- Device, partition, source-image, security and last-sector checks passed. Explicit inline user approval passed.
- Same-image app-only reflash at 0x10000; compressed 1190931 bytes; write 38.82 s; WRITE_APP_MS=41279.
- Library MD5 and independent post-write device MD5 matched; final sector SHA-256 unchanged. All five protected-range MD5 digests unchanged before reset.
- PROTECTED_FLASH_OK=1, WRITE_VERIFIED=1, DISCONNECT_OK=1, FLASH_WRITE_USED=1, FULL_ERASE_USED=0, APP_WRITE_PILOT_OK=1.
- Owner confirmed MultiPanel operates after reset.

## PL
Zaakceptowano ponowne programowanie tego samego obrazu na sprawdzonym układzie partycji, nie dowolną aktualizację ani pierwszą instalację. Publiczny portal udostępnia sprawdzony moduł z lokalnym plikiem BIN, bez zmian kodu LilyGO. Kopie zapasowe i procedura odzyskiwania PowerShell nadal wymagane. Nie potwierdzono jeszcze migracji między wersjami, alternatywnego układu OTA ani pełnego odtwarzania pamięci w przeglądarce. MD5 wykrywa przypadkowe błędy zapisu, nie potwierdza autentyczności firmware.

## EN
Same-image app-only reflash accepted on the tested partition layout, not arbitrary updates or first installation. The portal links the accepted module using a local BIN; LilyGO code is unchanged. Backups and native PowerShell recovery remain required. Cross-version migration, alternate OTA layouts and browser full-flash restoration are not validated. MD5 detects accidental write corruption, not firmware authenticity.
