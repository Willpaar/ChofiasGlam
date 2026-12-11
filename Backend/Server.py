from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from typing import Callable

BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from SendEmail import DEFAULT_TO, load_env_file, parse_recipients, send_email

load_env_file(BACKEND_DIR / ".env")

HOST = "127.0.0.1"
PORT = int(os.environ.get("API_SERVER_PORT", os.environ.get("EMAIL_SERVER_PORT", "8765")))

RouteHandler = Callable[[dict], tuple[int, dict]]
POST_ROUTES: dict[str, RouteHandler] = {}
GET_ROUTES: dict[str, Callable[[], tuple[int, dict]]] = {}


def register_post(path: str):
    def decorator(func: RouteHandler) -> RouteHandler:
        POST_ROUTES[path] = func
        return func
    return decorator


def register_get(path: str):
    def decorator(func: Callable[[], tuple[int, dict]]):
        GET_ROUTES[path] = func
        return func
    return decorator


def format_booking_email(data: dict) -> tuple[str, str]:
    client_name = str(data.get("clientName", "")).strip() or "Client"
    phone = str(data.get("phone", "")).strip()
    email = str(data.get("email", "")).strip()
    preferred_contact = str(data.get("preferredContact", "")).strip()

    services_val = data.get("services")
    if isinstance(services_val, list):
        services_text = ", ".join(str(s).strip() for s in services_val if str(s).strip())
    else:
        services_text = str(data.get("service", "")).strip() or "General Salon Appointment"

    preferred_date = str(data.get("preferredDate", "")).strip()
    preferred_time = str(data.get("preferredTime", "")).strip()
    notes = str(data.get("notes", "")).strip()

    subject = f"Chofia's Glam Appointment Request - {client_name}"
    body = "\n".join([
        "Hello Chofia's Glam Team,",
        "",
        "A new appointment request has been submitted:",
        f"• Client Name: {client_name}",
        f"• Phone: {phone}",
        f"• Client Email: {email or 'Not provided'}",
        f"• Preferred Method of Contact: {preferred_contact or 'Not specified'}",
        f"• Desired Services: {services_text}",
        f"• Preferred Date: {preferred_date}",
        f"• Preferred Time: {preferred_time}",
        f"• Notes: {notes or 'None'}",
    ])
    return subject, body


@register_get("/health")
def handle_health() -> tuple[int, dict]:
    return 200, {"ok": True, "service": "chofias-glam-backend"}


@register_post("/api/send-appointment-email")
def handle_send_appointment_email(payload: dict) -> tuple[int, dict]:
    sender = os.environ.get("GMAIL_SENDER", "").strip()
    app_password = os.environ.get("GMAIL_APP_PASSWORD", "").strip().replace(" ", "")
    if not sender or not app_password:
        return 500, {"error": "Server missing GMAIL_SENDER or GMAIL_APP_PASSWORD"}

    recipients = parse_recipients(os.environ.get("SALON_RECIPIENTS"))
    subject, body = format_booking_email(payload)

    try:
        send_email(
            sender=sender,
            app_password=app_password,
            recipients=recipients,
            subject=subject,
            body=body,
        )
    except Exception as exc:
        return 502, {"error": str(exc)}

    return 200, {"ok": True, "recipients": recipients or DEFAULT_TO}


class GeneralApiHandler(BaseHTTPRequestHandler):
    def _set_cors_headers(self) -> None:
        allowed_origin = os.environ.get("ALLOWED_FRONTEND_ORIGIN", "*")
        self.send_header("Access-Control-Allow-Origin", allowed_origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, status_code: int, payload: dict) -> None:
        self.send_response(status_code)
        self._set_cors_headers()
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._set_cors_headers()
        self.end_headers()

    def do_GET(self) -> None:
        handler = GET_ROUTES.get(self.path)
        if not handler:
            self._send_json(404, {"error": "Not found"})
            return
        status_code, data = handler()
        self._send_json(status_code, data)

    def do_POST(self) -> None:
        handler = POST_ROUTES.get(self.path)
        if not handler:
            self._send_json(404, {"error": "Not found"})
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(content_length)

        try:
            payload = json.loads(raw_body.decode("utf-8") or "{}")
        except json.JSONDecodeError:
            self._send_json(400, {"error": "Invalid JSON"})
            return

        status_code, data = handler(payload)
        self._send_json(status_code, data)

    def log_message(self, format: str, *args) -> None:
        return


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), GeneralApiHandler)
    print(f"API server listening on http://{HOST}:{PORT}")
    print("Registered routes:", ", ".join(sorted(list(GET_ROUTES.keys()) + list(POST_ROUTES.keys()))))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()