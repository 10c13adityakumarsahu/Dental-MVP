"""
Single-command launcher for DentalAI Production Stack
Orchestrates:
  1. Django REST Backend (http://localhost:8000)
  2. React Frontend with GSAP & Antigravity Design (http://localhost:5173)
"""
import os
import sys
import time
import subprocess
import webbrowser

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")

    print("=" * 70)
    print("🦷 Starting DentalAI Production System (Django + React + ONNX)")
    print("=" * 70)

    # 1. Start Django Backend Server
    python_exe = sys.executable
    print("🚀 [1/2] Launching Django REST Backend on http://localhost:8000...")
    backend_proc = subprocess.Popen(
        [python_exe, "manage.py", "runserver", "0.0.0.0:8000"],
        cwd=backend_dir
    )

    time.sleep(1.5)

    # 2. Start React Frontend Server
    print("✨ [2/2] Launching React Antigravity UI on http://localhost:5173...")
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    frontend_proc = subprocess.Popen(
        [npm_cmd, "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"],
        cwd=frontend_dir
    )

    time.sleep(2)

    print("=" * 70)
    print("🌐 Full System Running:")
    print("   • Frontend (Antigravity UI):  http://localhost:5173")
    print("   • Backend (Django REST API): http://localhost:8000/api/v1/ready/")
    print("   • Admin / Audit Trail:       http://localhost:8000/admin/")
    print("=" * 70)
    print("Press Ctrl+C to stop both servers.")

    try:
        webbrowser.open("http://localhost:5173")
    except Exception:
        pass

    try:
        backend_proc.wait()
    except KeyboardInterrupt:
        print("\nStopping services...")
        backend_proc.terminate()
        frontend_proc.terminate()
        print("All services stopped.")

if __name__ == "__main__":
    main()
