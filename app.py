import json
import os
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# File paths for saving data
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
EMPS_FILE = os.path.join(DATA_DIR, 'employees.json')
ATT_FILE = os.path.join(DATA_DIR, 'attendance.json')

# Default employees if the file doesn't exist
DEFAULT_EMPLOYEES = [
  {"id":"EMP001","name":"Ravi Kumar",   "dept":"Engineering","role":"Software Engineer", "shift":"09:00-18:00","doj":"2024-03-15","mgr":"Meera Sharma", "mobile":"+91-9876543210","email":"ravi@company.com","status":"Active","urole":"Employee"},
  {"id":"EMP002","name":"Priya Sharma", "dept":"Product",    "role":"Product Manager",   "shift":"09:00-18:00","doj":"2023-07-01","mgr":"Rahul Verma",  "mobile":"+91-9876543211","email":"priya@company.com","status":"Active","urole":"Manager"},
]

def load_json(filepath, default_data):
    if not os.path.exists(filepath):
        return default_data
    try:
        with open(filepath, 'r') as f:
            return json.load(f)
    except:
        return default_data

def save_json(filepath, data):
    with open(filepath, 'w') as f:
        json.dump(data, f, indent=4)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def login():
    return render_template('employee_login.html')

# -- API ENDPOINTS --

@app.route('/api/employees', methods=['GET'])
def get_employees():
    emps = load_json(EMPS_FILE, DEFAULT_EMPLOYEES)
    return jsonify(emps)

@app.route('/api/employees', methods=['POST'])
def save_employees():
    data = request.json
    save_json(EMPS_FILE, data)
    return jsonify({"status": "success", "message": "Employees saved"})

@app.route('/api/attendance', methods=['GET'])
def get_attendance():
    att = load_json(ATT_FILE, {})
    return jsonify(att)

@app.route('/api/attendance', methods=['POST'])
def save_attendance():
    data = request.json
    save_json(ATT_FILE, data)
    return jsonify({"status": "success", "message": "Attendance saved"})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5005)
