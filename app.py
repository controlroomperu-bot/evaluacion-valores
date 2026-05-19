# pyrefly: ignore [missing-import]
from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

DATA_FILE = "data.json"

# Crear archivo si no existe
if not os.path.exists(DATA_FILE):
    with open(DATA_FILE, "w") as f:
        json.dump([], f)

# Definir la estructura de evaluación
TEAM_MEMBERS = [
    "Arturo S.", "Bruce V.", "Isaac T.", "Jesus P.", 
    "Jose B.", "Roger G.", "Ronald A.", "Sebastian G.", "Stephany A."
]

CRITERIA = {
    "Excelencia": [
        "Supera las expectativas a pesar de los obstáculos y contratiempos.",
        "Logra mejorar procesos/tareas realizando desde pequeños a grandes ajustes.",
        "Propone ideas innovadoras (grandes o pequeñas) que aportan valor y ayudan a resolver problemas de forma más efectiva."
    ],
    "Responsabilidad": [
        "Actúa con sentido de urgencia para lograr los resultados, cuando la situación lo amerite.",
        "Se hace cargo proactivamente de sus responsabilidades.",
        "Frente a cambios, desafíos o contratiempos, ajusta su forma de trabajar y aprende en el proceso, mostrando una actitud flexible y constructiva."
    ],
    "Integridad": [
        "Cumple con lo que se compromete, actuando siempre de manera correcta."
    ],
    "Trabajo en Equipo": [
        "Proporciona información oportuna y útil a su líder y a otras personas de la organización.",
        "Escucha y transmite los mensajes de manera asertiva y respetuosa.",
        "Colabora con sus compañeros y/u otras áreas para contribuir al logro de los objetivos organizacionales.",
        "Trata a todos con respeto valorando las diferencias."
    ],
    "Sostenibilidad": [
        "Logra resolver eficientemente las necesidades de sus grupos de interés (por ejemplo: colaboradores, proveedores, comunidad, planeta)."
    ]
}

@app.route("/")
def index():
    return render_template("index.html", team=TEAM_MEMBERS, criteria=CRITERIA)

@app.route("/estadisticas")
def estadisticas():
    return render_template("estadisticas.html", team=TEAM_MEMBERS, criteria=CRITERIA)

@app.route("/get_data")
def get_data():
    with open(DATA_FILE, "r") as f:
        data = json.load(f)
    return jsonify(data)

@app.route("/add_action", methods=["POST"])
def add_action():
    new_data = request.json

    with open(DATA_FILE, "r") as f:
        data = json.load(f)

    # Si hay un error de formato anterior en data.json, limpiamos
    if isinstance(data, dict):
        data = []

    new_data["id"] = len(data) + 1

    data.append(new_data)

    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=4)

    return jsonify({"status": "success"})

@app.route("/edit_action", methods=["POST"])
def edit_action():
    edit_data = request.json
    action_id = edit_data.get("id")

    with open(DATA_FILE, "r") as f:
        data = json.load(f)

    if isinstance(data, dict):
        data = []

    updated = False
    for item in data:
        if item.get("id") == action_id:
            item["colaboradores"] = edit_data.get("colaboradores", item.get("colaboradores"))
            item["valor"] = edit_data.get("valor", item.get("valor"))
            item["indicador"] = edit_data.get("indicador", item.get("indicador"))
            item["descripcion"] = edit_data.get("descripcion", item.get("descripcion"))
            item["fecha"] = edit_data.get("fecha", item.get("fecha"))
            updated = True
            break

    if not updated:
        return jsonify({"status": "error", "message": "Acción no encontrada"}), 404

    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=4)

    return jsonify({"status": "success"})

if __name__ == "__main__":
    app.run(host='0.0.0.0',port=8008,debug=True)