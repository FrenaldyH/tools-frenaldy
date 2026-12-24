#!/usr/bin/env python3
"""Ask for the Notion integration token (hidden) and store it in the GNOME keyring."""
import getpass

import gi
gi.require_version("Secret", "1")
from gi.repository import Secret

# Must match TOKEN_SCHEMA in extension.js
SCHEMA = Secret.Schema.new("org.freedesktop.Secret.Generic", Secret.SchemaFlags.NONE,
                           {"service": Secret.SchemaAttributeType.STRING})

token = getpass.getpass("Tempel token Notion (tidak ditampilkan), lalu Enter: ").strip()
if not token.startswith(("ntn_", "secret_")):
    raise SystemExit("Itu bukan token integrasi Notion (diawali ntn_ atau secret_). Tidak disimpan.")
Secret.password_store_sync(SCHEMA, {"service": "notion-panel"}, Secret.COLLECTION_DEFAULT,
                           "Token Notion untuk panel-pintas", token, None)
print("Tersimpan di keyring. Klik 'Segarkan' di menu tugas.")
