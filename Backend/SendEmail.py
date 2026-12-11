import argparse
import os
import smtplib
import ssl
from email.message import EmailMessage
from pathlib import Path

DEFAULT_TO = ["williampaar@gmail.com", "sofiagonzalez92529@gmail.com"]
DEFAULT_SMTP_HOST = "smtp.gmail.com"
DEFAULT_SMTP_PORT = 465


def load_env_file(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        os.environ.setdefault(key, val)


def parse_recipients(raw: str | None) -> list[str]:
    if not raw:
        return list(DEFAULT_TO)
    parts = [addr.strip() for addr in raw.split(",")]
    cleaned = [addr for addr in parts if addr]
    return cleaned or list(DEFAULT_TO)


def send_email(
    sender: str,
    app_password: str,
    recipients: list[str],
    subject: str,
    body: str,
    smtp_host: str = DEFAULT_SMTP_HOST,
    smtp_port: int = DEFAULT_SMTP_PORT,
) -> None:
    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = ", ".join(recipients)
    msg["Subject"] = subject
    msg.set_content(body)

    context = ssl.create_default_context()
    with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context) as server:
        server.login(sender, app_password)
        server.send_message(msg)


def main() -> None:
    script_dir = Path(__file__).resolve().parent
    load_env_file(script_dir / ".env")

    parser = argparse.ArgumentParser(
        description="Send email using credentials from Backend/.env or environment variables"
    )
    parser.add_argument(
        "--to",
        default=os.environ.get("SALON_RECIPIENTS", "").strip(),
        help="Comma-separated recipient emails (default: William & Sofia)",
    )
    parser.add_argument(
        "--subject",
        default="Chofia's Glam - Appointment Notification",
        help="Email subject line",
    )
    parser.add_argument(
        "--body",
        default="Hello William and Sofia,\n\nNotification from Chofia's Glam.",
        help="Email body text",
    )
    args = parser.parse_args()

    sender = os.environ.get("GMAIL_SENDER", "").strip()
    app_password = os.environ.get("GMAIL_APP_PASSWORD", "").strip().replace(" ", "")

    if not sender or not app_password:
        raise SystemExit(
            "Missing GMAIL_SENDER or GMAIL_APP_PASSWORD. "
            "Add them to Backend/.env (and keep .env in .gitignore) rather than hardcoding or passing on the command line."
        )

    recipients = parse_recipients(args.to)
    send_email(
        sender=sender,
        app_password=app_password,
        recipients=recipients,
        subject=args.subject,
        body=args.body,
    )
    print(f"Sent email to: {', '.join(recipients)}")


if __name__ == "__main__":
    main()