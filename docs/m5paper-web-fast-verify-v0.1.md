# M5Paper Web Fast Verify v0.1 / Akceptacja sprzętowa

2026-11-30, owner-reported M5Paper v1.1, firmware v0.5.3.4.

- Speed test `d1ed4fa`: 460800 actual baud; 32 matching 4 KiB blocks; 64 KiB read in 1693 ms; reset/disconnect OK; SPEED_TEST_OK=1.
- Fast verify `d4554e7`: SHA-256 of reference matches the previously accepted full readback. Partition and app sample MD5 independently agree with local bytes.
- Entire app at 0x10000, 2753536 bytes: MD5 `3dbaee96c325ad6e53184389c5cbd7da` on file and ESP32; repeat matches. Device-side checksum times 1514 and 1516 ms.
- Reset 105 ms, disconnect 7 ms, FAST_VERIFY_OK=1, FLASH_WRITE_USED=0.

PL: Prędkość 460800 i szybka kontrola MD5 zaakceptowane. MD5 służy wykrywaniu błędów transmisji i zapisu, nie uwierzytelnianiu firmware; SHA-256 kontroluje zaufany plik źródłowy. Następny etap: kontrolowany zapis tego samego obrazu, wyłącznie aplikacja, bez pełnego kasowania. Zapis nie został jeszcze potwierdzony.

EN: 460800 baud and fast device MD5 accepted. MD5 detects accidental corruption, not firmware authenticity; SHA-256 pins the trusted source file. Next step is a controlled same-image app-only reflash. Browser writes are not yet accepted.
