import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import './INVC.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const pinData = [
  { id: '1', label: 'V+', color: 'red', style: { top: '288px', left: '93.5px' } },
  { id: '2', label: 'V-', color: 'black', style: { top: '288px', left: '57px' } },
  { id: '3', label: 'Vin', color: 'red', style: { top: '211px', left: '258px' } },
  { id: '4', label: 'GND', color: 'black', style: { top: '279.5px', left: '260.5px' } },
  { id: '5', label: 'CH1', color: 'red', style: { top: '293px', left: '979px' } },
  { id: '6', label: 'GND', color: 'black', style: { top: '293px', left: '1038px' } },
  { id: '7', label: 'Vout', color: 'red', style: { top: '208.5px', left: '848px' } },
  { id: '8', label: 'GND', color: 'black', style: { top: '324.5px', left: '845px' } },
];

const vRefDatasetOptions = {
  label: 'V_ref',
  borderColor: 'cyan',
  borderDash: [5, 5],
  borderWidth: 1.5,
  pointRadius: 0,
};

const ScreenshotModal = ({ screenshots, onClose, onDownload }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [screenshots]);

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? screenshots.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastSlide = currentIndex === screenshots.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  if (!screenshots || screenshots.length === 0) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Captured Graphs</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="carousel-container">
            {screenshots.length > 1 && <button className="carousel-arrow left" onClick={goToPrevious}>&#10094;</button>}
            <img src={screenshots[currentIndex]} alt={`Screenshot ${currentIndex + 1}`} className="carousel-image" />
            {screenshots.length > 1 && <button className="carousel-arrow right" onClick={goToNext}>&#10095;</button>}
          </div>
        </div>
        <div className="modal-footer">
            <span className="carousel-indicator">{currentIndex + 1} / {screenshots.length}</span>
            <div>
                <button onClick={onDownload} className="modal-button primary">Download All (.zip)</button>
                <button onClick={onClose} className="modal-button secondary">Close</button>
            </div>
        </div>
      </div>
    </div>
  );
};

