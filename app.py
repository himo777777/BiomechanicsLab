"""
BiomechanicsLab - Unified Biomechanics Education Platform
Combines clinical simulations with 3D anatomical visualization
"""

from flask import Flask, render_template, jsonify, request
import json

app = Flask(__name__,
    static_folder='app/static',
    template_folder='app/templates'
)

# ============================================
# Main Routes
# ============================================

@app.route('/')
def index():
    """Clinical dashboard - main entry point"""
    return render_template('index.html')

# ============================================
# Joint Simulators
# ============================================

@app.route('/hip/lever')
def hip_lever():
    """Hip joint forces and lever arm concept"""
    return render_template('joints/hip_lever.html')

@app.route('/hip/anatomy')
def hip_anatomy():
    """Hip joint 3D anatomy"""
    return render_template('joints/hip_anatomy.html')

@app.route('/knee/kinematics')
def knee_kinematics():
    """Knee kinematics and forces"""
    return render_template('joints/knee.html')

@app.route('/shoulder/mechanics')
def shoulder_mechanics():
    """Shoulder mechanics and impingement"""
    return render_template('joints/shoulder.html')

@app.route('/spine/loading')
def spine_loading():
    """Spine disc loading and posture"""
    return render_template('joints/spine.html')

@app.route('/ankle/anatomy')
def ankle_anatomy():
    """Ankle joint anatomy"""
    return render_template('joints/ankle.html')

# ============================================
# API Endpoints for Calculations
# ============================================

@app.route('/api/hip/forces', methods=['POST'])
def calculate_hip_forces():
    """Calculate hip joint forces based on parameters"""
    data = request.get_json()

    body_weight = data.get('body_weight', 80)  # kg
    l1 = data.get('l1', 10)  # cm - body weight lever arm
    l2 = data.get('l2', 4)   # cm - abductor lever arm
    activity = data.get('activity', 'walking')

    # Activity multipliers
    activity_multipliers = {
        'standing': 1.0,
        'walking': 2.5,
        'stairs': 3.5,
        'running': 4.5,
        'jumping': 6.0
    }

    multiplier = activity_multipliers.get(activity, 2.5)

    # Body weight in Newtons
    bw_newtons = body_weight * 9.81

    # Lever arm ratio
    lever_ratio = l1 / l2

    # Abductor force (equilibrium: Fm * l2 = W/2 * l1)
    abductor_force = (bw_newtons / 2) * lever_ratio

    # Joint reaction force (vector sum)
    jrf_static = bw_newtons / 2 + abductor_force
    jrf_dynamic = jrf_static * multiplier
    jrf_bw_multiple = jrf_dynamic / bw_newtons

    return jsonify({
        'body_weight_n': round(bw_newtons, 1),
        'abductor_force_n': round(abductor_force, 1),
        'lever_ratio': round(lever_ratio, 2),
        'jrf_static_n': round(jrf_static, 1),
        'jrf_dynamic_n': round(jrf_dynamic, 1),
        'jrf_bw_multiple': round(jrf_bw_multiple, 1),
        'activity': activity
    })

@app.route('/api/knee/forces', methods=['POST'])
def calculate_knee_forces():
    """Calculate patellofemoral forces"""
    data = request.get_json()

    body_weight = data.get('body_weight', 80)  # kg
    flexion_angle = data.get('flexion_angle', 90)  # degrees

    bw_newtons = body_weight * 9.81

    # Patellofemoral force increases with flexion (simplified model)
    # At 0° = ~0.5x BW, at 90° = ~7x BW
    pf_multiplier = 0.5 + (flexion_angle / 90) * 6.5
    pf_force = bw_newtons * pf_multiplier

    # Tibiofemoral force
    tf_multiplier = 1 + (flexion_angle / 90) * 2.5
    tf_force = bw_newtons * tf_multiplier

    return jsonify({
        'body_weight_n': round(bw_newtons, 1),
        'flexion_angle': flexion_angle,
        'patellofemoral_force_n': round(pf_force, 1),
        'patellofemoral_bw': round(pf_multiplier, 1),
        'tibiofemoral_force_n': round(tf_force, 1),
        'tibiofemoral_bw': round(tf_multiplier, 1)
    })

