# Update package - 2026-11-11

[Download ZIP](../artifacts/ita-update-20261111-ccc9348/infracore-update-ccc9348-26files.zip)

26 changed runtime files, not a full installation. Requires Phase18 base380cd71 or equivalent; also applies over sequential patch8a4581a. Fixed source: ccc9348. Includes sidebar, asset editing/search/history, sequential access, interactive background and3D artwork; Command remains dark and Focus light.

1. Extract and read UPLOAD.md. Back up the actual26 host paths first.
2. Upload the CONTENTS of runtime/ into the existing webroot, preserving directory structure. Do not upload the runtime directory itself or handoff metadata.
3. Preserve private configuration. No new SQL. Upload assets first and includes/modules last during maintenance.
4. Follow HOST_UAT.md. This package has not been deployed or tested against the host/DB.

Size:1764985 bytes. SHA256: e924e29ca13552afa31bfe44b2e3280c302cc68339787371fefbff6a135403bc.

Verified inventory/CRC/hash/Git bytes,93asset references,74 validator checks,6PHP lint checks, authcontext76+82. Independent review found no blocking issue. Browser tests use local fixtures, not production acceptance. Follow UPLOAD.md for rollback: invalidate new ITA sessions before restoring old backend from the actual host backup; no DB restore.
