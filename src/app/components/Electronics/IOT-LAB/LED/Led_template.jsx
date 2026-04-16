import React, { useState } from 'react';
import LEDSim from './LEDSim';
import Led_Monoco from './Led_Monoco';

const Led_template = () => {
    const [activePage, setActivePage] = useState('aim');
    const [showExamples, setShowExamples] = useState(false);
  
    const renderContent = () => {
      switch (activePage) {
        case 'aim':
  return (
    <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
    <h2>Aim</h2>
    <p>
      The primary aim of this simulation is to provide a hands-on understanding of a basic electronic circuit. It demonstrates how to correctly interface an <strong>LED (Light Emitting Diode)</strong> with an Arduino microcontroller.
    </p>

    <p>
      This tool helps users learn and visualize:
    </p>
    <ul>
      <li>The correct way to wire an Arduino, resistor, and LED to create a functional circuit.</li>
      <li>The fundamental role of each component, especially the importance of a <strong>current-limiting resistor</strong>.</li>
      <li>How to control an output (the LED) using Arduino code.</li>
      <li>The relationship between the code's logic and the physical behavior of the circuit (i.e., the LED blinking).</li>
      <li>Real-time voltage changes across the LED plotted on a graph.</li>
    </ul>

    <p>
      This simulation is especially useful for:
    </p>
    <ul>
      <li><strong>Students and beginners</strong> learning about basic electronics and microcontrollers for the first time.</li>
      <li><strong>Hobbyists</strong> looking to prototype a simple circuit virtually before building it physically.</li>
      <li><strong>Educators</strong> seeking an interactive tool to demonstrate circuit principles.</li>
    </ul>
  </div>
  );
          case 'theory':
  return (
    <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
    <h2>Theory</h2>

    <p>
      This simulation demonstrates a fundamental circuit where an Arduino board is used to control an LED. The theory involves understanding the role of each component and how they work together.
    </p>

    <h3>Components</h3>
    <ul>
      <li>
        <strong>Arduino UNO:</strong> A microcontroller board that acts as the "brain" of the circuit. We use a digital pin (Pin 2) set to <strong>OUTPUT</strong> mode. When the pin is set to <strong>HIGH</strong>, it supplies 5 Volts (5V). When set to <strong>LOW</strong>, it supplies 0 Volts (0V).
      </li>
      <li>
        <strong>LED (Light Emitting Diode):</strong> A semiconductor that emits light when current flows through it. It's a diode, meaning current can only flow in one direction. It has two legs:
        <ul>
          <li><strong>Anode (+):</strong> The longer leg, which connects towards the positive side of the circuit (the Arduino pin).</li>
          <li><strong>Cathode (-):</strong> The shorter leg, which connects towards the negative side (Ground).</li>
        </ul>
      </li>
      <li>
        <strong>Resistor:</strong> A passive electrical component that creates resistance in the flow of electric current. Its role here is crucial: it acts as a <strong>current-limiting resistor</strong>. An LED cannot handle the full 5V from the Arduino directly; it would draw too much current and burn out. The resistor reduces the current to a safe level.
      </li>
    </ul>

    <h3>Ohm's Law and Circuit Function</h3>
    <p>
      The circuit works by creating a complete path for current to flow. When Pin 2 is HIGH (5V), the current flows from the pin, through the resistor, through the LED (from anode to cathode), and finally to the <strong>GND (Ground)</strong> pin on the Arduino, completing the circuit and lighting the LED.
    </p>
  </div>
  );
          
  case 'procedure':
    return (
      <div style={{ maxWidth: '800px', margin: 'auto', textAlign: 'left' }}>
    <h2>Procedure</h2>

    <p>
      This simulation allows you to virtually build and run a simple LED circuit. Follow these steps to complete the experiment.
    </p>

    <h3>Step-by-Step Guide</h3>
    <ol>
      <li>
        <strong>Navigate to the "Simulation" Tab:</strong> Begin by clicking on the "Simulation" button in the top navigation bar to open the main workspace.
      </li>
      <li>
        <strong>Wire the Circuit:</strong> Your goal is to connect the components correctly. Click on a red pin to start a wire, and click on another red pin to complete the connection. You must make the following three connections:
        <ul>
          <li>Arduino Digital Pin <strong>D2</strong> ↔️ One end of the <strong>Resistor</strong>.</li>
          <li>The other end of the <strong>Resistor</strong> ↔️ The <strong>LED Anode</strong> (positive, longer leg).</li>
          <li>The <strong>LED Cathode</strong> (negative, shorter leg) ↔️ The Arduino <strong>GND</strong> (Ground) pin.</li>
        </ul>
        The wiring logic will automatically route the wires around the components.
      </li>
      <li>
        <strong>Verify Your Connections:</strong> Once you have made the three connections, click the <strong>"Verify Connection"</strong> button.
        <ul>
            <li>If your wiring is correct, you will see a success message, and the "Start Simulation" button will be enabled.</li>
            <li>If there is an error, a message will ask you to check your connections. You can click "Reset Connections" to start over.</li>
        </ul>
      </li>
      <li>
        <strong>Run the Simulation:</strong> Click the now-enabled <strong>"Start Simulation"</strong> button.
        <ul>
            <li>The LED on the screen will begin to blink (2 seconds on, 2 seconds off).</li>
            <li>A real-time graph will appear below, plotting the voltage signal sent to the LED over time.</li>
        </ul>
      </li>
      <li>
        <strong>Control the Simulation:</strong>
        <ul>
            <li>Click <strong>"Stop Simulation"</strong> to halt the blinking and hide the graph without losing your connections. You can press "Start Simulation" again to resume.</li>
            <li>Click <strong>"Reset Connections"</strong> to clear all wires and start the experiment from the beginning.</li>
        </ul>
      </li>
      <li>
        <strong>Review the Code:</strong> Navigate to the <strong>"Code"</strong> tab to see the Arduino code that runs this simulation. You can copy it to your clipboard or download it as an `.ino` file to use with a physical Arduino board.
      </li>
    </ol>
  </div>
    );  
        case 'simulation':
          return <LEDSim />;
        case 'Code':
          return <Led_Monoco />;
        case 'feedback':
          return <Section title="Feedback" text="Please submit your feedback about this simulation." />;
        default:
          return null;
      }
    };
  
    return (
      <div>
        <Navbar setActivePage={setActivePage} showExamples={showExamples} setShowExamples={setShowExamples} />
        <div style={{textAlign:"center", fontSize:"20px", marginTop:"10px"}}><b>LED SIMULATION</b></div>
        <div >{renderContent()}</div>
      </div>
    );
  };
  
  const Navbar = ({ setActivePage, showExamples, setShowExamples }) => (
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
    dropdown: {
      position: 'absolute',
      top: '100%',
      left: 0,
      backgroundColor: '#444',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
      boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
    },
  };

export default Led_template;
