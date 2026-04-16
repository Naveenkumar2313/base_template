import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';

// Updated Arduino code to match the simulation's wiring
const ledbtncodeSnippet = `/*
  Push-button controlled LED
  
  This code reads the state of a push-button connected to pin 7.
  When the button is pressed, it turns on an LED connected to pin 12.
  When the button is released, the LED turns off.
*/

const int buttonPin = 7; // The number of the push-button pin
const int ledPin = 12;   // The number of the LED pin

// Variable for storing the button's state
int buttonState = 0;

void setup() {
  // Initialize the LED pin as an output
  pinMode(ledPin, OUTPUT);
  // Initialize the push-button pin as an input
  // In a real circuit, a pull-down resistor would be needed for this setup.
  pinMode(buttonPin, INPUT);
  digitalWrite(1, HIGH); // Power for the button (Acts as 5v)
}

void loop() {
  // Read the state of the push-button value
  buttonState = digitalRead(buttonPin);

  // Check if the push-button is pressed.
  // If it is, the buttonState is HIGH
  if (buttonState == HIGH) {
    // Turn LED on
    digitalWrite(ledPin, HIGH);
  } else {
    // Turn LED off
    digitalWrite(ledPin, LOW);
  }
}
`;

const LEDBtn_Monoco = () => {
  const [code, setCode] = useState(ledbtncodeSnippet);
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
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'led_button_control.ino';
    document.body.appendChild(a);
a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <h3>Arduino Code</h3>
      <Editor
        height="400px"
        language="cpp"
        value={code}
        onChange={(value) => setCode(value ?? '')}
        theme="vs-dark"
        options={{ fontSize: 14, minimap: { enabled: false } }}
      />
      <div ref={toastRef} style={{ visibility: 'hidden', opacity: 0, position: 'fixed', bottom: 30, right: 30, backgroundColor: '#333', color: '#fff', padding: '10px 16px', borderRadius: 8, zIndex: 999 }}></div>
      <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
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

export default LEDBtn_Monoco;