"""
Dental AI Screening Service - Single-Command Launcher
Runs the FastAPI server with ONNX Runtime and mounts the web application.
"""
import os
import sys
import webbrowser
import uvicorn

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(base_dir)
    sys.path.insert(0, base_dir)

    print("=" * 65)
    print("🦷 Starting Dental AI Screening & Triage Web Service...")
    print("📍 URL: http://localhost:8000")
    print("📖 API Docs (Swagger): http://localhost:8000/docs")
    print("⚡ Engine: ONNX Runtime v3.0.0 (High-Speed CPU)")
    print("=" * 65)

    try:
        import threading, time
        def open_browser():
            time.sleep(1.2)
            webbrowser.open("http://localhost:8000")
        threading.Thread(target=open_browser, daemon=True).start()
    except Exception:
        pass

    uvicorn.run("inference_service:app", host="0.0.0.0", port=8000, reload=False)
