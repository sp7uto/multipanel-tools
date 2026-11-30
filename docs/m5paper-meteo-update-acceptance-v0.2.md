# M5Paper METEO Update v0.2 — PL/EN

2026-11-30 — owner-reported hardware report. Updater commit `9420493c9fc3a56295e54a86e49cba70aab5e589`; firmware commit `ec30c4d80cded33b99e994578e397edda30e3660`; CI run 46342824997.

- Upgrade v0.5.3.4 to v0.6.0, app0 at 0x10000, actual 460800 baud.
- Trusted ZIP SHA-256 verified. Target image 2764144 bytes, SHA-256 `b603b8b87335112a29300b8371ab13ba22b87ea23b6c2d7cf7fdfb6c911b268f`, MD5 `62ac930722ab76ea94e94fdbad90370f`.
- Both OTA entries passed the implemented ESP-IDF CRC/state predicate (including sequence zero in entry 1); highest sequence 1 in entry 0 selected stable OTA0. Sequence zero was not selected. No OTA writes.
- Compressed 1197949 bytes, write 67.356 s, WRITE_APP_MS=70338. Library and post-write MD5 matched. Target final sector checked. All five protected ranges matched before reset.
- PROTECTED_FLASH_OK=1; WRITE_VERIFIED=1; DISCONNECT_OK=1; FLASH_WRITE_USED=1; FULL_ERASE_USED=0; METEO_UPDATE_OK=1.

PL: Zaakceptowano zapis aktualizacji v0.5.3.4 → v0.6.0. Uruchomienie i funkcje METEO wymagają potwierdzenia przez użytkownika. Powrót do poprzedniej wersji nie został jeszcze przetestowany. Pierwsza instalacja i pełne kasowanie pozostają zablokowane.

EN: Cross-version write accepted. Boot and METEO functionality still require user confirmation. Rollback remains untested. First installation and full erase remain blocked.
