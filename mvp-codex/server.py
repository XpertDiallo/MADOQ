from __future__ import annotations

import argparse
import json
import mimetypes
import re
import secrets
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse


ROOT = Path(__file__).resolve().parent
WEB_ROOT = ROOT / "web_netlify_exact"
CSRF_TOKEN = secrets.token_urlsafe(32)
MAX_BODY = 96 * 1024

STATUS = {
    "open": {"label": "À faire", "tone": "blue"},
    "in_progress": {"label": "En cours", "tone": "cyan"},
    "waiting": {"label": "En révision", "tone": "amber"},
    "resolved": {"label": "Résolu", "tone": "green"},
    "archived": {"label": "Archivé", "tone": "neutral"},
}

TRANSITIONS = {
    "open": ["in_progress", "waiting", "archived"],
    "in_progress": ["waiting", "resolved", "archived"],
    "waiting": ["in_progress", "resolved", "archived"],
    "resolved": ["archived", "in_progress"],
    "archived": [],
}

USER = {
    "id": "usr-hd",
    "name": "Hawa Diallo",
    "initials": "HD",
    "email": "h.diallo@madoq.local",
    "role": "Responsable opérations",
    "department": "Commercial",
    "permissions": [
        "ticket:create",
        "ticket:comment",
        "ticket:transition",
        "document:attach",
        "audit:read",
    ],
}

DEPARTMENTS = [
    {"id": "commercial", "label": "Commercial", "color": "#06B6D4"},
    {"id": "souscription", "label": "Souscription", "color": "#1E40AF"},
    {"id": "indemnisation", "label": "Indemnisation", "color": "#10B981"},
    {"id": "comptabilite", "label": "Comptabilité", "color": "#F59E0B"},
    {"id": "informatique", "label": "Informatique", "color": "#6D28D9"},
]

ASSIGNEES = [
    {"id": "usr-hd", "name": "Hawa Diallo", "initials": "HD", "department": "Commercial"},
    {"id": "usr-am", "name": "Aminata Mensah", "initials": "AM", "department": "Souscription"},
    {"id": "usr-sk", "name": "Serge Koffi", "initials": "SK", "department": "Indemnisation"},
    {"id": "usr-bn", "name": "Boris N'Guessan", "initials": "BN", "department": "Comptabilité"},
    {"id": "usr-yk", "name": "Yves Kouamé", "initials": "YK", "department": "Informatique"},
]

