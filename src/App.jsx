import { useMemo, useRef, useState } from "react";
import "./App.css";

export default function App() {
  const API_BASE = import.meta.env.VITE_API_BASE || "https://image-analyzer-backend.fly.dev";
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const prettyConfidence = useMemo(() => {
    if (!data?.top_confidence && data?.top_confidence !== 0) return "—";
    return `${Math.round(data.top_confidence * 100)}%`;
  }, [data]);

  function resetAll() {
    setErr("");
    setData(null);
    setShowModal(false);
  }

  function clearFile() {
    setFile(null);
    setPreviewUrl("");
    resetAll();
    if (inputRef.current) inputRef.current.value = "";
  }

  function setSelectedFile(f) {
    const okTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!okTypes.includes(f.type)) {
      setErr("Only JPG/JPEG/PNG images are allowed.");
      return;
    }
    setErr("");
    resetAll();
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function analyze() {
    if (!file) return;
    setLoading(true);
    setErr("");
    setData(null);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch(`${API_BASE}/api/v1/predict/`, {
        method: "POST",
        body: form,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json?.detail || "Request failed");

      setData(json);
      setShowModal(true);
    } catch (e) {
      setErr(e.message || "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    if (!e.dataTransfer.files?.length) return;
    setSelectedFile(e.dataTransfer.files[0]);
  }

  return (
  
    <div
      className="container-fluid min-vh-100 d-flex justify-content-center "
      style={{ backgroundColor: "#ebebec" }}
    >
      <div className="col-12 col-md-8 col-lg-6">
        <div className="text-center mb-4">
            <h1 className="fw-bold ">Plant Health Analyzer</h1>
            <p className>
              Upload a clear leaf image to detect the plant, health status, and disease using AI.
            </p>
          </div>
        <div className="card shadow-lg rounded-4 p-5">
           <p > For best results: <ul className="mb-1"> <li>Close-up of a single leaf</li> <li>Good lighting</li> <li>Minimal background</li> </ul> </p>

          {/* Upload Drop Area */}
          <div
            className={`border rounded-3 p-5 text-center transition ${
              dragOver ? "border-success bg-white shadow-sm" : "border-secondary bg-light"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg"
              hidden
              onChange={(e) => {
                if (!e.target.files?.length) return;
                setSelectedFile(e.target.files[0]);
              }}
            />

            <div className="mb-3">
              <i className="bi bi-image fs-1 text-secondary"></i>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              id="Image--Streamline-Font-Awesome"
              height="20"
              width="20"
            >
              <desc>Image Streamline Icon: https://streamlinehq.com</desc>
              <path
                d="M0 3.75c0 -1.37890625 1.12109375 -2.5 2.5 -2.5h15c1.37890625 0 2.5 1.12109375 2.5 2.5v12.5c0 1.37890625 -1.12109375 2.5 -2.5 2.5H2.5c-1.37890625 0 -2.5 -1.12109375 -2.5 -2.5V3.75zm12.6484375 4.16015625c-0.17578125 -0.2578125 -0.46484375 -0.41015625 -0.7734375 -0.41015625s-0.6015625 0.15234375 -0.7734375 0.41015625l-3.3984375 4.984375 -1.03515625 -1.29296875c-0.1796875 -0.22265625 -0.44921875 -0.3515625 -0.73046875 -0.3515625s-0.5546875 0.12890625 -0.73046875 0.3515625l-2.5 3.125c-0.2265625 0.28125 -0.26953125 0.66796875 -0.11328125 0.9921875S3.078125 16.25 3.4375 16.25h13.125c0.34765625 0 0.66796875 -0.19140625 0.828125 -0.5s0.140625 -0.6796875 -0.0546875 -0.96484375l-4.6875 -6.875zM4.375 7.5a1.875 1.875 0 1 0 0 -3.75 1.875 1.875 0 1 0 0 3.75z"
                fill="#333333"
                strokeWidth="0.0391"
              ></path>
            </svg>
            <p className="mb-3 fw-medium">
              Drag & Drop 
              </p>
            <span>Or</span>
            <br></br>
            <button
              type="button"
              className="btn btn-outline-primary px-4"
              onClick={() => inputRef.current?.click()}
              
            >
              Click to Upload
            </button>
            <br/>
            <span className="support">Supports: JPEG, JPG, PNG </span>
            
          </div>

           {/* Preview Section  */}
          {previewUrl && (
            <div className="mt-4 d-flex align-items-center gap-4 border-top pt-4">
              <img
                className="img-thumbnail rounded-3"
                style={{ width: "350px", height: "150px", objectFit: "cover" }}
                src={previewUrl}
              />
              <div className="flex-fill">
                <div className="fw-bold fs-5">{file?.name}</div>
                <div className="text-muted small mb-3">
                  {file ? `${Math.round(file.size / 1024)} KB ` : ""}
                </div>

                <div className="d-flex gap-3">
                  <button
                    className="btn btn-primary "
                    onClick={analyze}
                    disabled={loading}
                  >
                    {loading ? "Analyzing…" : "Analyze"}
                  </button>
                  <button
                    className="btn btn-outline-danger "
                    onClick={clearFile}
                    disabled={loading}
                  >
                    Clear
                  </button>
                </div>

                {err && (
                  <div className="alert alert-danger mt-3 py-1 small">{err}</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Result Modal */}
      {data && showModal && (
        <div
          className="modal fade show d-block  "
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.8) " }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered ">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detection Result</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="text-muted small">Top Label</div>
                    <div className="fw-600">{data.top_label}</div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted small">Confidence</div>
                    <div className="fw-600">{prettyConfidence}</div>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6 text-center border p-2 rounded">
                    <div className="small text-muted">Plant</div>
                    <div className="fw-600">{data.crop}</div>
                  </div>
                  <div className="col-6 text-center border p-2 rounded">
                    <div className="small text-muted">Status</div>
                    <div className="fw-600">{data.status}</div>
                  </div>
                </div>

                {data.note && (
                  <div className="alert alert-warning small py-1">{data.note}</div>
                )}

                <h6 className="mt-3 small text-muted">Top predictions</h6>
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Label</th>
                      <th className="text-end">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.predictions || []).map((p, i) => (
                      <tr key={i}>
                        <td>{p.label}</td>
                        <td className="text-end">
                          {Math.round(p.confidence * 10000) / 100}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}