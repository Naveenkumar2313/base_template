import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import "./Dashboard.css";

export default function Dashboard() {
  const location = useLocation();
  
  const [code, setCode] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [loading, setLoading] = useState(true);
  const [isExecuting, setIsExecuting] = useState(false);
  const [plotData, setPlotData] = useState(null); // Store plot data for download
  const editorRef = useRef(null);
  const terminalRef = useRef(null);
  const [input, setInput] = useState("");
  const [cmdArgs, setCmdArgs] = useState("");

  const SERVER_URL = "http://localhost:5000";

  // Extract language and experiment from current path
  const pathParts = location.pathname.split('/');
  const lang = pathParts[1]; // c, cpp, java, python
  const example = pathParts[2]; // exp1, exp2, exp3

  // Map frontend language to backend language
  const getBackendLanguage = (frontendLang) => {
    if (frontendLang === 'cpp') return 'cpp';
    return frontendLang;
  };

  useEffect(() => {
    // Clean up existing terminal
    if (terminalRef.current) {
      terminalRef.current.dispose();
    }
    
    // Create new terminal with proper settings
    terminalRef.current = new Terminal({
      theme: {
        background: '#232741',
        foreground: '#ecf0f1',
        cursor: '#00d084'
      },
      fontSize: 12,
      fontFamily: 'Consolas, "Courier New", monospace',
      rows: 20,
      cols: 80,
      scrollback: 1000
    });
    
    // Wait for DOM to be ready before opening terminal
    setTimeout(() => {
      const container = document.getElementById("xterm-container");
      if (container && terminalRef.current) {
        terminalRef.current.open(container);
        writeInitialMessage();
      }
    }, 100);
    
    // Cleanup on unmount
    return () => {
      if (terminalRef.current) {
        terminalRef.current.dispose();
      }
    };
  }, []);

  const writeInitialMessage = () => {
    if (terminalRef.current) {
      terminalRef.current.write("\x1b[1;32mCode Execution Server Ready (Piston API)\x1b[0m\r\n");
      terminalRef.current.write("\x1b[1;33mWrite your code and click 'Compile & Run' to execute.\x1b[0m\r\n");
    }
  };

  // Load code and problem statement
  useEffect(() => {
    if (!lang || !example) {
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Clear terminal and remove any plot images when switching programs
    if (terminalRef.current) {
      terminalRef.current.clear();
      writeInitialMessage();
    }
    
    // Remove any existing plot images
    const terminalElement = document.getElementById("xterm-container");
    if (terminalElement) {
      const existingPlots = terminalElement.querySelectorAll('.plot-container');
      existingPlots.forEach(plot => plot.remove());
    }
    
    // Clear input field and plot data when switching programs
    setInput("");
    setCmdArgs("");
    setPlotData(null);
    
    loadContent();
  }, [lang, example]);

  const loadContent = async () => {
    try {
      let codeContent = "";
      let problemContent = "Problem statement loading...";
      
      try {
        let codeModule;
        let codeKey;
        
        switch (lang) {
          case "c":
            codeModule = await import(`./C/Ccodesnippets.js`);
            codeKey = `c${example}`;
            break;
          case "cpp":
            codeModule = await import(`./Cpp/Cppcodesnippets.js`);
            codeKey = `cpp${example}`;
            break;
          case "java":
            codeModule = await import(`./Java/Javacodesnippets.js`);
            codeKey = `java${example}`;
            break;
          case "python":
            codeModule = await import(`./Python/Pythoncodesnippets.js`);
            codeKey = `python${example}`;
            break;
          default:
            throw new Error(`Unsupported language: ${lang}`);
        }

        console.log('Loading code for:', lang, example, codeKey);

        // Get the code snippet object
        let snippetObject;
        if (codeModule.CcodeSnippets) {
          snippetObject = codeModule.CcodeSnippets;
        } else if (codeModule.CppcodeSnippets) {
          snippetObject = codeModule.CppcodeSnippets;
        } else if (codeModule.JavacodeSnippets) {
          snippetObject = codeModule.JavacodeSnippets;
        } else if (codeModule.PythoncodeSnippets) {
          snippetObject = codeModule.PythoncodeSnippets;
        } else {
          throw new Error('No snippet object found in imported module');
        }

        if (snippetObject && snippetObject[codeKey]) {
          // Get the raw code content
          let rawCode = snippetObject[codeKey];
          
          // Ensure it's a string
          if (typeof rawCode !== 'string') {
            rawCode = String(rawCode);
          }
          
          // Process escaped characters - THIS IS THE KEY FIX
          codeContent = rawCode
            .replace(/\\\\n/g, '\n')       // Convert \\n to actual newlines
            .replace(/\\\\t/g, '\t')       // Convert \\t to tabs  
            .replace(/\\\\0/g, '\0')       // Convert \\0 to null character
            .replace(/\\\\"/g, '"')        // Convert \\" to quotes
            .replace(/\\\\'/g, "'")        // Convert \\' to single quotes
            .replace(/\\\\\\\\/g, '\\')    // Convert \\\\ to single backslash
            .trim();                       // Remove extra whitespace
          
          console.log('Code processed successfully!');
          
        } else {
          console.error(`Code not found for key: ${codeKey}`);
          console.error('Available keys:', Object.keys(snippetObject || {}));
          throw new Error(`Code snippet "${codeKey}" not found`);
        }

        // Set problem statement
        problemContent = getProblemStatement(lang, example);
        
      } catch (error) {
        console.error(`Error loading code:`, error);
        codeContent = `// Error loading code for ${lang} - ${example}\n// ${error.message}\n// Please check your code snippets file`;
        problemContent = `Error loading problem statement for ${lang} ${example}`;
      }

      setCode(codeContent);
      setProblemStatement(problemContent);
      
      // Set editor value if editor is ready
      if (editorRef.current) {
        editorRef.current.setValue(codeContent);
      }
    } catch (error) {
      console.error("Error in loadContent:", error);
      const errorCode = `// Error loading content\n// ${error.message}`;
      setCode(errorCode);
      setProblemStatement("Error loading problem statement");
      
      if (editorRef.current) {
        editorRef.current.setValue(errorCode);
      }
    } finally {
      setLoading(false);
    }
  };

  const getProblemStatement = (lang, exp) => {
    const statements = {
      c: {
        exp1: "Infix to Postfix Conversion\n\nImplement a program to convert an infix expression to postfix notation using a stack. The program should handle operators (+, -, *, /, %, ^) and parentheses with proper precedence rules.",
        exp2: "Tower of Hanoi\n\nSolve the classic Tower of Hanoi problem recursively. Move n disks from source rod to destination rod using an auxiliary rod, following the rules: only one disk can be moved at a time, and a larger disk cannot be placed on a smaller disk.",
        exp3: "Simple Calculator\n\nCreate a basic calculator that performs arithmetic operations (+, -, *, /) on two numbers using a switch statement. Handle division by zero error appropriately."
      },
      cpp: {
        exp1: "Fibonacci Series\n\nImplement both recursive and iterative approaches to generate the Fibonacci sequence. Compare the performance and display the first N Fibonacci numbers using both methods.",
        exp2: "Character Classification\n\nWrite a program that reads a character and classifies it as a vowel, digit, or consonant using a switch statement. Handle both uppercase and lowercase characters.",
        exp3: "Palindrome Number Check\n\nDetermine if a given number is a palindrome by reversing its digits and comparing with the original number. Use integer arithmetic operations."
      },
      java: {
        exp1: "Grade Evaluation System\n\nCreate a program that reads a letter grade and displays the corresponding message using a switch statement. Handle grades A, B, C, D, F with appropriate feedback messages.",
        exp2: "Inheritance Demonstration\n\nDemonstrate object-oriented programming concepts with a Shape hierarchy. Implement polymorphism with Circle, Triangle, and Square classes extending a base Shape class.",
        exp3: "Matrix Addition\n\nImplement matrix addition for n×n matrices using command line arguments. Generate random matrices, perform addition, and display the results in a formatted manner."
      },
      python: {
        exp1: "Test Marks Analysis\n\nAnalyze student test marks by sorting them in descending order and calculating the average of the top two scores. Demonstrate list operations and basic statistics.",
        exp2: "Data Visualization\n\nCreate a bar graph using matplotlib to visualize daily tips data. Demonstrate data plotting, labeling, and chart customization in Python.",
        exp3: "String Analysis Tool\n\nAnalyze a sentence to count the number of words, digits, uppercase letters, and lowercase letters. Use string methods and character classification functions."
      }
    };
    
    return statements[lang]?.[exp] || `Problem statement for ${lang} ${exp} not available.`;
  };

  const handleEditorMount = (editor) => {
    editorRef.current = editor;
    // Set code value when editor mounts
    if (code) {
      editor.setValue(code);
    }
  };

  const downloadPlot = () => {
    if (plotData) {
      const link = document.createElement('a');
      link.href = `data:image/png;base64,${plotData}`;
      link.download = `plot_${lang}_${example}_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const runCode = async () => {
    if (!editorRef.current || !terminalRef.current) return;
    
    const currentCode = editorRef.current.getValue().trim();
    const userInput = input.trim();
    
    if (!currentCode) {
      terminalRef.current.clear();
      terminalRef.current.write("\x1b[1;31mError: No code provided!\x1b[0m\r\n");
      terminalRef.current.write("\x1b[1;33mPlease enter some code in the editor before running.\x1b[0m\r\n");
      return;
    }
    
    setIsExecuting(true);
    setPlotData(null); // Clear previous plot data
    const timestamp = new Date().toLocaleTimeString();
    
    // Clear terminal and start fresh
    terminalRef.current.clear();
    terminalRef.current.write(`\x1b[1;36m[${timestamp}] Executing ${lang.toUpperCase()} code via Piston API...\x1b[0m\r\n`);
    
    if (userInput) {
      terminalRef.current.write(`\x1b[1;34mInput: ${userInput}\x1b[0m\r\n`);
    }
    
    if (lang === 'java' && cmdArgs.trim()) {
      terminalRef.current.write(`\x1b[1;34mCommand Line Args: ${cmdArgs}\x1b[0m\r\n`);
    }
    
    terminalRef.current.write(`\x1b[1;33m${"=".repeat(50)}\x1b[0m\r\n`);
    
    try {
      const response = await fetch(`${SERVER_URL}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: currentCode,
          language: getBackendLanguage(lang),
          input: userInput,
          cmdArgs: lang === 'java' ? cmdArgs.split(' ').filter(arg => arg.trim()) : []
        })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      
      // Display results
      if (result.error) {
        terminalRef.current.write(`\x1b[1;31m${result.error}:\x1b[0m\r\n`);
        if (result.stderr) {
          const lines = result.stderr.split('\n');
          lines.forEach(line => {
            if (line.trim()) {
              if (line.includes('error:') || line.includes('Error:')) {
                terminalRef.current.write(`\x1b[1;31m${line}\x1b[0m\r\n`);
              } else if (line.includes('warning:') || line.includes('Warning:')) {
                terminalRef.current.write(`\x1b[1;33m${line}\x1b[0m\r\n`);
              } else {
                terminalRef.current.write(`${line}\r\n`);
              }
            }
          });
        }
      } else {
        // Show compilation success for compiled languages
        if (lang === 'c' || lang === 'cpp' || lang === 'java') {
          if (result.compile_stdout && result.compile_stdout.trim()) {
            terminalRef.current.write(`\x1b[1;36mCompilation Output:\x1b[0m\r\n`);
            terminalRef.current.write(`${result.compile_stdout}\r\n`);
          }
          if (!result.compile_stderr || !result.compile_stderr.trim()) {
            terminalRef.current.write(`\x1b[1;32mCompilation successful!\x1b[0m\r\n`);
          }
        }
        
        terminalRef.current.write(`\x1b[1;32mProgram Output:\x1b[0m\r\n`);
        
        if (result.stdout) {
          // Split output lines and display them properly
          const outputLines = result.stdout.split(/\r?\n/);
          outputLines.forEach((line, index) => {
            if (line || index < outputLines.length - 1) {
              terminalRef.current.write(`${line}\r\n`);
            }
          });
        } else {
          terminalRef.current.write(`\x1b[1;33m(No output produced)\x1b[0m\r\n`);
        }
        
        if (result.stderr && result.stderr.trim()) {
          terminalRef.current.write(`\x1b[1;33mWarnings/Errors:\x1b[0m\r\n`);
          const lines = result.stderr.split('\n');
          lines.forEach(line => {
            if (line.trim()) {
              if (line.includes('error:') || line.includes('Error:')) {
                terminalRef.current.write(`\x1b[1;31m${line}\x1b[0m\r\n`);
              } else if (line.includes('warning:') || line.includes('Warning:')) {
                terminalRef.current.write(`\x1b[1;33m${line}\x1b[0m\r\n`);
              } else {
                terminalRef.current.write(`${line}\r\n`);
              }
            }
          });
        }
        
        // Handle matplotlib plots for Python
        if (result.plot_image && lang === 'python') {
          setPlotData(result.plot_image); // Store plot data for download
          terminalRef.current.write(`\x1b[1;36mMatplotlib plot generated!\x1b[0m\r\n`);
          
          // Remove existing plots first
          const terminalElement = document.getElementById("xterm-container");
          if (terminalElement) {
            const existingPlots = terminalElement.querySelectorAll('.plot-container');
            existingPlots.forEach(plot => plot.remove());
            
            const plotContainer = document.createElement('div');
            plotContainer.className = 'plot-container';
            plotContainer.innerHTML = `
              <div class="plot-header">
                <span>Generated Plot</span>
                <button class="download-btn" onclick="window.downloadPlot()">
                  📥 Download PNG
                </button>
              </div>
              <div class="plot-image-wrapper">
                <img src="data:image/png;base64,${result.plot_image}" alt="Generated Plot" class="plot-image" />
              </div>
            `;
            
            terminalElement.appendChild(plotContainer);
            
            // Make download function globally accessible
            window.downloadPlot = downloadPlot;
          }
        }
      }
      
      terminalRef.current.write(`\x1b[1;33m${"=".repeat(50)}\x1b[0m\r\n`);
      terminalRef.current.write(`\x1b[1;36mExecution completed at ${new Date().toLocaleTimeString()}\x1b[0m\r\n`);
      
    } catch (error) {
      terminalRef.current.write(`\x1b[1;31mConnection Error: ${error.message}\x1b[0m\r\n`);
      terminalRef.current.write(`\x1b[1;33mMake sure the server is running on ${SERVER_URL}\x1b[0m\r\n`);
      terminalRef.current.write(`\x1b[1;33mRun: python server.py\x1b[0m\r\n`);
    } finally {
      setIsExecuting(false);
    }
  };

  const getMonacoLanguage = (language) => {
    switch (language) {
      case "c": return "c";
      case "cpp": return "cpp";
      case "java": return "java";
      case "python": return "python";
      default: return "plaintext";
    }
  };

  const getLanguageTitle = () => {
    const titles = {
      c: { exp1: "C - Infix to Postfix", exp2: "C - Tower of Hanoi", exp3: "C - Calculator" },
      cpp: { exp1: "C++ - Fibonacci", exp2: "C++ - Character Check", exp3: "C++ - Palindrome" },
      java: { exp1: "Java - Grade System", exp2: "Java - Inheritance", exp3: "Java - Matrix Addition" },
      python: { exp1: "Python - Test Analysis", exp2: "Python - Data Visualization", exp3: "Python - String Analysis" }
    };
    return titles[lang]?.[example] || `${lang?.toUpperCase()} - ${example?.toUpperCase()}`;
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-section dashboard-left">
        <h3 className="section-title">
          {getLanguageTitle()}
        </h3>
        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : (
          <div className="problem-statement-text">
            {problemStatement}
          </div>
        )}
      </div>
      
      <div className="dashboard-section dashboard-middle">
        <div className="editor-header">
          <span className="editor-title">
            Code Editor - {lang?.toUpperCase()}
          </span>
        </div>
        <Editor
          height="calc(100vh - 100px)"
          theme="vs-dark"
          language={getMonacoLanguage(lang)}
          value={code}
          onChange={setCode}
          onMount={handleEditorMount}
          options={{
            selectOnLineNumbers: true,
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            automaticLayout: true,
            wordWrap: "on",
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      
      <div className="dashboard-section dashboard-right">
        <div className="controls-container">
          <div className="input-section">
            <label className="input-label">Input</label>
            <textarea
              className="input-box"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter program input here..."
              rows={3}
            />
          </div>
          
          {lang === 'java' && (
            <div className="input-section">
              <label className="input-label">Command Line Arguments</label>
              <input
                type="text"
                className="args-input-box"
                value={cmdArgs}
                onChange={(e) => setCmdArgs(e.target.value)}
                placeholder="arg1 arg2 arg3..."
              />
            </div>
          )}
          
          <button 
            className="run-btn" 
            onClick={runCode}
            disabled={isExecuting}
          >
            {isExecuting ? 'Executing...' : 'Compile & Run'}
          </button>
        </div>
        
        <div className="output-section">
          <label className="output-label">Output</label>
          <div id="xterm-container" className="terminal-box" />
        </div>
      </div>
    </div>
  );
}