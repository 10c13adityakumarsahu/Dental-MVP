"""
Dental AI Screening Service - Single-Command Launcher
Runs the FastAPI server with ONNX Runtime and mounts the web application.
"""
import os
import sys
import webbrowser
import uvicorn

if __name__ == "__main__":
    # Ensure current directory is in sys.path
    app_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dental_inference_service")
    if os.path.exists(app_dir):
        os.chdir(app_dir)
        sys.path.insert(0, app_dir)
    else:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

    print("=" * 65)
    print("Starting Dental AI Screening & Triage Web Service...")
    print("URL: http://localhost:8000")
    print("API Docs (Swagger): http://localhost:8000/docs")
    print("Engine: ONNX Runtime v2.0.0 (High-Speed CPU)")
    print("=" * 65)

    # Optional: auto-open browser in 1 second
    try:
        import threading, time
        def open_browser():
            time.sleep(1.2)
            webbrowser.open("http://localhost:8000")
        threading.Thread(target=open_browser, daemon=True).start()
    except Exception:
        pass

    uvicorn.run("inference_service:app", host="0.0.0.0", port=8000, reload=False)
