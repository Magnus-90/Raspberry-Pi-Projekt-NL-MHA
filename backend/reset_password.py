import db_methods, sys
import getpass

new_password = getpass.getpass("Neues Password eingeben: ")

if getpass.getpass("Neues Passwort wiederholen: ") != new_password:
    print("Die Passwörter stimmen nicht überein.")
    sys.exit(1)

if not 8 <= len(new_password) <= 100:
    print("Das Passwort braucht 8 bis 100 Zeichen.")
    sys.exit(1)

try:
    db_methods.set_password_hash(new_password)
except Exception:
    print("Passwort zurücksetzen hat nicht funktioniert: ", Exception)

print("Passwort erfolgreich zurückgesetzt.")