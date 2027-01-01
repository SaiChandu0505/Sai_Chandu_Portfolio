"""Local operator only. Read encrypted rows from psql on stdin."""

import base64, json, os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from email.message import EmailMessage
import smtplib, ssl

key = AESGCM(base64.b64decode(os.environ["CONTACT_KEY"]))
for line in sys.stdin:
    submitted, encoded = line.strip().split("|")
    box = bytes.fromhex(encoded)
    item = json.loads(key.decrypt(box[:12], box[12:], None))
    body = json.dumps({"received": submitted, **item}, indent=2)
    if sys.argv[1:] == ["--forward"]:
        msg = EmailMessage()
        msg.set_content(body)
        msg["Subject"] = "New portfolio inquiry"
        msg["From"] = os.environ["SMTP_USERNAME"]
        msg["To"] = os.environ["SMTP_TO"]
        with smtplib.SMTP_SSL(
            os.environ["SMTP_HOST"],
            int(os.getenv("SMTP_PORT", "465")),
            timeout=10,
            context=ssl.create_default_context(),
        ) as smtp:
            smtp.login(os.environ["SMTP_USERNAME"], os.environ["SMTP_PASSWORD"])
            smtp.send_message(msg)
        print("Accepted by relay", submitted)
    else:
        print(body)
