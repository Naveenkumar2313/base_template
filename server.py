import os
import io
import sys
import base64
import contextlib
import traceback
import tempfile
import subprocess
import threading
import time
import re
import shutil
import matplotlib
import requests
import json
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Piston API configuration
PISTON_API_URL = "https://emkc.org/api/v2/piston"

def get_piston_languages():
    """Get available languages from Piston API"""
    try:
        response = requests.get(f"{PISTON_API_URL}/runtimes", timeout=10)
        if response.status_code == 200:
            return response.json()
        return []
    except Exception as e:
        print(f"Error fetching Piston languages: {e}")
        return []

def execute_with_piston(language, version, code, stdin="", args=None):
    """Execute code using Piston API"""
    try:
        payload = {
            "language": language,
            "version": version,
            "files": [
                {
                    "name": "main",
                    "content": code
                }
            ],
            "stdin": stdin
        }
        
        # Add command line arguments for Java
        if args and len(args) > 0:
            payload["args"] = args
        
        response = requests.post(
            f"{PISTON_API_URL}/execute",
            json=payload,
            timeout=30,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code == 200:
            result = response.json()
            return {
                "stdout": result.get("run", {}).get("stdout", ""),
                "stderr": result.get("run", {}).get("stderr", ""),
                "compile_stdout": result.get("compile", {}).get("stdout", ""),
                "compile_stderr": result.get("compile", {}).get("stderr", ""),
                "returncode": result.get("run", {}).get("code", 0)
            }
        else:
            return {
                "error": f"Piston API Error: {response.status_code}",
                "stdout": "",
                "stderr": f"API returned status code: {response.status_code}\n{response.text}"
            }
    except requests.exceptions.Timeout:
        return {
            "error": "Timeout",
            "stdout": "",
            "stderr": "Code execution timed out after 30 seconds"
        }
    except Exception as e:
        return {
            "error": "API Error",
            "stdout": "",
            "stderr": f"Error communicating with Piston API: {str(e)}"
        }

def execute_python_local(code, user_input=""):
    """Execute Python code locally with matplotlib support"""
    if not code.strip():
        return {"error": "No code provided", "stdout": "", "stderr": "Please enter some Python code to execute.", "plot_image": None}
    
    # Capture stdout and stderr
    stdout_buffer = io.StringIO()
    stderr_buffer = io.StringIO()
    plot_image = None
    
    try:
        # Clear any existing plots
        plt.close('all')
        
        # Prepare input function
        input_lines = iter(user_input.splitlines()) if user_input else iter([])
        def mock_input(prompt=""):
            try:
                line = next(input_lines)
                print(prompt + line)  # Show prompt and input
                return line
            except StopIteration:
                raise EOFError("No more input available")
        
        # Set up execution environment with common imports
        exec_globals = {
            '__builtins__': __builtins__,
            'input': mock_input,
            'plt': plt,
            'matplotlib': matplotlib
        }
        
        # Import common modules safely
        try:
            import numpy as np
            exec_globals['np'] = np
        except ImportError:
            pass
            
        try:
            import pandas as pd
            exec_globals['pd'] = pd
        except ImportError:
            pass
        
        # Redirect stdout and stderr
        with contextlib.redirect_stdout(stdout_buffer), contextlib.redirect_stderr(stderr_buffer):
            # Execute the code
            exec(code, exec_globals)
        
        # Check if any plots were created
        if plt.get_fignums():
            # Get the last figure
            fig = plt.figure(plt.get_fignums()[-1])
            
            # Save plot to base64 string
            img_buffer = io.BytesIO()
            fig.savefig(img_buffer, format='png', bbox_inches='tight', dpi=100)
            img_buffer.seek(0)
            plot_image = base64.b64encode(img_buffer.read()).decode('utf-8')
            plt.close('all')
        
        return {
            "stdout": stdout_buffer.getvalue(),
            "stderr": stderr_buffer.getvalue(),
            "plot_image": plot_image
        }
        
    except Exception as e:
        error_traceback = traceback.format_exc()
        return {
            "error": "Runtime Error",
            "stdout": stdout_buffer.getvalue(),
            "stderr": error_traceback,
            "plot_image": None
        }

# Add a root endpoint to prevent 404s
@app.route('/')
def index():
    return jsonify({
        "message": "Code Execution Server is running with Piston API",
        "status": "active",
        "endpoints": ["/execute", "/health", "/languages"],
        "piston_api": "https://emkc.org/api/v2/piston"
    })

@app.route('/execute', methods=['POST', 'OPTIONS'])
def execute_code():
    """Main execution endpoint using Piston API"""
    # Handle OPTIONS request for CORS preflight
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        code = data.get('code', '').strip()
        language = data.get('language', '').lower()
        user_input = data.get('input', '')
        cmd_args = data.get('cmdArgs', [])
        
        print(f"Executing {language} code using Piston API...")
        
        if not code:
            return jsonify({
                "error": "No code provided",
                "stdout": "",
                "stderr": f"Please enter some {language.upper() if language else ''} code to execute."
            })
        
        # Language mapping for Piston API
        language_mapping = {
            'c': {'language': 'c', 'version': '10.2.0'},
            'cpp': {'language': 'c++', 'version': '10.2.0'},
            'java': {'language': 'java', 'version': '15.0.2'},
            'python': {'language': 'python', 'version': '3.10.0'}
        }
        
        if language not in language_mapping:
            return jsonify({"error": f"Unsupported language: {language}"}), 400
        
        lang_config = language_mapping[language]
        
        # For Python with matplotlib, use local execution
        if language == 'python' and ('plt.' in code or 'matplotlib' in code):
            result = execute_python_local(code, user_input)
        else:
            # Use Piston API for other languages or Python without matplotlib
            result = execute_with_piston(
                lang_config['language'],
                lang_config['version'],
                code,
                user_input,
                cmd_args if language == 'java' else None
            )
            
            # Handle compilation errors for compiled languages
            if language in ['c', 'cpp', 'java'] and result.get('compile_stderr'):
                return jsonify({
                    "error": "Compilation Error",
                    "stdout": result.get('compile_stdout', ''),
                    "stderr": result.get('compile_stderr', '')
                })
        
        print(f"Execution result for {language}: {'Success' if 'error' not in result else result['error']}")
        return jsonify(result)
        
    except Exception as e:
        print(f"Server error: {str(e)}")
        return jsonify({
            "error": "Server Error",
            "stdout": "",
            "stderr": f"Internal server error: {str(e)}"
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    piston_languages = get_piston_languages()
    return jsonify({
        "status": "healthy", 
        "message": "Code execution server is running with Piston API",
        "piston_languages_count": len(piston_languages),
        "supported_languages": ["c", "cpp", "java", "python"]
    })

@app.route('/languages', methods=['GET'])
def get_supported_languages():
    """Get list of supported languages"""
    return jsonify({
        "languages": ["c", "cpp", "java", "python"],
        "features": {
            "c": ["compilation", "execution", "input_support", "piston_api"],
            "cpp": ["compilation", "execution", "input_support", "piston_api"], 
            "java": ["compilation", "execution", "input_support", "piston_api"],
            "python": ["execution", "input_support", "matplotlib", "piston_api"]
        },
        "api": "Piston API v2"
    })

@app.route('/test', methods=['GET', 'POST'])
def test_connection():
    """Test endpoint to verify server connectivity"""
    if request.method == 'POST':
        data = request.get_json()
        return jsonify({
            "status": "success",
            "message": "POST request received",
            "data": data
        })
    return jsonify({
        "status": "success", 
        "message": "Server is responding",
        "method": "GET",
        "piston_status": "connected"
    })

@app.route('/test-piston', methods=['GET'])
def test_piston():
    """Test Piston API connectivity"""
    test_codes = {
        'c': '#include <stdio.h>\nint main() { printf("Hello from C via Piston!\\n"); return 0; }',
        'cpp': '#include <iostream>\nusing namespace std;\nint main() { cout << "Hello from C++ via Piston!" << endl; return 0; }',
        'java': 'public class Main { public static void main(String[] args) { System.out.println("Hello from Java via Piston!"); } }',
        'python': 'print("Hello from Python via Piston!")'
    }
    
    results = {}
    language_mapping = {
        'c': {'language': 'c', 'version': '10.2.0'},
        'cpp': {'language': 'c++', 'version': '10.2.0'},
        'java': {'language': 'java', 'version': '15.0.2'},
        'python': {'language': 'python', 'version': '3.10.0'}
    }
    
    for lang, code in test_codes.items():
        config = language_mapping[lang]
        results[lang] = execute_with_piston(config['language'], config['version'], code)
    
    return jsonify({
        "piston_test": results,
        "api_url": PISTON_API_URL
    })

if __name__ == '__main__':
    print("=" * 60)
    print("Starting Code Execution Server with Piston API...")
    print("=" * 60)
    
    print("\nSupported Languages (via Piston API):")
    print("  • C (GCC 10.2.0)")
    print("  • C++ (G++ 10.2.0)")
    print("  • Java (OpenJDK 15.0.2)")
    print("  • Python (3.10.0 + local matplotlib support)")
    
    print(f"\nPiston API: {PISTON_API_URL}")
    print(f"Server running on http://localhost:5000")
    print("Endpoints: /execute, /health, /languages, /test, /test-piston")
    print("=" * 60)
    
    app.run(debug=True, host='0.0.0.0', port=5000, threaded=True)