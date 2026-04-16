import React, { useState, useRef, useEffect, useCallback } from 'react';
import './LEDBtn.css';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const pinData = [
  { id: 'pin-d12', label: 'D12', style: { top: '332px', left: '349px' } },
  { id: 'pin-gnd', label: 'GND', style: { top: '332px', left: '319px' } },
  { id: 'pin-d1', label: 'D1', style: { top: '332px', left: '495px' } },
  { id: 'pin-d7', label: 'D7', style: { top: '332px', left: '420px' } },
  { id: 'pin-led-anode', label: 'LED+', style: { top: '135px', left: '331px' } },
  { id: 'pin-led-cathode', label: 'LED-', style: { top: '128px', left: '319px' } },
  { id: 'pin-res-1', label: 'res1', style: { top: '275px', left: '355px' } },
  { id: 'pin-res-2', label: 'res2', style: { top: '180px', left: '355px' } },
  { id: 'pin-led-btn-1', label: 'led-btn-1', style: { top: '215px', left: '430px' } },
  { id: 'pin-led-btn-2', label: 'led-btn-2', style: { top: '215px', left: '484px' } },
];

const LEDBtn = () => {
  const [firstPin, setFirstPin] = useState(null);
  const [connections, setConnections] = useState([]);
  const [simulationStarted, setSimulationStarted] = useState(false);
  const [isSimReady, setIsSimReady] = useState(false);
  const [isLedOn, setIsLedOn] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', success: true });

  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'LED State (Voltage)',
        data: [],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        stepped: true,
      },
    ],
  });

  const chartOptions = {
    responsive: true,
    animation: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Real-Time LED State' },
    },
    scales: {
      y: {
        min: -1,
        max: 6,
        ticks: { stepSize: 1 },
        title: {
          display: true,
          text: 'Voltage (V)',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Time',
        },
      },
    },
  };

  const canvasRef = useRef(null);
  const pinRefs = useRef({});
  const connectionsRef = useRef(connections);
  const toastRef = useRef(null);
  const isLedOnRef = useRef(isLedOn);

  // Keeps the ref in sync with the state
  useEffect(() => {
    isLedOnRef.current = isLedOn;
  });

  // Main effect for updating the chart continuously
  useEffect(() => {
    let chartInterval;
    if (simulationStarted) {
      chartInterval = setInterval(() => {
        setChartData(prevData => {
          const newLabels = [...prevData.labels, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })];
          const newData = [...prevData.datasets[0].data, isLedOnRef.current ? 5 : 0];
          const maxDataPoints = 20;
          if (newLabels.length > maxDataPoints) {
            newLabels.shift();
            newData.shift();
          }
          return {
            ...prevData,
            labels: newLabels,
            datasets: [{ ...prevData.datasets[0], data: newData }],
          };
        });
      }, 500);
    }
    return () => clearInterval(chartInterval);
  }, [simulationStarted]);

  const animateWire = useCallback((pin1Id, pin2Id, allConnections) => {
    const pin1El = pinRefs.current[pin1Id];
    const pin2El = pinRefs.current[pin2Id];
    const canvas = canvasRef.current;
    if (!pin1El || !pin2El || !canvas) return;

    const ctx = canvas.getContext('2d');
    const canvasRect = canvas.getBoundingClientRect();

    const getPathForPins = (p1Id, p2Id) => {
        const p1 = pinRefs.current[p1Id];
        const p2 = pinRefs.current[p2Id];
        if (!p1 || !p2) return [];
        
        const rect1 = p1.getBoundingClientRect();
        const rect2 = p2.getBoundingClientRect();
        const x1 = rect1.left + rect1.width / 2 - canvasRect.left;
        const y1 = rect1.top + rect1.height / 2 - canvasRect.top;
        const x2 = rect2.left + rect2.width / 2 - canvasRect.left;
        const y2 = rect2.top + rect2.height / 2 - canvasRect.top;
        
        return [ { x: x1, y: y1 }, { x: x1, y: (y1 + y2) / 2 }, { x: x2, y: (y1 + y2) / 2 }, { x: x2, y: y2 } ];
    };

    const drawPath = (path, context) => {
        if (!path || path.length === 0) return;
        context.beginPath();
        context.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
            context.lineTo(path[i].x, path[i].y);
        }
        context.strokeStyle = "blue";
        context.lineWidth = 3;
        context.lineCap = 'round';
        context.stroke();
    };

    const finalPath = getPathForPins(pin1Id, pin2Id);
    let totalLength = 0;
    for (let i = 0; i < finalPath.length - 1; i++) {
        const dx = finalPath[i+1].x - finalPath[i].x;
        const dy = finalPath[i+1].y - finalPath[i].y;
        totalLength += Math.sqrt(dx*dx + dy*dy);
    }
    
    const animationSpeed = totalLength / 100;
    let animatedLength = 0;
    
    function animate() {
        if (animatedLength >= totalLength) return;

        animatedLength += animationSpeed;
        if (animatedLength > totalLength) animatedLength = totalLength;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        allConnections.slice(0, -1).forEach(([p1, p2]) => {
            drawPath(getPathForPins(p1, p2), ctx);
        });

        let lengthSoFar = 0;
        const currentPath = [finalPath[0]];
        for (let i = 0; i < finalPath.length - 1; i++) {
            const from = finalPath[i], to = finalPath[i+1];
            const dx = to.x - from.x, dy = to.y - from.y;
            const segmentLength = Math.sqrt(dx*dx + dy*dy);

            if (lengthSoFar + segmentLength > animatedLength) {
                const remainingLength = animatedLength - lengthSoFar;
                const ratio = remainingLength / segmentLength;
                currentPath.push({ x: from.x + dx * ratio, y: from.y + dy * ratio });
                break;
            } else {
                currentPath.push(to);
                lengthSoFar += segmentLength;
            }
        }
        drawPath(currentPath, ctx);

        requestAnimationFrame(animate);
    }
    animate();
  }, []);

  useEffect(() => {
    if (connections.length > connectionsRef.current.length) {
      const [newPin1, newPin2] = connections[connections.length - 1];
      animateWire(newPin1, newPin2, connections);
    } 
    else if (connections.length === 0 && connectionsRef.current.length > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    connectionsRef.current = connections;
  }, [connections, animateWire]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const redrawAllWires = () => {
        const simContainer = canvas.closest('.sim-container');
        if (simContainer) {
            canvas.width = simContainer.offsetWidth;
            canvas.height = simContainer.offsetHeight;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const canvasRect = canvas.getBoundingClientRect();
        connectionsRef.current.forEach(([pin1Id, pin2Id]) => {
            const pin1El = pinRefs.current[pin1Id];
            const pin2El = pinRefs.current[pin2Id];
            if (!pin1El || !pin2El) return;
            const rect1 = pin1El.getBoundingClientRect();
            const rect2 = pin2El.getBoundingClientRect();
            const x1 = rect1.left + rect1.width / 2 - canvasRect.left;
            const y1 = rect1.top + rect1.height / 2 - canvasRect.top;
            const x2 = rect2.left + rect2.width / 2 - canvasRect.left;
            const y2 = rect2.top + rect2.height / 2 - canvasRect.top;
            
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x1, (y1 + y2) / 2);
            ctx.lineTo(x2, (y1 + y2) / 2);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = "blue";
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.stroke();
        });
    };
    
    window.addEventListener('resize', redrawAllWires);
    redrawAllWires();

    return () => window.removeEventListener('resize', redrawAllWires);
  }, []);

  const handlePinClick = (pinId) => {
    if (simulationStarted) return;
    if (!firstPin) {
      setFirstPin(pinId);
    } else {
      if (firstPin !== pinId && !connections.some(conn => conn.includes(firstPin) && conn.includes(pinId))) {
        setConnections([...connections, [firstPin, pinId]]);
      }
      setFirstPin(null);
    }
  };

  const handleVerify = () => {
    const correctConnections = [
      ["pin-d12", "pin-res-1"],
      ["pin-res-2", "pin-led-anode"],
      ["pin-gnd", "pin-led-cathode"],
      ["pin-led-btn-2", "pin-d1"],
      ["pin-led-btn-1", "pin-d7"],
    ];

    const isMatch = correctConnections.length === connections.length && correctConnections.every(pair =>
      connections.some(conn =>
        (conn.includes(pair[0]) && conn.includes(pair[1]))
      )
    );

    if (isMatch) {
      showToast("✅ Connections are correct!", true);
      setIsSimReady(true);
    } else {
      showToast("⚠️ Please check the connections.", false);
      setIsSimReady(false);
    }
  };

  const resetChart = () => {
    setChartData({
      labels: [],
      datasets: [{ ...chartData.datasets[0], data: [] }],
    });
  };

  const handleReset = () => {
    setConnections([]);
    setFirstPin(null);
    setSimulationStarted(false);
    setIsSimReady(false);
    setIsLedOn(false);
    resetChart();
  };
  
  const handleStartSimulation = () => {
      if (isSimReady) {
          setSimulationStarted(true);
          showToast("✅ Simulation Started", true);
      }
  };

  const handleStopSimulation = () => {
    setSimulationStarted(false);
    showToast("⏹️ Simulation Stopped.", true);
    resetChart();
  };

  const showToast = (message, success = true) => {
    const toast = toastRef.current;
    if (!toast) return;
    toast.textContent = message;
    toast.style.backgroundColor = success ? "#28a745" : "#dc3545";
    toast.className = "toast show";
    setTimeout(() => {
      toast.className = toast.className.replace("show", "");
    }, 3000);
  };

  return (
    <>
    <div className="controls">
        <button onClick={handleVerify}>Verify Connection</button>
        <button onClick={handleReset}>Reset Connections</button>
        {simulationStarted ? (
          <button onClick={handleStopSimulation} className="stop-btn">
            Stop Simulation
          </button>
        ) : (
          <button
            onClick={handleStartSimulation}
            disabled={!isSimReady}
            className={isSimReady ? 'enabled' : ''}
          >
            Start Simulation
          </button>
        )}
      </div>

      <div style={{display: 'flex'}}>
      <div className="sim-container">
        <canvas ref={canvasRef} id="wiresCanvas"></canvas>
        <img src="/arduino.svg" id="arduino" className="component" alt="Arduino board"/>
        <img src="/led.png" id="led" className={`component ${isLedOn ? 'glowing' : ''}`} alt="LED" />
        <img src="/Res.png" id="resistor" className="component" alt="Resistor" />

        <button
          id="led-btn"
          className="component"
          onMouseDown={() => simulationStarted && setIsLedOn(true)}
          onMouseUp={() => simulationStarted && setIsLedOn(false)}
          onMouseLeave={() => simulationStarted && setIsLedOn(false)}
        >ON
        </button>

        {pinData.map(pin => (
          <div
            key={pin.id}
            ref={el => (pinRefs.current[pin.id] = el)}
            id={pin.id}
            className="pin"
            style={{ ...pin.style, background: firstPin === pin.id ? 'green' : 'red' }}
            data-label={pin.label}
            onClick={() => handlePinClick(pin.id)}
          ></div>
        ))}
      </div>

      <div className="chart-container" style={{ marginLeft: '120px' }}>
        {simulationStarted && <Line options={chartOptions} data={chartData} />}
      </div>
        </div>

      <div
        id="toast"
        ref={toastRef}
        className={`toast ${toast.show ? 'show' : ''}`}
      >
        {toast.message}
      </div>
    </>
  );
};

export default LEDBtn;