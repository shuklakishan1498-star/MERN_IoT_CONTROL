import axios from "axios";
import { useState, useEffect } from "react";
import "./App.css";

function App() {

  const [steps, setSteps] = useState(200);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("SYSTEM IDLE");

  const moveMotor = () => {
    axios.post("http://localhost:5000/motor", { steps });
  };

  const buzzerOn = () => {
    axios.post("http://localhost:5000/buzzer", { state: "ON" });
  };

  const buzzerOff = () => {
    axios.post("http://localhost:5000/buzzer", { state: "OFF" });
  };

  const updateOLED = () => {
    axios.post("http://localhost:5000/oled", { text });
  };

  const startProcess = () => {
    setStatus("PROCESS RUNNING...");
    axios.post("http://localhost:5000/process");
  };

  useEffect(() => {
    const interval = setInterval(() => {
      axios.get("http://localhost:5000/status")
        .then(res => {
          if (res.data.message) {
            setStatus(res.data.message);
          }
        });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard">

      <h1 className="title">KISHAN JEE INDUSTRIAL CONTROL PANEL</h1>

      <div className="grid">

        {/* Manual Section */}
        <div className="card">
          <h2>Manual Component Testing</h2>

          <div className="control-group">
            <label>Motor Steps</label>
            <input
              type="number"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
            />
            <button className="primary" onClick={moveMotor}>
              Move Motor
            </button>
          </div>

          <div className="control-group">
            <button className="green" onClick={buzzerOn}>Buzzer ON</button>
            <button className="red" onClick={buzzerOff}>Buzzer OFF</button>
          </div>

          <div className="control-group">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="OLED Message"
            />
            <button className="primary" onClick={updateOLED}>
              Update OLED
            </button>
          </div>
        </div>

        {/* Process Section */}
        <div className="card">
          <h2>Automated Process</h2>

          <button className="start-btn" onClick={startProcess}>
            START PROCESS
          </button>

          <div className="status-panel">
            <h3>LIVE PROCESS MESSAGE FROM PCB TO WEB</h3>
            <p style={{ whiteSpace: "pre-line" }}>{status}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;