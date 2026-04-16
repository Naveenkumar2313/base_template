import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';

// The specific Arduino code for the blinking LED circuit
const arduinoCodeSnippet = `/*
  Blinking LED Simulation
  
  This code turns on the LED connected to pin 2 for two seconds, 
  then turns it off for two seconds, repeatedly.
*/

// The setup function runs once when you press reset or power the board
void setup() {
  // Initialize digital pin 2 as an output.
  pinMode(2, OUTPUT);
}

// The loop function runs over and over again forever
void loop() {
  digitalWrite(2, HIGH);   // Turn the LED on (HIGH is the voltage level)
  delay(2000);             // Wait for two seconds
  digitalWrite(2, LOW);    // Turn the LED off by making the voltage LOW
  delay(2000);             // Wait for two seconds
}
`;

const Led_Monoco = () => {
  const [code, setCode] = useState(arduinoCodeSnippet);
  const toastRef = useRef(null);

  const showToast = (msg) => {
    const toast = toastRef.current;
    if (!toast) return;
    toast.innerText = msg;
    toast.style.visibility = 'visible';
    toast.style.opacity = '1';
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.visibility = 'hidden';
    }, 2000);
  };

  const handleDownloadCode = () => {
    if (!code) return;

    // Create a blob from the code content
    const blob = new Blob([code], { type: 'text/plain' });

    // Create a URL for the blob
    const url = URL.createObjectURL(blob);

    // Create a temporary anchor element and trigger the download
    const a = document.createElement('a');
    a.href = url;
    a.download = 'led_simulation.ino'; // Set the file name
    document.body.appendChild(a);
    a.click();

    // Clean up by removing the element and revoking the URL
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <h3>Arduino Code</h3>
      <Editor
        height="400px"
        // Arduino code is based on C++, so we use 'cpp' for syntax highlighting
        language="cpp"
        value={code}
        onChange={(value) => setCode(value ?? '')}
        theme="vs-dark"
        options={{ fontSize: 14, minimap: { enabled: false } }}
      />

      <div ref={toastRef} style={{ visibility: 'hidden', opacity: 0, position: 'fixed', bottom: 30, right: 30, backgroundColor: '#333', color: '#fff', padding: '10px 16px', borderRadius: 8, zIndex: 999 }}>
        {/* Toast message will be set by showToast function */}
      </div>

      <div style={{ marginTop: '10px' }}>
        <button onClick={() => {
          if (!code) return;
          navigator.clipboard.writeText(code).then(() => {
            showToast("✅ Code copied to clipboard!");
          }).catch(() => {
            showToast("❌ Copy failed.");
          });
        }}>
          📋 Copy Code
        </button>

        <button onClick={handleDownloadCode}>
          💾 Download Code
        </button>
        
      </div>

    </div>
  );
};

export default Led_Monoco;