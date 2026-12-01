import React, { useState, useRef, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function CameraViewfinder({ onScanComplete, isLoading, setIsLoading }) {
  // Patient Intake State
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Unspecified');
  const [chiefComplaint, setChiefComplaint] = useState('');

  // Camera & Capture State
  const [intakeCollapsed, setIntakeCollapsed] = useState(false);
  const [mode, setMode] = useState('camera'); // 'camera' or 'upload'
  const [cameraPowered, setCameraPowered] = useState(false); // Off until user requests camera
  const [facingMode, setFacingMode] = useState('environment');
  const [videoDevices, setVideoDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [alert, setAlert] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const cameraCardRef = useRef(null);

  const refreshDevices = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === 'videoinput');
      setVideoDevices(cams);
      if (cams.length > 0 && !cams.some((c) => c.deviceId === selectedDeviceId)) {
        setSelectedDeviceId(cams[0].deviceId);
      }
    } catch {
      // Ignore enumeration errors before permission
    }
  };

  useEffect(() => {
    if (!patientId) {
      setPatientId(`PT-${Math.floor(1000 + Math.random() * 9000)}`);
    }
    refreshDevices();
    navigator.mediaDevices?.addEventListener?.('devicechange', refreshDevices);
    return () => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', refreshDevices);
    };
  }, []);

  useEffect(() => {
    if (mode === 'camera' && cameraPowered && !previewSrc) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [mode, cameraPowered, facingMode, selectedDeviceId, previewSrc]);

  const startCamera = async () => {
    stopCamera();
    setAlert(null);
    try {
      const videoConstraints = selectedDeviceId
        ? {
            deviceId: { exact: selectedDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          }
        : {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      refreshDevices();
    } catch (err) {
      setCameraPowered(false);
      setAlert({
        type: 'warning',
        message: 'Camera permission denied or hardware unavailable. Select another camera or upload a photo.',
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const toggleCameraPower = () => {
    if (cameraPowered) {
      stopCamera();
      setCameraPowered(false);
    } else {
      setPreviewSrc(null);
      setCameraPowered(true);
    }
  };

  const toggleLens = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !videoRef.current.videoWidth) return;

    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    // Immediately release hardware camera sensor right after frame capture
    stopCamera();
    setCameraPowered(false);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    setPreviewSrc(dataUrl);

    canvas.toBlob(blob => {
      submitScan(blob);
    }, 'image/jpeg', 0.95);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAlert({ type: 'error', message: 'Supported formats: JPEG, PNG, WebP.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAlert({ type: 'error', message: 'Image exceeds maximum 5 MB limit.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setPreviewSrc(e.target.result);
    reader.readAsDataURL(file);

    submitScan(file);
  };

  const submitScan = async (fileBlob) => {
    setAlert(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append('file', fileBlob, 'scan.jpg');
    formData.append('patient_name', patientName || 'Anonymous');
    formData.append('patient_id', patientId || '');
    formData.append('patient_age', patientAge || '');
    formData.append('patient_gender', patientGender || '');
    formData.append('chief_complaint', chiefComplaint || '');

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/predict/`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      setIsLoading(false);

      if (response.status === 422) {
        setAlert({
          type: 'warning',
          message: data.quality?.reason || 'Photo quality insufficient. Please retake.'
        });
        return;
      }

      if (!response.ok) {
        setAlert({
          type: 'error',
          message: data.detail || 'Inference error.'
        });
        return;
      }

      data.patient = {
        name: patientName || 'Anonymous',
        id: patientId,
        age: patientAge,
        gender: patientGender,
        complaint: chiefComplaint
      };

      onScanComplete(data);
    } catch (err) {
      setIsLoading(false);
      setAlert({
        type: 'error',
        message: 'Could not connect to API server.'
      });
    }
  };

  const resetView = () => {
    setPreviewSrc(null);
    setAlert(null);
    if (mode === 'camera' && cameraPowered) startCamera();
  };

  const handleContinueToCamera = () => {
    setIntakeCollapsed(true);
    setMode('camera');
    setTimeout(() => {
      cameraCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div
      className={intakeCollapsed ? '' : 'dt-camera-grid'}
      style={intakeCollapsed ? { display: 'flex', flexDirection: 'column', gap: '1rem' } : undefined}
    >

      {/* Column 1: Patient Intake Form (Collapsible into compact summary bar) */}
      {intakeCollapsed ? (
        <div
          className="palette-card"
          style={{
            padding: '0.85rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#16a34a',
                flexShrink: 0,
              }}
            />
            <span style={{ fontWeight: '700', color: '#0d254b', fontSize: '0.9rem' }}>
              {patientName.trim() || 'Walk-in Patient'}
            </span>
            <span style={{ fontSize: '0.78rem', fontFamily: 'monospace', color: '#64748b' }}>
              {patientId}
            </span>
            {patientAge && (
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                · {patientAge} yrs
              </span>
            )}
            {patientGender && patientGender !== 'Unspecified' && (
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                · {patientGender}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIntakeCollapsed(false)}
            style={{
              backgroundColor: '#eef2f9',
              color: '#0d254b',
              border: '1px solid #dbe4f0',
              borderRadius: '999px',
              padding: '6px 14px',
              fontSize: '0.78rem',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            Edit Patient Details
          </button>
        </div>
      ) : (
      <div className="palette-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0d254b' }}>
                Patient Intake
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Details logged with diagnostic report
              </p>
            </div>
            <button
              type="button"
              onClick={handleContinueToCamera}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.75rem',
                color: '#64748b',
                cursor: 'pointer',
                fontWeight: '600',
                padding: '2px 4px',
              }}
            >
              Collapse
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Patient Full Name
              </label>
              <input
                type="text"
                placeholder="Enter patient name..."
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.85rem',
                  outline: 'none',
                  color: '#1e293b'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Patient ID
                </label>
                <input
                  type="text"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    fontSize: '0.8rem',
                    outline: 'none',
                    fontFamily: 'monospace',
                    color: '#0d254b',
                    fontWeight: '700'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Age
                </label>
                <input
                  type="number"
                  placeholder="Years"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    fontSize: '0.85rem',
                    outline: 'none',
                    color: '#1e293b'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Gender
              </label>
              <select
                value={patientGender}
                onChange={(e) => setPatientGender(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.85rem',
                  outline: 'none',
                  color: '#1e293b'
                }}
              >
                <option value="Unspecified">Unspecified</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Chief Complaint / Symptoms
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Sensitivity, cavity check..."
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.8rem',
                  outline: 'none',
                  resize: 'none',
                  color: '#1e293b'
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1rem', paddingTop: '12px', borderTop: '1px solid #eef2f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setPatientName('');
              setPatientAge('');
              setChiefComplaint('');
              setPatientId(`PT-${Math.floor(1000 + Math.random() * 9000)}`);
            }}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.78rem',
              color: '#64748b',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Clear Fields
          </button>

          <button
            type="button"
            onClick={handleContinueToCamera}
            style={{
              backgroundColor: '#0d254b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '9px 18px',
              fontSize: '0.8rem',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            Continue to Camera →
          </button>
        </div>
      </div>
      )}

      {/* Column 2: Camera Viewfinder with Turn Off Camera Option */}
      <div ref={cameraCardRef} className="palette-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>

        {/* Top Control Bar with Camera Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>

          {/* Mode Switcher */}
          <div style={{
            display: 'flex',
            gap: '4px',
            backgroundColor: '#eef2f9',
            padding: '3px',
            borderRadius: '10px'
          }}>
            <button
              onClick={() => { setMode('camera'); setPreviewSrc(null); }}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: mode === 'camera' ? '#0d254b' : 'transparent',
                color: mode === 'camera' ? '#ffffff' : '#64748b',
                fontWeight: '700',
                fontSize: '0.75rem',
                cursor: 'pointer'
              }}
            >
              Live Camera
            </button>

            <button
              onClick={() => {
                stopCamera();
                setCameraPowered(false);
                setMode('upload');
                setPreviewSrc(null);
              }}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: mode === 'upload' ? '#0d254b' : 'transparent',
                color: mode === 'upload' ? '#ffffff' : '#64748b',
                fontWeight: '700',
                fontSize: '0.75rem',
                cursor: 'pointer'
              }}
            >
              File Upload
            </button>
          </div>

          {/* Camera Source Selector + Turn Off / On Camera Button */}
          {mode === 'camera' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {videoDevices.length > 0 && (
                <select
                  aria-label="Select camera source"
                  value={selectedDeviceId}
                  onChange={(e) => setSelectedDeviceId(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    color: '#0f172a',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    maxWidth: '185px',
                  }}
                >
                  {videoDevices.map((dev, idx) => (
                    <option key={dev.deviceId || idx} value={dev.deviceId}>
                      {dev.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={toggleCameraPower}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: cameraPowered ? '#fee2e2' : '#0d254b',
                  color: cameraPowered ? '#991b1b' : '#ffffff',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {cameraPowered ? 'Turn Off Camera' : 'Turn On Camera'}
              </button>
            </div>
          )}
        </div>

        {/* Viewport Frame */}
        <div style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 10',
          maxHeight: '380px',
          backgroundColor: '#091529',
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid #e2e8f0'
        }}>
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {/* Video Feed when Camera is ON */}
          {mode === 'camera' && cameraPowered && !previewSrc && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}

          {/* Camera Powered Off Standby Screen */}
          {mode === 'camera' && !cameraPowered && !previewSrc && (
            <div style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#0d254b',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              padding: '1.25rem',
              color: '#cbd5e1'
            }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontWeight: '700', color: '#ffffff', fontSize: '1rem' }}>
                  Camera Ready (Standby)
                </p>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
                  Select a built-in or external USB camera and press Turn On Camera when ready
                </p>
              </div>
              <button
                type="button"
                onClick={toggleCameraPower}
                style={{
                  backgroundColor: '#ffffff',
                  color: '#0d254b',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '9px 20px',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Turn On Camera
              </button>
            </div>
          )}

          {/* Preview Image */}
          {previewSrc && (
            <img
              src={previewSrc}
              alt="Oral scan"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          )}

          {/* Upload Dropzone */}
          {mode === 'upload' && !previewSrc && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              onClick={() => document.getElementById('oralFileInput').click()}
              style={{
                width: '100%',
                height: '100%',
                backgroundColor: '#f6f9f8',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                padding: '1.5rem',
                textAlign: 'center'
              }}
            >
              <p style={{ fontWeight: '800', color: '#1e293b', fontSize: '0.95rem' }}>
                Click to browse or drop dental photo
              </p>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Supports JPEG, PNG, or WebP up to 5 MB
              </p>
              <input
                id="oralFileInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={{ display: 'none' }}
                onChange={handleFileInput}
              />
            </div>
          )}

          {/* Alignment Guide */}
          {mode === 'camera' && cameraPowered && !previewSrc && (
            <div style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem'
            }}>
              <span style={{
                backgroundColor: 'rgba(45, 74, 67, 0.9)',
                color: '#ffffff',
                fontSize: '0.7rem',
                fontWeight: '700',
                padding: '4px 12px',
                borderRadius: '999px'
              }}>
                Frame front teeth arch
              </span>

              <div style={{
                width: '58%',
                height: '52%',
                border: '2px dashed #2563eb',
                borderRadius: '50% 50% 35% 35% / 60% 60% 30% 30%'
              }}></div>

              <div style={{ height: '4px' }}></div>
            </div>
          )}

          {/* Loading Spinner */}
          {isLoading && (
            <div style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(232, 239, 237, 0.94)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              zIndex: 10
            }}>
              <div className="spinner"></div>
              <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0d254b' }}>
                Analyzing Oral Features...
              </span>
            </div>
          )}
        </div>

        {/* Shutter / Controls Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          marginTop: '1rem'
        }}>
          {mode === 'camera' && cameraPowered && !previewSrc && (
            <>
              <button
                onClick={toggleLens}
                style={{
                  backgroundColor: '#eef2f9',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#0d254b',
                  padding: '9px 16px',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Flip Lens
              </button>

              <button
                onClick={captureSnapshot}
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#2563eb',
                  border: '4px solid #ffffff',
                  boxShadow: '0 4px 14px rgba(212, 158, 53, 0.35)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: '#0d254b'
                }}></div>
              </button>

              <button
                onClick={resetView}
                style={{
                  backgroundColor: '#eef2f9',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#0d254b',
                  padding: '9px 16px',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Reset
              </button>
            </>
          )}

          {previewSrc && (
            <button
              onClick={resetView}
              style={{
                backgroundColor: '#0d254b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 22px',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Retake Image
            </button>
          )}
        </div>

        {alert && (
          <div style={{
            marginTop: '0.75rem',
            padding: '8px 12px',
            borderRadius: '10px',
            backgroundColor: alert.type === 'error' ? '#fee2e2' : '#fef3c7',
            color: alert.type === 'error' ? '#991b1b' : '#92400e',
            fontSize: '0.8rem',
            fontWeight: '600'
          }}>
            {alert.message}
          </div>
        )}

      </div>

    </div>
  );
}
