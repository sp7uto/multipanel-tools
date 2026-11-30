# M5Paper Web App Verify v0.1 / Akceptacja odczytu aplikacji

Owner-reported hardware test / test sprzętowy użytkownika, 2026-11-30. M5Paper v1.1, firmware v0.5.3.4, verifier commit `a645bd191de9e04742c0528cb59bc6733ffa747f`.

- esptool-js 0.7.1, 115200 baud, Web Serial buffer 65536 bytes.
- Reference SHA-256, device MAC and partition checks passed.
- App offset 0x10000, length 2753536 bytes, 673 reads (4096 bytes except final 1024 bytes).
- Every byte matches the reference; SHA-256 `26dfe9109bb2d65439dc192efa52d571eac8c7a43c40246c664df639f3a454f1`.
- APP_READ_MS=1144112; effective throughput about 2407 bytes/s. Performance requires improvement.
- Reset and reader release passed; disconnect 4 ms.
- APP_FULL_MATCH=1, READ_TEST_OK=1, DISCONNECT_OK=1, FLASH_WRITE_USED=0, APP_VERIFY_OK=1.

PL: Pełna zgodność aplikacji potwierdzona. Następny etap: test wyższej prędkości i wydajności, bez zapisu. Programowanie w przeglądarce pozostaje niezweryfikowane.

EN: Full application readback accepted. Next: read-only higher baud and performance test. Browser flash write remains unvalidated.