@app.route('/api/spine/pressure', methods=['POST'])
def calculate_spine_pressure():
    """Calculate intervertebral disc pressure"""
    data = request.get_json()

    body_weight = data.get('body_weight', 80)  # kg
    posture = data.get('posture', 'standing')
    load = data.get('load', 0)  # kg held

    # Nachemson's disc pressure data (normalized)
    posture_multipliers = {
        'lying': 0.25,
        'standing': 1.0,
        'sitting_upright': 1.4,
        'sitting_slouched': 1.85,
        'standing_bent': 1.5,
        'lifting_correct': 2.1,
        'lifting_incorrect': 3.4
    }

    multiplier = posture_multipliers.get(posture, 1.0)

    # Base pressure at L4/L5 (standing = ~100% reference)
    base_pressure_kpa = 500  # approximately 500 kPa standing

    disc_pressure = base_pressure_kpa * multiplier

    # Add load effect
    if load > 0:
        load_effect = load * 10  # simplified
        disc_pressure += load_effect

    return jsonify({
        'body_weight': body_weight,
        'posture': posture,
        'load_kg': load,
        'disc_pressure_kpa': round(disc_pressure, 0),
        'relative_pressure': round(multiplier, 2)
    })


# ============================================
# Patient Explanations API
# ============================================

PATIENT_EXPLANATIONS = {
    'hip_lever': {
        'title': 'Why Hip Forces Are So High',
        'simple': 'When you walk, your hip joint carries about 3.5 times your body weight. If you weigh 80kg, that\'s 280kg of force through your hip with every step!',
        'analogy': 'Think of your hip as a seesaw. Your body weight pushes down far from the pivot, so your hip muscles must pull very hard to keep you balanced. This creates high forces at the joint.',
        'clinical': 'Weight loss of just 5kg can reduce hip forces by 15-20kg per step. Walking aids like canes reduce forces by shifting weight to the arm.'
    },
    'knee_flexion': {
        'title': 'Why Deep Squatting Hurts',
        'simple': 'When you bend your knee deeply, the force behind your kneecap increases dramatically - up to 7 times your body weight at full squat!',
        'analogy': 'Imagine your kneecap as a small wheel pressed against a wall. The more you bend your knee, the harder the wheel is pressed against the wall.',
        'clinical': 'Partial squats (45-60°) generate much lower forces. For patients with knee arthritis, avoiding deep flexion protects the joint.'
    },
    'spine_posture': {
        'title': 'Why Sitting Hurts Your Back',
        'simple': 'Slouching increases disc pressure by 85% compared to standing. Your discs are like jelly donuts - slouching squeezes the jelly backward toward your nerves.',
        'analogy': 'Your spine is like a tower of blocks with cushions between them. When you lean forward, you squeeze the front of each cushion, pushing the filling backward.',
        'clinical': 'Good posture and regular movement breaks are essential. Lumbar support helps maintain the natural curve of the lower back.'
    },
    'shoulder_impingement': {
        'title': 'Why Raising Your Arm Hurts',
        'simple': 'Between 60° and 120° of arm raising, your rotator cuff tendon can get pinched under the bone above it - this is called impingement.',
        'analogy': 'It\'s like catching your finger in a closing door, but inside your shoulder. Every time you raise your arm in this zone, the tendon gets squeezed.',
        'clinical': 'Strengthening the rotator cuff helps pull the humeral head down, creating more space. Avoiding repeated overhead activities can reduce inflammation.'
    }
}

@app.route('/api/explanations/<topic>')
def get_explanation(topic):
    """Get patient-friendly explanation for a topic"""
    explanation = PATIENT_EXPLANATIONS.get(topic)
    if explanation:
        return jsonify(explanation)
    return jsonify({'error': 'Topic not found'}), 404


if __name__ == '__main__':
    app.run(debug=True, port=5002)
