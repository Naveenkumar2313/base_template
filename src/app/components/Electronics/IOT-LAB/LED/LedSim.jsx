import React, { useState, useRef, useEffect, useCallback } from 'react';
import './LEDSim.css';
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
  { id: 'pin-d2', label: 'D2', style: { top: '322px', left: '459px' } },
  { id: 'pin-gnd', label: 'GND', style: { top: '322px', left: '295px' } },
  { id: 'pin-led-anode', label: 'LED+', style: { top: '135px', left: '371px' } },
  { id: 'pin-led-cathode', label: 'LED-', style: { top: '128px', left: '359px' } },
  { id: 'pin-res-1', label: 'res1', style: { top: '275px', left: '459px' } },
  { id: 'pin-res-2', label: 'res2', style: { top: '180px', left: '459px' } },
];

const LEDSim = () => {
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
      y: { min: -1, max: 6, ticks: { stepSize: 1 } },
    },
  };

  const canvasRef = useRef(null);
  const pinRefs = useRef({});
  const connectionsRef = useRef(connections);
  const arduinoRef = useRef(null);
  const ledRef = useRef(null);
  const resistorRef = useRef(null);

  useEffect(() => {
    let blinkInterval;
    if (simulationStarted) {
      setIsLedOn(true); 
      blinkInterval = setInterval(() => {
        setIsLedOn(prevState => !prevState);
      }, 2000);
    }
    return () => {
      clearInterval(blinkInterval);
      setIsLedOn(false);
    };
  }, [simulationStarted]);

  useEffect(() => {
    if (simulationStarted) {
      setChartData(prevData => {
        const newLabels = [...prevData.labels, new Date().toLocaleTimeString()];
        const newData = [...prevData.datasets[0].data, isLedOn ? 5 : 0];

        const maxDataPoints = 20;
        if (newLabels.length > maxDataPoints) {
          newLabels.shift();
          newData.shift();
        }

        return {
          ...prevData,
          labels: newLabels,
          datasets: [
            {
              ...prevData.datasets[0],
              data: newData,
            },
          ],
        };
      });
    }
  }, [isLedOn, simulationStarted]);

  const findAndAnimateWire = useCallback((pin1Id, pin2Id, allConnections, isInitialDraw = false) => {
    const pin1El = pinRefs.current[pin1Id];
    const pin2El = pinRefs.current[pin2Id];
    const canvas = canvasRef.current;
    if (!pin1El || !pin2El || !canvas) return;

    const ctx = canvas.getContext('2d');
    const canvasRect = canvas.getBoundingClientRect();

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
    
    const doesSegmentIntersectRect = (p1, p2, rect) => {
        const x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
        const rx = rect.left, ry = rect.top, rw = rect.right - rx, rh = rect.bottom - ry;
        const test = (x1, y1, x2, y2, x3, y3, x4, y4) => {
            const den = (x1-x2)*(y3-y4) - (y1-y2)*(x3-x4);
            if (den === 0) return false;
            const t = ((x1-x3)*(y3-y4) - (y1-y3)*(x3-x4)) / den;
            const u = -((x1-x2)*(y1-y3) - (y1-y2)*(x1-x3)) / den;
            return t > 0 && t < 1 && u > 0 && u < 1;
        };
        if (test(x1,y1,x2,y2, rx,ry, rx+rw,ry)) return true;
        if (test(x1,y1,x2,y2, rx+rw,ry, rx+rw,ry+rh)) return true;
        if (test(x1,y1,x2,y2, rx+rw,ry+rh, rx,ry+rh)) return true;
        if (test(x1,y1,x2,y2, rx,ry+rh, rx,ry)) return true;
        return false;
    };
    
    const obstacles = [arduinoRef, ledRef, resistorRef]
      .map(ref => {
        if (!ref.current) return null;
        const rect = ref.current.getBoundingClientRect();
        const padding = 10;
        return {
          left: rect.left - canvasRect.left - padding,
          top: rect.top - canvasRect.top - padding,
          right: rect.right - canvasRect.left + padding,
          bottom: rect.bottom - canvasRect.top + padding,
        };
      })
      .filter(Boolean);

    const findPath = (start, end) => {
        const isPathBlocked = (path) => {
            for (let i = 0; i < path.length - 1; i++) {
                for (const obs of obstacles) {
                    if (doesSegmentIntersectRect(path[i], path[i + 1], obs)) return true;
                }
            }
            return false;
        };
        const midY = (start.y + end.y) / 2;
        const pathOriginal = [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end];
        if (!isPathBlocked(pathOriginal)) return pathOriginal;
        const pathH = [start, { x: end.x, y: start.y }, end];
        if (!isPathBlocked(pathH)) return pathH;
        const pathV = [start, { x: start.x, y: end.y }, end];
        if (!isPathBlocked(pathV)) return pathV;
        console.warn("Simple detour failed, using default path.");
        return pathOriginal;
    };

    const p1Rect = pin1El.getBoundingClientRect();
    const p2Rect = pin2El.getBoundingClientRect();
    const startPoint = { x: p1Rect.left + p1Rect.width / 2 - canvasRect.left, y: p1Rect.top + p1Rect.height / 2 - canvasRect.top };
    const endPoint = { x: p2Rect.left + p2Rect.width / 2 - canvasRect.left, y: p2Rect.top + p2Rect.height / 2 - canvasRect.top };
    
    const finalPath = findPath(startPoint, endPoint);

    if (isInitialDraw) {
        drawPath(finalPath, ctx);
        return;
    }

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
            const p1El = pinRefs.current[p1], p2El = pinRefs.current[p2];
            if (!p1El || !p2El) return;
            const start = { x: p1El.getBoundingClientRect().left + p1El.offsetWidth/2 - canvasRect.left, y: p1El.getBoundingClientRect().top + p1El.offsetHeight/2 - canvasRect.top };
            const end = { x: p2El.getBoundingClientRect().left + p2El.offsetWidth/2 - canvasRect.left, y: p2El.getBoundingClientRect().top + p2El.offsetHeight/2 - canvasRect.top };
            drawPath(findPath(start, end), ctx);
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
      findAndAnimateWire(newPin1, newPin2, connections, false);
    } 
    else if (connections.length === 0 && connectionsRef.current.length > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    connectionsRef.current = connections;
  }, [connections, findAndAnimateWire]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const redrawAllWires = () => {
        const simContainer = canvas.closest('.sim-container');
        if (simContainer) {
            canvas.width = simContainer.offsetWidth;
            canvas.height = simContainer.offsetHeight;
        }
        connectionsRef.current.forEach(([pin1Id, pin2Id], index) => {
            findAndAnimateWire(pin1Id, pin2Id, connectionsRef.current.slice(0, index + 1), true);
        });
    };
    window.addEventListener('resize', redrawAllWires);
    redrawAllWires();
    return () => window.removeEventListener('resize', redrawAllWires);
  }, [findAndAnimateWire]);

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
      ["pin-d2", "pin-res-1"],
      ["pin-res-2", "pin-led-anode"],
      ["pin-led-cathode", "pin-gnd"],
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

  const handleStopSimulation = () => {
    setSimulationStarted(false);
    showToast("⏹️ Simulation Stopped.", true);
    resetChart();
  };

  const handleReset = () => {
    setConnections([]);
    setFirstPin(null);
    setSimulationStarted(false);
    setIsSimReady(false);
    resetChart();
  };
  
  const handleStartSimulation = () => {
      if (isSimReady) {
          setSimulationStarted(true);
          showToast("✅ Simulation Started", true);
      }
  };

  const showToast = (message, success = true) => {
    setToast({ show: true, message, success });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  return (
    <>
      <div style={{display: 'flex'}}>
      <div className="sim-container">
        <canvas ref={canvasRef} id="wiresCanvas"></canvas>
        <img ref={arduinoRef} src="/arduino.svg" id="arduino1" className="component" alt="Arduino board" />
        <img ref={ledRef} src="/led.png" id="led1" className={`component ${isLedOn ? 'glowing' : ''}`} alt="LED" />
        <img ref={resistorRef} src="/Res.png" id="resistor1" className="component" alt="Resistor" />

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
      
      <div className="chart-container" style={{ width: '600px', margin: '40px auto 0', marginLeft: '220px' }}>
        {simulationStarted && <Line options={chartOptions} data={chartData} />}
      </div>
      </div>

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

      <div
        id="toast"
        className={`toast ${toast.show ? 'show' : ''}`}
        style={{ backgroundColor: toast.success ? '#28a745' : '#dc3545' }}
      >
        {toast.message}
      </div>
    </>
  );
};

export default LEDSim;