from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/", methods=["GET"])
def read_root():
    return jsonify({"status": "ok", "service": "Synapse AI Wellness Analyzer"})

@app.route("/analyze", methods=["POST"])
def analyze_student():
    data = request.json
    recent_logs = data.get("recent_logs", [])
    
    if not recent_logs:
        return jsonify({"error": "No logs provided for analysis"}), 400
    
    # Calculate averages
    avg_sleep = sum(log.get("sleep_hours", 0) for log in recent_logs) / len(recent_logs)
    avg_focus = sum(log.get("focus_score", 0) for log in recent_logs) / len(recent_logs)
    avg_screen = sum(log.get("screen_time", 0) for log in recent_logs) / len(recent_logs)
    
    # Compound Risk Logic
    risk_level = "LOW"
    alert_msg = "No significant risk detected."
    explanation = "Student metrics are within healthy ranges."
    
    # Check for Critical Risk: Very low sleep + very low focus + high screen time
    if avg_sleep < 5.0 and avg_focus < 50.0 and avg_screen > 8.0:
        risk_level = "CRITICAL"
        alert_msg = "High probability of severe burnout and academic decline."
        explanation = f"Critical compound risk: Student is averaging only {avg_sleep:.1f}h of sleep while maintaining {avg_screen:.1f}h of screen time, resulting in a severely degraded focus score ({avg_focus:.1f}%)."
    # Check for High Risk: Low sleep OR low focus
    elif avg_sleep < 6.0 or avg_focus < 60.0:
        risk_level = "HIGH"
        alert_msg = "Elevated risk of burnout."
        
        if avg_sleep < 6.0:
            explanation = f"Sleep deprivation detected (Average: {avg_sleep:.1f}h over recent period). This strongly correlates with declining wellness."
        else:
            explanation = f"Significant focus degradation detected (Average: {avg_focus:.1f}%). Possible academic struggle or distraction."
    # Check for Moderate Risk: High screen time
    elif avg_screen > 7.0:
        risk_level = "MODERATE"
        alert_msg = "Unhealthy digital habit pattern."
        explanation = f"Elevated screen time ({avg_screen:.1f}h) detected. May lead to future sleep or focus issues if sustained."

    return jsonify({
        "student_id": data.get("student_id"),
        "risk_level": risk_level,
        "alert_message": alert_msg,
        "ai_explanation": explanation
    })

if __name__ == '__main__':
    app.run(port=8000)