TICKETS = [
    {
        "id": "MDQ-1001",
        "title": "Analyse risque flotte automobile - Prospect ACME",
        "prospect": "ACME Logistics",
        "department": "Souscription",
        "assignee": "Aminata Mensah",
        "status": "in_progress",
        "priority": "haute",
        "riskType": "Flotte automobile",
        "dueDate": "2026-06-03",
        "createdAt": "2026-05-28T08:20:00Z",
        "sla": "J-6",
        "description": "Questionnaire complet reçu avec relevé sinistres. Validation des garanties et exclusions attendue avant proposition.",
        "documents": [
            {"name": "questionnaire-flotte-acme.pdf", "size": "2,4 Mo", "classification": "Confidentiel"},
            {"name": "releve-sinistres-2023-2025.pdf", "size": "1,1 Mo", "classification": "Confidentiel"},
        ],
        "watchers": ["Commercial", "Souscription"],
        "comments": [
            {
                "author": "Hawa Diallo",
                "initials": "HD",
                "at": "2026-05-28T09:12:00Z",
                "body": "Les questionnaires signés sont bien joints. Merci de vérifier la franchise proposée.",
            },
            {
                "author": "Aminata Mensah",
                "initials": "AM",
                "at": "2026-05-28T10:04:00Z",
                "body": "Analyse en cours. J'attends le détail des véhicules lourds avant validation finale.",
            },
        ],
    },
    {
        "id": "MDQ-1002",
        "title": "Demande d'attestation RC professionnelle",
        "prospect": "Cabinet Nova Conseil",
        "department": "Commercial",
        "assignee": "Hawa Diallo",
        "status": "open",
        "priority": "moyenne",
        "riskType": "Responsabilité civile",
        "dueDate": "2026-05-30",
        "createdAt": "2026-05-28T11:05:00Z",
        "sla": "J-2",
        "description": "Le prospect demande une attestation provisoire après réception du mandat.",
        "documents": [{"name": "mandat-nova.pdf", "size": "580 Ko", "classification": "Interne"}],
        "watchers": ["Commercial"],
        "comments": [],
    },
    {
        "id": "MDQ-1003",
        "title": "Déclaration sinistre incendie - site Yopougon",
        "prospect": "Ivoire Plast",
        "department": "Indemnisation",
        "assignee": "Serge Koffi",
        "status": "waiting",
        "priority": "haute",
        "riskType": "Incendie",
        "dueDate": "2026-05-29",
        "createdAt": "2026-05-27T15:35:00Z",
        "sla": "Urgent",
        "description": "Photos et PV reçus. Attente de complément sur la valeur déclarée du stock endommagé.",
        "documents": [
            {"name": "pv-pompiers.pdf", "size": "760 Ko", "classification": "Confidentiel"},
            {"name": "photos-site.zip", "size": "8,8 Mo", "classification": "Confidentiel"},
        ],
        "watchers": ["Commercial", "Indemnisation"],
        "comments": [
            {
                "author": "Serge Koffi",
                "initials": "SK",
                "at": "2026-05-28T08:42:00Z",
                "body": "Besoin du tableau de valorisation du stock pour poursuivre l'instruction.",
            }
        ],
    },
    {
        "id": "MDQ-1004",
        "title": "Activation accès courtier - portail documentaire",
        "prospect": "Partenaire Horizon",
        "department": "Informatique",
        "assignee": "Yves Kouamé",
        "status": "resolved",
        "priority": "basse",
        "riskType": "Support applicatif",
        "dueDate": "2026-05-31",
        "createdAt": "2026-05-26T14:15:00Z",
        "sla": "OK",
        "description": "Création du compte courtier avec restriction lecture seule sur les dossiers partagés.",
        "documents": [{"name": "habilitation-courtier.pdf", "size": "320 Ko", "classification": "Interne"}],
        "watchers": ["Commercial", "Informatique"],
        "comments": [],
    },
]

AUDIT = [
    {
        "at": "2026-05-28T10:04:00Z",
        "actor": "Aminata Mensah",
        "action": "Commentaire ajouté",
        "target": "MDQ-1001",
        "ip": "10.0.8.21",
    },
    {
        "at": "2026-05-28T09:18:00Z",
        "actor": "MADOQ",
        "action": "Notification e-mail préparée",
        "target": "MDQ-1001",
        "ip": "system",
    },
    {
        "at": "2026-05-27T16:02:00Z",
        "actor": "Serge Koffi",
        "action": "Statut changé vers En révision",
        "target": "MDQ-1003",
        "ip": "10.0.9.14",
    },
]

NOTIFICATIONS = [
    {
        "id": "ntf-1",
        "ticketId": "MDQ-1001",
        "title": "Nouveau commentaire",
        "body": "Aminata a demandé le détail des véhicules lourds.",
        "read": False,
    },
    {
        "id": "ntf-2",
        "ticketId": "MDQ-1003",
        "title": "SLA proche",
        "body": "Le ticket incendie arrive à échéance demain.",
        "read": False,
    },
]


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def sanitize_text(value: object, *, max_len: int = 400) -> str:
    if not isinstance(value, str):
        return ""
    value = re.sub(r"\s+", " ", value.strip())
    value = value.replace("<", "").replace(">", "")
    return value[:max_len]


def require_permission(permission: str) -> bool:
    return permission in USER["permissions"]


def next_ticket_id() -> str:
    existing = [int(t["id"].split("-")[-1]) for t in TICKETS if t["id"].startswith("MDQ-")]
    return f"MDQ-{max(existing) + 1:04d}"


def add_audit(actor: str, action: str, target: str) -> None:
    AUDIT.insert(
        0,
        {
            "at": now_iso(),
            "actor": actor,
            "action": action,
            "target": target,
            "ip": "127.0.0.1",
        },
    )


def build_metrics() -> dict:
    open_count = sum(1 for t in TICKETS if t["status"] != "archived")
    urgent_count = sum(1 for t in TICKETS if t["priority"] == "haute")
    waiting_count = sum(1 for t in TICKETS if t["status"] == "waiting")
    resolved_count = sum(1 for t in TICKETS if t["status"] == "resolved")
    return {
        "activeTickets": open_count,
        "urgentTickets": urgent_count,
        "waitingTickets": waiting_count,
        "resolvedTickets": resolved_count,
        "auditEvents": len(AUDIT),
        "securityScore": 92,
    }


