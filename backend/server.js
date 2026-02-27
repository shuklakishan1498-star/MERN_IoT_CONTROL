const express = require("express");
const cors = require("cors");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

const app = express();
app.use(cors());
app.use(express.json());

const port = new SerialPort({
  path: "COM8",   // CHANGE IF NEEDED
  baudRate: 115200
});

const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

let lastMessage = "";

// Receive from PCB
parser.on("data", data => {
  console.log("From Device:", data);

  if (data.startsWith("PROCESS:")) {
    const number = data.split(":")[1];
    lastMessage =
      "LIVE PROCESS MESSAGE FROM PCB TO WEB\n" +
      "Process " + number + " Completed";
  }
});

// -------- Manual APIs --------
app.post("/motor", (req, res) => {
  port.write(`M:FW:${req.body.steps}\n`);
  res.send("Motor command sent");
});

app.post("/buzzer", (req, res) => {
  if (req.body.state === "ON")
    port.write("B:ON\n");
  else
    port.write("B:OFF\n");

  res.send("Buzzer command sent");
});

app.post("/oled", (req, res) => {
  port.write(`O:${req.body.text}\n`);
  res.send("OLED command sent");
});

// -------- Process API --------
app.post("/process", (req, res) => {
  port.write("PROCESS:START\n");
  res.send("Process Started");
});

// -------- Status API --------
app.get("/status", (req, res) => {
  res.json({ message: lastMessage });
});

app.listen(5000, () => console.log("Server running on 5000"));