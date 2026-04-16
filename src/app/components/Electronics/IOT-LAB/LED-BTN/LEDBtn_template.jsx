import React, { useState } from 'react';
import LEDBtn from './LEDBtn';
import LEDBtn_Monoco from './LEDBtn_Monoco';

const LEDBtn_template = () => {
  const [activePage, setActivePage] = useState('aim');

  const renderContent = () => {
    switch (activePage) {
      case 'aim':
        return (
          <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
            <h2>Aim</h2>
            <p>
              The primary aim of this simulation is to provide a hands-on understanding of how to use a <strong>push-button switch</strong> to control an LED with an Arduino microcontroller.
            </p>
            <p>This tool helps users learn and visualize:</p>
            <ul>
              <li>The correct way to wire an Arduino, resistor, push-button, and LED to create a user-controlled circuit.</li>
              <li>The concept of a digital input (reading the button state) and a digital output (controlling the LED).</li>
              <li>How to implement simple conditional logic in code (if the button is pressed, turn on the light).</li>
              <li>The resulting digital signal on a real-time voltage vs. time graph.</li>
            </ul>
          </div>
        );
      case 'theory':
        return (
          <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
            <h2>Theory</h2>
            <p>
              This simulation demonstrates a circuit where an Arduino board reads a digital input from a push-button to control a digital output (an LED).
            </p>
            <h3>Components</h3>
            <ul>
              <li><strong>Arduino UNO:</strong> The microcontroller used to run the code. It reads the button's state on an input pin and writes a state to the LED's output pin.</li>
              <li><strong>LED (Light Emitting Diode):</strong> The output component that lights up when it receives a HIGH signal (5V).</li>
              <li><strong>Resistor:</strong> A current-limiting resistor is used in series with the LED to protect it from drawing too much current from the Arduino's 5V pin.</li>
              <li><strong>Push-button:</strong> A simple switch that completes a circuit when pressed. In this simulation, pressing the button sends a HIGH signal to an input pin on the Arduino.</li>
            </ul>
            <h3>Circuit Function</h3>
            <p>
              When the simulation is running, the Arduino code continuously checks the state of its input pin connected to the button.
            </p>
            <p>
              When the <strong>"ON" button is pressed</strong>, the input pin reads a HIGH signal. The code detects this change and then sends a HIGH (5V) signal from its output pin to the LED, turning it on. Releasing the button causes the input pin to go LOW, and the code responds by sending a LOW (0V) signal to the LED, turning it off.
            </p>
          </div>
        );
      case 'procedure':
        return (
          <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
            <h2>Procedure</h2>
            <p>
              This simulation allows you to virtually build and run a push-button controlled LED circuit. Follow these steps to complete the experiment.
            </p>
            <h3>Step-by-Step Guide</h3>
            <ol>
              <li><strong>Navigate to the "Simulation" Tab.</strong></li>
              <li>
                <strong>Wire the Circuit:</strong> Click on the red pins to connect the components. You must make the following five connections:
                <ul>
                  <li>Arduino Digital Pin <strong>D12</strong> ↔️ One end of the <strong>Resistor</strong>.</li>
                  <li>The other end of the <strong>Resistor</strong> ↔️ The <strong>LED Anode</strong> (positive leg).</li>
                  <li>The <strong>LED Cathode</strong> (negative leg) ↔️ The Arduino <strong>GND</strong> (Ground) pin.</li>
                  <li>One pin of the <strong>Push-button</strong> ↔️ Arduino Digital Pin <strong>D7</strong>.</li>
                  <li>The other pin of the <strong>Push-button</strong> ↔️ Arduino Digital Pin <strong>D1</strong>.</li>
                </ul>
              </li>
              <li>
                <strong>Verify Your Connections:</strong> Click the <strong>"Verify Connection"</strong> button. A success message will appear if the wiring is correct, and the "Start Simulation" button will be enabled.
              </li>
              <li>
                <strong>Run the Simulation:</strong> Click the <strong>"Start Simulation"</strong> button.
              </li>
              <li>
                <strong>Test the Circuit:</strong> Press and hold the black <strong>"ON"</strong> button. The LED should light up, and the graph should show a 5V signal. Release the button, and the LED will turn off while the graph shows a 0V signal.
              </li>
              <li>
                <strong>Control the Simulation:</strong> Use "Stop Simulation" to halt the experiment or "Reset Connections" to clear all wires and start over.
              </li>
              <li>
                <strong>Review the Code:</strong> Navigate to the <strong>"Code"</strong> tab to see the Arduino code that corresponds to this circuit.
              </li>
            </ol>
          </div>
        );
      case 'simulation':
        return <LEDBtn />;
      case 'Code':
        return <LEDBtn_Monoco />;
      case 'feedback':
        return <Section title="Feedback" text="Please submit your feedback about this simulation." />;
      default:
        return null;
    }
  };

  return (
    <div>
      <Navbar setActivePage={setActivePage} />
      <div style={{ textAlign: "center", fontSize: "20px", marginTop: "10px" }}><b>LED SWITCH INTERFACE</b></div>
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
    <button onClick={() => setActivePage('Code')}>Code</button>
    <button onClick={() => setActivePage('feedback')}>Feedback</button>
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

export default LEDBtn_template;