def bootstrap_payload() -> dict:
    return {
        "csrfToken": CSRF_TOKEN,
        "user": USER,
        "departments": DEPARTMENTS,
        "assignees": ASSIGNEES,
        "status": STATUS,
        "transitions": TRANSITIONS,
        "tickets": TICKETS,
        "audit": AUDIT[:20],
        "notifications": NOTIFICATIONS,
        "metrics": build_metrics(),
        "security": {
            "auth": "OIDC/SSO prêt",
            "rbac": "Rôles et permissions côté serveur",
            "documents": "Stockage objet chiffré recommandé",
            "audit": "Traçabilité immuable à brancher sur PostgreSQL",
            "headers": "CSP, frame-ancestors, nosniff, referrer-policy",
        },
    }


class MadoqHandler(BaseHTTPRequestHandler):
    server_version = "MADOQ-MVP/2.0"

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; "
            "base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
        )
        super().end_headers()

    def log_message(self, fmt: str, *args: object) -> None:
        print(f"[{now_iso()}] {self.address_string()} {fmt % args}")

    def send_json(self, payload: dict | list, status: int = 200) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Set-Cookie", "madoq_demo_session=local-preview; HttpOnly; SameSite=Strict; Path=/")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def read_json(self) -> dict | None:
        if self.headers.get("X-CSRF-Token") != CSRF_TOKEN:
            self.send_json({"error": "CSRF token invalide."}, HTTPStatus.FORBIDDEN)
            return None
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0 or length > MAX_BODY:
            self.send_json({"error": "Payload invalide ou trop volumineux."}, HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
            return None
        content_type = self.headers.get("Content-Type", "")
        if "application/json" not in content_type:
            self.send_json({"error": "Content-Type application/json requis."}, HTTPStatus.UNSUPPORTED_MEDIA_TYPE)
            return None
        try:
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except json.JSONDecodeError:
            self.send_json({"error": "JSON invalide."}, HTTPStatus.BAD_REQUEST)
            return None

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        if path == "/api/health":
            self.send_json({"ok": True, "service": "madoq-mvp", "at": now_iso()})
            return
        if path == "/api/bootstrap":
            self.send_json(bootstrap_payload())
            return
        self.serve_static(path)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        body = self.read_json()
        if body is None:
            return

        if path == "/api/tickets":
            self.create_ticket(body)
            return

        comment_match = re.fullmatch(r"/api/tickets/([^/]+)/comments", path)
        if comment_match:
            self.add_comment(unquote(comment_match.group(1)), body)
            return

        transition_match = re.fullmatch(r"/api/tickets/([^/]+)/transition", path)
        if transition_match:
            self.transition_ticket(unquote(transition_match.group(1)), body)
            return

        read_match = re.fullmatch(r"/api/notifications/([^/]+)/read", path)
        if read_match:
            for item in NOTIFICATIONS:
                if item["id"] == read_match.group(1):
                    item["read"] = True
            self.send_json(bootstrap_payload())
            return

        self.send_json({"error": "Route inconnue."}, HTTPStatus.NOT_FOUND)

    def create_ticket(self, body: dict) -> None:
        if not require_permission("ticket:create"):
            self.send_json({"error": "Permission insuffisante."}, HTTPStatus.FORBIDDEN)
            return

        title = sanitize_text(body.get("title"), max_len=120)
        prospect = sanitize_text(body.get("prospect"), max_len=80)
        department = sanitize_text(body.get("department"), max_len=40)
        assignee = sanitize_text(body.get("assignee"), max_len=80)
        description = sanitize_text(body.get("description"), max_len=700)
        priority = sanitize_text(body.get("priority"), max_len=20) or "moyenne"
        risk_type = sanitize_text(body.get("riskType"), max_len=70) or "Non classé"
        due_date = sanitize_text(body.get("dueDate"), max_len=20)

        allowed_departments = {d["label"] for d in DEPARTMENTS}
        allowed_priorities = {"haute", "moyenne", "basse"}
        if not title or not prospect or department not in allowed_departments or not assignee or priority not in allowed_priorities:
            self.send_json({"error": "Champs obligatoires invalides."}, HTTPStatus.BAD_REQUEST)
            return

        docs = []
        for item in body.get("documents", [])[:5]:
            name = sanitize_text(item.get("name"), max_len=120)
            size = sanitize_text(item.get("size"), max_len=30) or "n/a"
            if name:
                docs.append({"name": name, "size": size, "classification": "A vérifier"})

        ticket = {
            "id": next_ticket_id(),
            "title": title,
            "prospect": prospect,
            "department": department,
            "assignee": assignee,
            "status": "open",
            "priority": priority,
            "riskType": risk_type,
            "dueDate": due_date,
            "createdAt": now_iso(),
            "sla": "Nouveau",
            "description": description,
            "documents": docs,
            "watchers": ["Commercial", department],
            "comments": [],
        }
        TICKETS.insert(0, ticket)
        NOTIFICATIONS.insert(
            0,
            {
                "id": f"ntf-{secrets.token_hex(3)}",
                "ticketId": ticket["id"],
                "title": "Ticket créé",
                "body": f"{ticket['id']} affecté à {department}.",
                "read": False,
            },
        )
        add_audit(USER["name"], "Ticket créé", ticket["id"])
        self.send_json(bootstrap_payload(), HTTPStatus.CREATED)

    def add_comment(self, ticket_id: str, body: dict) -> None:
        if not require_permission("ticket:comment"):
            self.send_json({"error": "Permission insuffisante."}, HTTPStatus.FORBIDDEN)
            return
        ticket = next((t for t in TICKETS if t["id"] == ticket_id), None)
        message = sanitize_text(body.get("message"), max_len=600)
        if not ticket or not message:
            self.send_json({"error": "Ticket ou commentaire invalide."}, HTTPStatus.BAD_REQUEST)
            return
        ticket["comments"].append({"author": USER["name"], "initials": USER["initials"], "at": now_iso(), "body": message})
        NOTIFICATIONS.insert(
            0,
            {
                "id": f"ntf-{secrets.token_hex(3)}",
                "ticketId": ticket_id,
                "title": "Commentaire ajouté",
                "body": f"{USER['name']} a commenté {ticket_id}.",
                "read": False,
            },
        )
        add_audit(USER["name"], "Commentaire ajouté", ticket_id)
        self.send_json(bootstrap_payload())

    def transition_ticket(self, ticket_id: str, body: dict) -> None:
        if not require_permission("ticket:transition"):
            self.send_json({"error": "Permission insuffisante."}, HTTPStatus.FORBIDDEN)
            return
        ticket = next((t for t in TICKETS if t["id"] == ticket_id), None)
        target = sanitize_text(body.get("status"), max_len=40)
        if not ticket or target not in STATUS:
            self.send_json({"error": "Statut invalide."}, HTTPStatus.BAD_REQUEST)
            return
        current = ticket["status"]
        if target not in TRANSITIONS[current]:
            self.send_json({"error": "Transition non autorisée."}, HTTPStatus.CONFLICT)
            return
        ticket["status"] = target
        add_audit(USER["name"], f"Statut changé vers {STATUS[target]['label']}", ticket_id)
        self.send_json(bootstrap_payload())

    def serve_static(self, path: str) -> None:
        requested = "index.html" if path in {"", "/"} else unquote(path).lstrip("/")
        target = (WEB_ROOT / requested).resolve()
        if WEB_ROOT not in target.parents and target != WEB_ROOT:
            self.send_error(HTTPStatus.FORBIDDEN)
            return
        if not target.exists() or target.is_dir():
            target = WEB_ROOT / "index.html"
        content = target.read_bytes()
        mime, _ = mimetypes.guess_type(str(target))
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Cache-Control", "no-store" if target.name == "index.html" else "public, max-age=3600")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)


def main() -> None:
    parser = argparse.ArgumentParser(description="Serveur local MADOQ MVP v2")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=5273)
    args = parser.parse_args()
    server = ThreadingHTTPServer((args.host, args.port), MadoqHandler)
    print(f"MADOQ MVP v2 prêt sur http://{args.host}:{args.port}/")
    print("Token CSRF demo généré côté serveur. Ctrl+C pour arrêter.")
    server.serve_forever()


if __name__ == "__main__":
    main()
