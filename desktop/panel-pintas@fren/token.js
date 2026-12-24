// Prints the Notion token from the GNOME keyring. Run as its own process:
//   gjs -m token.js            never opens a password dialog
//   gjs -m token.js --unlock   may ask for the keyring password
// Exit codes: 0 = token printed, 2 = no token stored, 3 = keyring is locked
//
// Why not inside extension.js: GNOME Shell itself draws the keyring password
// dialog. Asking a locked keyring from that same process breaks the dialog.
import Secret from 'gi://Secret';
import System from 'system';

const SCHEMA = new Secret.Schema('org.freedesktop.Secret.Generic', Secret.SchemaFlags.NONE,
    {service: Secret.SchemaAttributeType.STRING});

let flags = Secret.SearchFlags.LOAD_SECRETS;
if (ARGV.includes('--unlock'))
    flags |= Secret.SearchFlags.UNLOCK;

const [item] = Secret.password_search_sync(SCHEMA, {service: 'notion-panel'}, flags, null);
if (!item)
    System.exit(2);
const secret = item.retrieve_secret_sync(null);
if (!secret)
    System.exit(3);
print(secret.get_text());
