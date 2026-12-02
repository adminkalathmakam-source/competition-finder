"""
Yellow RoboRadar Launcher & Desktop UI (`python main_ui.py`)
Starts the 1-minute live Node.js robotics aggregator/web server on http://localhost:4000,
opens the Full-Yellow Golden Blossom web interface (with Light/Dark mode & Download App button),
and provides a matching Full-Yellow Light/Dark Python Tkinter desktop UI.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import signal
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "4000"))
BASE_URL = f"http://localhost:{PORT}"

KERALA_DISTRICTS = {
    "All Kerala": [],
    "Thiruvananthapuram": ["thiruvananthapuram", "trivandrum", "cet"],
    "Kochi / Ernakulam": ["kochi", "cochin", "ernakulam", "cusat"],
    "Kozhikode": ["kozhikode", "calicut", "nit calicut", "tathva"],
    "Thrissur": ["thrissur", "trichur", "dyuthi", "gec thrissur"],
    "Palakkad": ["palakkad", "petrichor", "iit palakkad"],
    "Kollam": ["kollam", "tkm", "hestia"],
    "Kannur": ["kannur", "gcek", "xplore"],
    "Kottayam": ["kottayam", "saintgits"],
}

THEMES = {
    "light": {
        "bg": "#fefce8",
        "surface": "#fffef2",
        "surface_alt": "#fef08a",
        "fg": "#271c02",
        "muted": "#713f12",
        "accent": "#eab308",
        "accent_fg": "#271c02",
        "kerala": "#facc15",
        "heading_bg": "#fde047",
        "select_bg": "#fde047",
        "select_fg": "#271c02",
    },
    "dark": {
        "bg": "#120e02",
        "surface": "#1c1604",
        "surface_alt": "#2b2106",
        "fg": "#fefce8",
        "muted": "#fde047",
        "accent": "#facc15",
        "accent_fg": "#1c1604",
        "kerala": "#eab308",
        "heading_bg": "#332707",
        "select_bg": "#854d0e",
        "select_fg": "#fefce8",
    },
}


def api_get(path: str, timeout: float = 5.0) -> dict:
    req = urllib.request.Request(f"{BASE_URL}{path}", headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def api_post(path: str, payload: dict | None = None, timeout: float = 15.0) -> dict:
    data = json.dumps(payload or {}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=data,
        method="POST",
        headers={"Content-Type": "application/json", "Accept": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def is_server_healthy() -> bool:
    try:
        res = api_get("/api/health", timeout=1.5)
        return bool(res.get("ok"))
    except Exception:
        return False


def ensure_frontend_built() -> None:
    dist_index = ROOT_DIR / "dist" / "index.html"
    if dist_index.exists():
        return
    npm_cmd = shutil.which("npm")
    if not npm_cmd:
        raise RuntimeError("npm was not found in PATH to build the frontend.")
    print("[Yellow RoboRadar] Building web UI bundle (dist/)...")
    subprocess.run([npm_cmd, "run", "build"], cwd=str(ROOT_DIR), check=True)


def start_backend_process() -> subprocess.Popen | None:
    if is_server_healthy():
        print(f"[Yellow RoboRadar] Backend already running at {BASE_URL}")
        return None

    node_cmd = shutil.which("node")
    if not node_cmd:
        raise RuntimeError("Node.js was not found in PATH. Please install Node.js 20+.")

    ensure_frontend_built()
    print(f"[Yellow RoboRadar] Starting live 60s robotics server at {BASE_URL} ...")

    creationflags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
    proc = subprocess.Popen(
        [node_cmd, str(ROOT_DIR / "server" / "index.js")],
        cwd=str(ROOT_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        creationflags=creationflags,
    )

    for _ in range(40):
        if is_server_healthy():
            print(f"[Yellow RoboRadar] Live server ready at {BASE_URL}")
            return proc
        if proc.poll() is not None:
            output = proc.stdout.read() if proc.stdout else ""
            raise RuntimeError(f"Server exited unexpectedly:\n{output}")
        time.sleep(0.35)

    raise RuntimeError("Timed out waiting for the RoboRadar backend server to become healthy.")


def stop_backend_process(proc: subprocess.Popen | None) -> None:
    if proc is None or proc.poll() is not None:
        return
    print("[Yellow RoboRadar] Stopping backend server...")
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()


def launch_desktop_ui(server_proc: subprocess.Popen | None, open_browser: bool = True) -> None:
    import tkinter as tk
    from tkinter import ttk

    root = tk.Tk()
    root.title("Yellow RoboRadar — India & Kerala Robotics Competitions")
    root.geometry("1080x700")

    style = ttk.Style()
    style.theme_use("clam")

    state = {
        "region": "kerala",
        "theme": "light",
        "events": [],
        "seconds_left": 60,
        "syncing": False,
    }

    # Top Header
    header = tk.Frame(root, padx=16, pady=12)
    header.pack(fill="x")

    title_lbl = tk.Label(
        header,
        text="Yellow RoboRadar • India & Kerala Robotics Competitions",
        font=("Segoe UI", 13, "bold"),
    )
    title_lbl.pack(side="left")

    status_var = tk.StringVar(value="Syncing live robotics feeds...")
    status_lbl = tk.Label(header, textvariable=status_var, font=("Segoe UI", 9, "bold"))
    status_lbl.pack(side="right")

    # Controls Bar
    controls = tk.Frame(root, padx=16, pady=10)
    controls.pack(fill="x")

    search_var = tk.StringVar()
    district_var = tk.StringVar(value="All Kerala")

    def apply_theme() -> None:
        t = THEMES[state["theme"]]
        root.configure(bg=t["bg"])
        header.configure(bg=t["surface"])
        title_lbl.configure(bg=t["surface"], fg=t["fg"])
        status_lbl.configure(bg=t["surface"], fg=t["muted"])
        controls.configure(bg=t["bg"])
        table_frame.configure(bg=t["bg"])
        detail_frame.configure(bg=t["surface"])
        detail_title.configure(bg=t["surface"], fg=t["fg"])
        detail_body.configure(bg=t["surface"], fg=t["muted"])

        search_entry.configure(bg=t["surface"], fg=t["fg"], insertbackground=t["fg"])
        theme_btn.configure(
            text="Dark Mode" if state["theme"] == "light" else "Light Mode",
            bg=t["surface_alt"],
            fg=t["fg"],
        )
        sync_btn.configure(bg=t["surface_alt"], fg=t["fg"])
        web_btn.configure(bg=t["accent"], fg=t["accent_fg"])
        open_link_btn.configure(bg=t["accent"], fg=t["accent_fg"])

        india_btn.configure(
            bg=t["accent"] if state["region"] == "india" else t["surface_alt"],
            fg=t["accent_fg"] if state["region"] == "india" else t["fg"],
        )
        kerala_btn.configure(
            bg=t["kerala"] if state["region"] == "kerala" else t["surface_alt"],
            fg=t["accent_fg"] if state["region"] == "kerala" else t["fg"],
        )

        style.configure(
            "Treeview",
            background=t["surface"],
            foreground=t["fg"],
            fieldbackground=t["surface"],
            rowheight=28,
            borderwidth=0,
        )
        style.configure(
            "Treeview.Heading",
            background=t["heading_bg"],
            foreground=t["accent_fg"],
            font=("Segoe UI", 9, "bold"),
            borderwidth=0,
        )
        style.map(
            "Treeview",
            background=[("selected", t["select_bg"])],
            foreground=[("selected", t["select_fg"])],
        )

    def toggle_theme() -> None:
        state["theme"] = "dark" if state["theme"] == "light" else "light"
        apply_theme()

    def set_region(region: str) -> None:
        state["region"] = region
        if region == "kerala":
            district_menu.pack(side="left", padx=(0, 8))
        else:
            district_menu.pack_forget()
        apply_theme()
        render_events()

    kerala_btn = tk.Button(
        controls,
        text="Kerala Only",
        command=lambda: set_region("kerala"),
        relief="flat",
        padx=12,
        pady=6,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    )
    kerala_btn.pack(side="left", padx=(0, 8))

    district_menu = ttk.Combobox(
        controls,
        textvariable=district_var,
        values=list(KERALA_DISTRICTS.keys()),
        state="readonly",
        width=18,
    )
    district_menu.pack(side="left", padx=(0, 8))
    district_menu.bind("<<ComboboxSelected>>", lambda _e: render_events())

    india_btn = tk.Button(
        controls,
        text="India",
        command=lambda: set_region("india"),
        relief="flat",
        padx=12,
        pady=6,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    )
    india_btn.pack(side="left", padx=(0, 8))

    search_entry = tk.Entry(
        controls,
        textvariable=search_var,
        relief="flat",
        width=26,
        font=("Segoe UI", 10),
    )
    search_entry.pack(side="left", ipady=5, padx=(0, 8))
    search_entry.bind("<KeyRelease>", lambda _e: render_events())

    theme_btn = tk.Button(
        controls,
        text="Dark Mode",
        command=toggle_theme,
        relief="flat",
        padx=10,
        pady=6,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    )
    theme_btn.pack(side="right", padx=(8, 0))

    sync_btn = tk.Button(
        controls,
        text="Sync Now",
        command=lambda: trigger_sync(),
        relief="flat",
        padx=12,
        pady=6,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    )
    sync_btn.pack(side="right", padx=(8, 0))

    web_btn = tk.Button(
        controls,
        text="Open Web UI & Download App",
        command=lambda: webbrowser.open(BASE_URL),
        relief="flat",
        padx=12,
        pady=6,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    )
    web_btn.pack(side="right")

    # Events Table
    table_frame = tk.Frame(root, padx=16, pady=4)
    table_frame.pack(fill="both", expand=True)

    cols = ("region", "category", "title", "city", "date", "source")
    tree = ttk.Treeview(table_frame, columns=cols, show="headings")
    tree.heading("region", text="Region")
    tree.heading("category", text="Track")
    tree.heading("title", text="Robotics Competition")
    tree.heading("city", text="City / State")
    tree.heading("date", text="Date / Deadline")
    tree.heading("source", text="Source")

    tree.column("region", width=75, anchor="center")
    tree.column("category", width=110, anchor="center")
    tree.column("title", width=400, anchor="w")
    tree.column("city", width=155, anchor="w")
    tree.column("date", width=130, anchor="w")
    tree.column("source", width=120, anchor="w")

    scrollbar = ttk.Scrollbar(table_frame, orient="vertical", command=tree.yview)
    tree.configure(yscrollcommand=scrollbar.set)
    tree.pack(side="left", fill="both", expand=True)
    scrollbar.pack(side="right", fill="y")

    # Bottom Details Panel
    detail_frame = tk.Frame(root, padx=16, pady=12)
    detail_frame.pack(fill="x")

    detail_title = tk.Label(
        detail_frame,
        text="Select a robotics competition above to view full details & registration link",
        font=("Segoe UI", 10, "bold"),
        anchor="w",
    )
    detail_title.pack(fill="x")

    detail_body = tk.Label(
        detail_frame,
        text="",
        font=("Segoe UI", 9),
        anchor="w",
        justify="left",
        wraplength=760,
    )
    detail_body.pack(side="left", fill="x", expand=True, pady=(4, 0))

    selected_url = {"url": BASE_URL}

    open_link_btn = tk.Button(
        detail_frame,
        text="Open Official Link",
        command=lambda: webbrowser.open(selected_url["url"]),
        relief="flat",
        padx=12,
        pady=6,
        font=("Segoe UI", 9, "bold"),
        cursor="hand2",
    )
    open_link_btn.pack(side="right")

    displayed_events: list[dict] = []

    def render_events() -> None:
        nonlocal displayed_events
        tree.delete(*tree.get_children())
        q = search_var.get().strip().lower()
        dist = district_var.get()
        aliases = KERALA_DISTRICTS.get(dist, [])

        filtered = []
        for ev in state["events"]:
            if state["region"] == "india" and ev.get("region") != "india":
                continue
            if state["region"] == "kerala":
                if ev.get("region") != "kerala":
                    continue
                if dist != "All Kerala" and aliases:
                    loc_hay = f"{ev.get('city', '')} {ev.get('title', '')} {ev.get('summary', '')} {ev.get('organizer', '')}".lower()
                    if not any(a in loc_hay for a in aliases):
                        continue
            if q:
                hay = f"{ev.get('title', '')} {ev.get('city', '')} {ev.get('summary', '')} {ev.get('organizer', '')}".lower()
                if q not in hay:
                    continue
            filtered.append(ev)

        displayed_events = filtered
        for idx, ev in enumerate(filtered):
            reg = "Kerala" if ev.get("region") == "kerala" else "India"
            tree.insert(
                "",
                "end",
                iid=str(idx),
                values=(
                    reg,
                    ev.get("category", "robotics"),
                    ev.get("title", ""),
                    ev.get("city", ""),
                    ev.get("dateLabel", ""),
                    ev.get("sourceName", ""),
                ),
            )

    def on_select(_event) -> None:
        sel = tree.selection()
        if not sel:
            return
        idx = int(sel[0])
        if idx >= len(displayed_events):
            return
        ev = displayed_events[idx]
        selected_url["url"] = ev.get("registrationUrl") or BASE_URL
        detail_title.configure(text=f"{ev.get('title')}  —  {ev.get('organizer')}")
        detail_body.configure(
            text=f"{ev.get('summary')}\nLocation: {ev.get('city')} | Prize: {ev.get('prizePool')} | Eligibility: {ev.get('eligibility')}"
        )

    tree.bind("<<TreeviewSelect>>", on_select)
    tree.bind("<Double-1>", lambda _e: webbrowser.open(selected_url["url"]))

    def fetch_and_update() -> None:
        try:
            data = api_get("/api/events")
            events = data.get("events", [])
            st = data.get("status", {})

            def apply_ui() -> None:
                state["events"] = events
                kerala_btn.configure(text=f"Kerala Only ({st.get('keralaEvents', 0)})")
                india_count = sum(1 for e in events if e.get("region") == "india")
                india_btn.configure(text=f"India ({india_count})")
                status_var.set(
                    f"LIVE • {st.get('totalEvents', len(events))} Robotics Events ({st.get('keralaEvents', 0)} Kerala) • Next sync {state['seconds_left']}s"
                )
                render_events()

            root.after(0, apply_ui)
        except Exception as exc:
            root.after(0, lambda: status_var.set(f"Sync warning: {exc}"))

    def trigger_sync() -> None:
        if state["syncing"]:
            return
        state["syncing"] = True
        status_var.set("Scanning all robotics sources...")

        def worker() -> None:
            try:
                api_post("/api/refresh")
                state["seconds_left"] = 60
            finally:
                state["syncing"] = False
                fetch_and_update()

        threading.Thread(target=worker, daemon=True).start()

    def tick() -> None:
        state["seconds_left"] -= 1
        if state["seconds_left"] <= 0:
            state["seconds_left"] = 60
            threading.Thread(target=fetch_and_update, daemon=True).start()
        else:
            total = len(state["events"])
            kerala = sum(1 for e in state["events"] if e.get("region") == "kerala")
            if not state["syncing"]:
                status_var.set(
                    f"LIVE • {total} Robotics Events ({kerala} Kerala) • Next sync {state['seconds_left']}s"
                )
        root.after(1000, tick)

    def on_close() -> None:
        stop_backend_process(server_proc)
        root.destroy()

    apply_theme()
    root.protocol("WM_DELETE_WINDOW", on_close)

    threading.Thread(target=fetch_and_update, daemon=True).start()
    root.after(1000, tick)

    if open_browser:
        root.after(600, lambda: webbrowser.open(BASE_URL))

    root.mainloop()


def main() -> int:
    parser = argparse.ArgumentParser(description="Run Yellow RoboRadar (India & Kerala Robotics Competitions)")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open the web browser")
    parser.add_argument("--headless", action="store_true", help="Run server only without Tkinter desktop UI")
    args = parser.parse_args()

    proc = start_backend_process()

    def handle_sig(_signum, _frame) -> None:
        stop_backend_process(proc)
        sys.exit(0)

    signal.signal(signal.SIGINT, handle_sig)
    signal.signal(signal.SIGTERM, handle_sig)

    if args.headless:
        if not args.no_browser:
            webbrowser.open(BASE_URL)
        print(f"[Yellow RoboRadar] Headless mode active. Open {BASE_URL} in your browser. Press Ctrl+C to stop.")
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            stop_backend_process(proc)
        return 0

    try:
        launch_desktop_ui(proc, open_browser=not args.no_browser)
    except Exception as exc:
        print(f"[Yellow RoboRadar] Desktop UI fallback to web mode ({exc}). Open {BASE_URL}")
        if not args.no_browser:
            webbrowser.open(BASE_URL)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            stop_backend_process(proc)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