const INVC = () => {
  const [connections, setConnections] = useState([]);
  const [firstPin, setFirstPin] = useState(null);
  const [isConnectionCheckSuccess, setIsConnectionCheckSuccess] = useState(false);
  const [isSimulationVisible, setIsSimulationVisible] = useState(false);
  
  const [vInAmplitude, setVInAmplitude] = useState(10); 
  const [vRef, setVRef] = useState(2);
  const [powerOn, setPowerOn] = useState(false);
  const [toast, setToast] = useState({ show: false, message: ''});
  const [isGraphOverlapped, setIsGraphOverlapped] = useState(false);
  const [isGraphPaused, setIsGraphPaused] = useState(false);
  const [readings, setReadings] = useState([]);
  const [screenshots, setScreenshots] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const POSITIVE_VSAT = 12;
  const NEGATIVE_VSAT = -12;

   const [inputChartData, setInputChartData] = useState({ labels: [], datasets: [
          { label: 'CH1: V_in', data: [], borderColor: 'yellow', tension: 0.1, pointRadius: 0 },
          { ...vRefDatasetOptions, data: [] }
        ]});
        const [outputChartData, setOutputChartData] = useState({ labels: [], datasets: [{ label: 'CH2: V_out', data: [], borderColor: 'red', stepped: true, pointRadius: 0 }] });
      
        const inputChartOptions = {
          responsive: true, maintainAspectRatio: false, animation: false,
          plugins: { legend: { display: false }, title: { display: true, text: 'CH1: Input Waveform', color: 'yellow' }},
          scales: {
            y: { min: -15, max: 15, grid: { color: 'rgba(0, 255, 0, 0.2)'}, ticks: { color: 'yellow', stepSize: 5 },title: { display: true, text: 'Voltage (V)', color: '#00ff00' }},
            x: { display: false, grid: { color: 'rgba(0, 255, 0, 0.2)'}},
          },
          elements: { line: { borderWidth: 2 }},
        };
      
        const outputChartOptions = {
          responsive: true, maintainAspectRatio: false, animation: false,
          plugins: { legend: { display: false }, title: { display: true, text: 'CH2: Output Waveform', color: 'red' }},
          scales: {
            y: { min: -15, max: 15, grid: { color: 'rgba(0, 255, 0, 0.2)'}, ticks: { color: 'red', stepSize: 5 },title: { display: true, text: 'Voltage (V)', color: '#00ff00' }},
            x: { display: false, grid: { color: 'rgba(0, 255, 0, 0.2)'}},
          },
          elements: { line: { borderWidth: 2 }},
        };
      
        const overlappedChartOptions = {
          responsive: true, maintainAspectRatio: false, animation: false,
          plugins: {
            legend: { position: 'top', labels: { color: 'yellow', font: { size: 14 }}},
            title: { display: true, text: 'Oscilloscope View', color: '#00ff00', font: { size: 18 }},
          },
          scales: {
            y: {
              min: -15, max: 15, title: { display: true, text: 'Voltage (V)', color: '#00ff00' },
              grid: { color: 'rgba(0, 255, 0, 0.2)'},
              ticks: { color: '#00ff00', stepSize: 5 },
              afterBuildTicks: axis => { axis.ticks.push({ value: 0, label: ' 0V' }); }
            },
            x: { display: false, grid: { color: 'rgba(0, 255, 0, 0.2)'}},
          },
          elements: { line: { borderWidth: 2 }},
        };
  
  const combinedChartData = {
    labels: inputChartData.labels,
    datasets: [ inputChartData.datasets[0], outputChartData.datasets[0], inputChartData.datasets[1] ],
  };

  const canvasRef = useRef(null);
  const pinRefs = useRef({});
  const timeRef = useRef(0);
  const plotRef = useRef(null);
  const tableRef = useRef(null);
  const circuitRef = useRef(null);

  useEffect(() => {
    // Only add readings if the simulation is running
    if (powerOn && isSimulationVisible) {
      if (readings.length >= 10) {
        showToast("You can only add a maximum of 10 readings.");
        return;
      }

      const newReading = {
        sno: readings.length + 1,
        vIn: vInAmplitude,
        inFreq: "1 kHz",
        vOut: `±${POSITIVE_VSAT.toFixed(2)} V`,
        outFreq: "1 kHz",
      };
      setReadings(prevReadings => [...prevReadings, newReading]);
    }
  }, [vInAmplitude]); // This effect runs whenever the input amplitude changes

  useEffect(() => {
    let chartInterval;
    if (powerOn && isSimulationVisible && !isGraphPaused) {
      chartInterval = setInterval(() => {
        timeRef.current += 0.15; 
        const currentTime = timeRef.current;
        const currentVin = vInAmplitude * Math.sin(currentTime);
        const currentVout = currentVin > vRef ? NEGATIVE_VSAT : POSITIVE_VSAT;
        setInputChartData(prevData => {
          const newLabels = [...(prevData.labels || []), currentTime.toFixed(2)];
          const newVinData = [...(prevData.datasets[0].data || []), currentVin];
          const newVrefData = new Array(newLabels.length).fill(vRef);
          if (newLabels.length > 100) { newLabels.shift(); newVinData.shift(); }
          return { 
            labels: newLabels, 
            datasets: [ { ...prevData.datasets[0], data: newVinData }, { ...prevData.datasets[1], data: newVrefData } ]
          };
        });
        setOutputChartData(prevData => {
          const newLabels = [...(prevData.labels || []), currentTime.toFixed(2)];
          const newVoutData = [...(prevData.datasets[0].data || []), currentVout];
          if (newLabels.length > 100) { newLabels.shift(); newVoutData.shift(); }
          return { labels: newLabels, datasets: [{ ...prevData.datasets[0], data: newVoutData }]};
        });
      }, 50);
    }
    return () => clearInterval(chartInterval);
  }, [powerOn, isSimulationVisible, vInAmplitude, vRef, isGraphPaused]);

  const drawWire = useCallback((pin1Id, pin2Id) => {
      const pin1El = pinRefs.current[pin1Id];
      const pin2El = pinRefs.current[pin2Id];
      const canvas = canvasRef.current;
      if (!pin1El || !pin2El || !canvas) return;
      const ctx = canvas.getContext('2d');
      const rect1 = pin1El.getBoundingClientRect();
      const rect2 = pin2El.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const startX = rect1.left + rect1.width / 2 - canvasRect.left;
      const startY = rect1.top + rect1.height / 2 - canvasRect.top;
      const endX = rect2.left + rect2.width / 2 - canvasRect.left;
      const endY = rect2.top + rect2.height / 2 - canvasRect.top;
      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;
      const curveFactor = 75;
      let cpX, cpY;
      if (['1', '2', '3', '4'].includes(pin1Id) || ['1', '2', '3', '4'].includes(pin2Id)) {
        cpX = midX - curveFactor;
      } else {
        cpX = midX + curveFactor;
      }
      cpY = midY + 50;
      const startPin = pinData.find(p => p.id === pin1Id) || pinData.find(p => p.id === pin2Id);
      ctx.strokeStyle = startPin?.color || 'black';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(cpX, cpY, endX, endY);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }, []);
    
    useEffect(() => {
      const canvas = canvasRef.current;
      if(!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      connections.forEach(([p1, p2]) => drawWire(p1, p2));
    }, [connections, drawWire]);
    
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const container = canvas.parentElement;
      const resizeCanvas = () => {
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;
        connections.forEach(([p1,p2]) => drawWire(p1,p2));
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      return () => window.removeEventListener('resize', resizeCanvas);
    }, [connections, drawWire]);
    
    const handlePinClick = (pinId) => {
      if (isSimulationVisible) return;
      if (!firstPin) {
        setFirstPin(pinId);
      } else {
        if (firstPin !== pinId) {
          setConnections(prev => [...prev, [firstPin, pinId]]);
        }
        setFirstPin(null);
      }
    };
  
  const showToast = (message) => {
    setToast({ show: true, message });
    setTimeout(() => {
      setToast({ show: false, message: '' });
    }, 3000);
  };
  
  const handleCheckConnection = () => {
    const correctConnections = [ ["1", "3"], ["2", "4"], ["5", "7"], ["6", "8"] ];
    const isMatch = correctConnections.length === connections.length && 
                    correctConnections.every(pair => connections.some(conn => (conn.includes(pair[0]) && conn.includes(pair[1]))));
    if (isMatch) {
      showToast("✅ Connections are correct! You can now start the simulation.");
      setIsConnectionCheckSuccess(true);
    } else {
      showToast("⚠️ Incorrect connections. Please try again.");
      setIsConnectionCheckSuccess(false);
    }
  };

  const handleStartSimulation = () => {
    if (isConnectionCheckSuccess) {
      setIsSimulationVisible(true);
    }
  };

  const handleReset = () => {
      setConnections([]);
      setFirstPin(null);
      setIsSimulationVisible(false);
      setIsConnectionCheckSuccess(false);
      setPowerOn(false);
      setVInAmplitude(10);
      setVRef(2);
      setInputChartData({ labels: [], datasets: [ { ...inputChartData.datasets[0], data: [] }, { ...vRefDatasetOptions, data: [] } ] });
      setOutputChartData({ labels: [], datasets: [{ ...outputChartData.datasets[0], data: [] }] });
      setIsGraphOverlapped(false);
      setIsGraphPaused(false);
      setReadings([]); // Clear readings on reset
      timeRef.current = 0;
  };

  const handleClearTable = () => {
    setReadings([]);
  };

  const handlePowerToggle = () => {
   const newPowerState = !powerOn;
   setPowerOn(newPowerState);
   if (!newPowerState) {
       setIsGraphPaused(false);
   } else {
       // Add the first reading when power is turned on
       if (readings.length === 0) {
           setReadings([{
               sno: 1, vIn: vInAmplitude, inFreq: "1 kHz",
               vOut: `±${POSITIVE_VSAT.toFixed(2)} V`, outFreq: "1 kHz",
           }]);
       }
   }
 };

const handleCaptureGraph = () => {
const plotElement = plotRef.current;
if (!plotElement) {
   showToast("Error: Cannot find graph element.");
   return;
};

html2canvas(plotElement, { 
   backgroundColor: '#000',
   useCORS: true 
}).then(canvas => {
 const image = canvas.toDataURL('image/png');
 setScreenshots(prev => {
   const newScreenshots = prev.length >= 5 ? prev.slice(1) : prev;
   return [...newScreenshots, image];
 });
 showToast("✅ Graph captured!");
});
};

const handleDownloadPackage = () => {
const zip = new JSZip();
screenshots.forEach((dataUrl, index) => {
   const base64Data = dataUrl.split(',')[1];
   zip.file(`screenshot-${index + 1}.png`, base64Data, { base64: true });
});

zip.generateAsync({ type: 'blob' }).then(content => {
   const link = document.createElement('a');
   link.href = URL.createObjectURL(content);
   link.download = 'graph-captures.zip';
   link.click();
});
};

  // New handler for downloading the table
  const handleDownloadTable = () => {
    const tableElement = tableRef.current;
    if (!tableElement) {
        showToast("Error: Cannot find table element.");
        return;
    };

    html2canvas(tableElement, { 
        scale: 2, // Higher scale for better quality
        backgroundColor: '#ffffff',
    }).then(canvas => {
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = 'readings-table.png';
      link.click();
    });
  };

  if (!isSimulationVisible) {
    return (
     <div className="comparator-container connection-phase">
       <h3>Step 1: Make Connections</h3>
       <p>Click on the pins to connect the probes to the circuit.</p>
       <div className="connection-workspace">
         <canvas ref={canvasRef} className="wire-canvas"></canvas>
         <img src="/meter.png" alt="Input Voltmeter" className="instrument" style={{height:"100px", width:"140px"}}/>
         <img src="/inverting_comparator.png" alt="Inverting Comparator Circuit" className="circuit-image-lg" />
         <img src="/osscope.png" alt="Oscilloscope" className="instrument" style={{width:"150px", height:"100px"}}/>
         {pinData.map(pin => (
           <div
             key={pin.id} ref={el => (pinRefs.current[pin.id] = el)} id={pin.id}
             className="pin" style={{ ...pin.style, backgroundColor: firstPin === pin.id ? 'limegreen' : pin.color }}
             onClick={() => handlePinClick(pin.id)}
           ></div>
         ))}
       </div>
       <div className="connection-controls">
         <button onClick={handleCheckConnection}>Check Connections</button>
         <button onClick={handleStartSimulation} disabled={!isConnectionCheckSuccess} style={{ backgroundColor: isConnectionCheckSuccess ? 'green' : 'gray' , color: 'white' }}>
           Start Simulation
         </button>
         <button onClick={handleReset}>Reset</button>
       </div>
       <div className={`toast ${toast.show ? 'show' : ''}`}>{toast.message}</div>
     </div>
    );
    }

  return (
    <div className="comparator-container">
       {isModalOpen && <ScreenshotModal screenshots={screenshots} onClose={() => setIsModalOpen(false)} onDownload={handleDownloadPackage} />}
       <div className="main-content">
        <div className="circuit-and-plot">
          <img ref={circuitRef} src="/invert-comp-final.PNG" alt="Inverting Comparator Circuit" className="circuit-image" />
          <div className="plot-container" ref={plotRef}>
                      {powerOn && (
                        isGraphOverlapped ? (
                          <div className="chartcombined">
                            <Line options={overlappedChartOptions} data={combinedChartData} />
                          </div>
                        ) : (
                          <>
                            <div className="chart-wrapper">
                              <Line options={inputChartOptions} data={inputChartData} />
                            </div>
                            <div className="chart-wrapper">
                              <Line options={outputChartOptions} data={outputChartData} />
                            </div>
                          </>
                        )
                      )}
                    </div>
        </div>
        <div className="controls-and-meters">
        <div className="control-panel">
            <h3>Controls</h3>
            <button onClick={handlePowerToggle} className={`power-btn ${powerOn ? 'on' : ''}`}>
              {powerOn ? 'Power OFF' : 'Power ON'}
            </button>
            {powerOn && (
                <>
                    <button onClick={() => setIsGraphOverlapped(prev => !prev)} className="toggle-view-btn">
                        {isGraphOverlapped ? 'Show Separate Graphs' : 'Overlap Graphs'}
                    </button>
                    <button onClick={() => setIsGraphPaused(prev => !prev)} className="toggle-view-btn">
                        {isGraphPaused ? '▶️ Resume Graph' : '⏸️ Pause Graph'}
                    </button>
                    <button onClick={handleCaptureGraph} className="toggle-view-btn">
                        📸 Capture Graph
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="toggle-view-btn" disabled={screenshots.length === 0}>
                        🖼️ View Captures ({screenshots.length})
                    </button>
                </>
            )}
            <div className="slider-group">
              <label>Input Amplitude (V_in): {vInAmplitude.toFixed(2)} V</label>
              <input type="range" min="1" max="15" step="0.1" value={vInAmplitude} onChange={(e) => setVInAmplitude(parseFloat(e.target.value))} disabled={!powerOn} />
            </div>
            <div className="slider-group">
              <label>Reference Voltage (V_ref): {vRef.toFixed(2)} V</label>
              <input type="range" min="-10" max="10" step="0.1" value={vRef} onChange={(e) => setVRef(parseFloat(e.target.value))} disabled={!powerOn} />
            </div>
            <button onClick={handleReset} className="reset-btn">Reset Connections</button>
          </div>

          {isSimulationVisible && readings.length > 0 && (
        <div ref={tableRef} className="readings-container">
          <div className="readings-header">
            <h3>Experimental Readings</h3>
            <div>
              <button onClick={handleDownloadTable} className="download-table-btn">
                Download Table
              </button>
              <button onClick={handleClearTable} className="clear-table-btn">
                Clear Table
              </button>
            </div>
          </div>
          <table className="readings-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Input Voltage (Vp)</th>
                <th>Input Frequency</th>
                <th>Output Voltage (Vp)</th>
                <th>Output Frequency</th>
              </tr>
            </thead>
            <tbody>
              {readings.map(reading => (
                <tr key={reading.sno}>
                  <td>{reading.sno}</td>
                  <td>{reading.vIn.toFixed(2)}</td>
                  <td>{reading.inFreq}</td>
                  <td>{reading.vOut}</td>
                  <td>{reading.outFreq}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

        </div>
      </div>
      
      
       <div className={`toast ${toast.show ? 'show' : ''}`}>{toast.message}</div>
    </div>
  );
};

export default INVC;