import React, { useState } from 'react';
import INVC from './INVC'; // Assuming your simulation component is named INVC.jsx

const INVC_template = () => {
  const [activePage, setActivePage] = useState('aim');

  const renderContent = () => {
    switch (activePage) {
      case 'aim':
        return (
          <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
            <h2>Aim</h2>
            <p>
              The primary aim of this simulation is to understand and visualize the operation of an <strong>inverting voltage comparator</strong> using an operational amplifier (Op-Amp).
            </p>
            <p>
              This tool helps users understand how an inverting comparator works by:
            </p>
            <ul>
              <li>Comparing a continuous sinusoidal input voltage V_in against a user-defined DC reference voltage V_ref.</li>
              <li>Observing how the output voltage V_out switches between positive and negative saturation levels +V_sat and -V_sat.</li>
              <li>Visualizing the input sine wave and the resulting output square wave on a simulated dual-channel oscilloscope.</li>
              <li>Allowing real-time adjustments to the input amplitude and reference voltage to see their immediate effect on the output.</li>
            </ul>
          </div>
        );
      case 'theory':
        return (
          <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
            <h2>Theory</h2>
            <p>
              A <strong>voltage comparator</strong> is a circuit that compares two input voltages and outputs a digital signal indicating which is larger. It forms the basis of many analog-to-digital converters and signal processing circuits.
            </p>
            <h3>Working Mechanism</h3>
            <p>
              In an <strong>inverting comparator</strong>, the dynamic input signal V_in is applied to the Op-Amp's inverting (-) terminal, while a stable reference voltage V_ref is applied to the non-inverting (+) terminal.
            </p>
            <p>
              An Op-Amp used without feedback has a very high open-loop gain. The output voltage is determined by the difference between its inputs.
            </p>
            <p>
              Because this gain is practically infinite, any tiny difference between V_in and V_ref causes the output to swing to its maximum or minimum possible voltage, limited by the power supply. These limits are called saturation voltages +V_sat and -V_sat.
            </p>
            <ul>
              <li>When <strong>V_in is less than V_ref </strong>, the output swings to positive saturation: <strong>V_out = +V_sat</strong>.</li>
              <li>When <strong>V_in is greater than V_ref </strong>, the output swings to negative saturation: <strong>V_out = -V_sat</strong>.</li>
            </ul>
            <p>
              This behavior effectively converts an analog sine wave input into a digital square wave output, which is why this circuit is also known as a <strong>sine-to-square-wave converter</strong>.
            </p>
          </div>
        );
      case 'procedure':
        return (
          <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
            <h2>Procedure</h2>
            <p>
              This simulation allows you to virtually connect and test an inverting comparator circuit.
            </p>
            <h3>Step-by-Step Guide</h3>
            <ol>
              <li><strong>Navigate to the "Simulation" Tab:</strong> Click the "Simulation" button in the top navigation bar to open the workspace.</li>
              <li>
                <strong>Make Connections:</strong> Connect the probes to the circuit:
                <ul>
                  <li>Voltmeter Positive (Pin 1) ↔ Circuit Input (Pin 3)</li>
                  <li>Voltmeter Ground (Pin 2) ↔ Circuit Ground (Pin 4)</li>
                  <li>Oscilloscope Channel 1 (Pin 5) ↔ Circuit Output (Pin 7)</li>
                  <li>Oscilloscope Ground (Pin 6) ↔ Circuit Ground (Pin 8)</li>
                </ul>
              </li>
              <li><strong>Check and Start:</strong> Click "Check Connections", then "Start Simulation".</li>
              <li><strong>Power On the Circuit:</strong> Click "Power ON" to display the waveforms.</li>
              <li>
                <strong>Interact with Controls:</strong>
                <ul>
                  <li>Adjust the "Input Amplitude" slider.</li>
                  <li>Adjust the "Reference Voltage" slider.</li>
                </ul>
              </li>
              <li><strong>Observe the Graph:</strong> See how the output wave switches based on input vs reference.</li>
              <li><strong>Graph Controls:</strong> Use "Overlap/Separate Graphs" and "Pause/Resume Graph".</li>
            </ol>
          </div>
        );
      case 'simulation':
        return <INVC />;
      case 'feedback':
        return <Section title="Feedback" text="Please submit your feedback about this simulation." />;
      default:
        return null;
    }
  };

  return (
    <div>
      <Navbar setActivePage={setActivePage} />
      <div style={{ textAlign:"center", fontSize:"20px", marginTop:"10px" }}>
        <b>INVERTING COMPARATOR</b>
      </div>
      <div>{renderContent()}</div>
    </div>
  );
};

const Navbar = ({ setActivePage }) => (
  <nav style={styles.navbar}>
    <button onClick={() => setActivePage('aim')}>Aim</button>
    <button onClick={() => setActivePage('theory')}>Theory</button>
    <button onClick={() => setActivePage('procedure')}>Procedure</button>
    <button onClick={() => setActivePage('simulation')}>Simulation</button>
    <button onClick={() => setActivePage('feedback')}>Feedback</button>

    {/* ✅ Static PDF link */}
    <a 
      href="/manual/Inverting-comparator-manual.pdf" 
      download 
    >
      <button>Download Manual</button>
    </a>
  </nav>
);

const Section = ({ title, text }) => (
  <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
    <h2>{title}</h2>
    <p style={{ whiteSpace: 'pre-line' }}>{text}</p>
  </div>
);

const styles = {
  navbar: {
    display: 'flex',
    gap: '10px',
    backgroundColor: '#333',
    padding: '10px',
    color: '#fff',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
};

export default INVC_template;
