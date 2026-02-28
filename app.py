from flask import Flask, render_template, request, jsonify
from openai import OpenAI
from dotenv import load_dotenv
import os
from datetime import datetime

# Load environment variables
load_dotenv()

# Initialize Flask
app = Flask(__name__)

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("AIzaSyD5KPlUjs7CRmsMt9mwUmWrbIrGESC_s18"))

# ---------------------------
# Home Route
# ---------------------------
@app.route("/")
def home():
    return render_template("index.html")


# ---------------------------
# AI Response Generator
# ---------------------------
def generate_ai_reply(message, mode):

    system_prompt = {
        "career": "You are a professional career guidance assistant.",
        "resume": "You are an expert resume builder assistant.",
        "interview": "You are an interview preparation coach.",
    }.get(mode, "You are a helpful AI assistant.")

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message}
            ],
            temperature=0.7,
            max_tokens=500
        )

        return response.choices[0].message.content

    except Exception as e:
        return f"Error generating AI response: {str(e)}"


# ---------------------------
# AI Chat API Endpoint
# ---------------------------
@app.route("/api/chat", methods=["POST"])
def chat_api():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "No JSON data provided"}), 400

        message = data.get("message")
        mode = data.get("mode", "general")

        if not message or message.strip() == "":
            return jsonify({"error": "Message is required"}), 400

        reply = generate_ai_reply(message, mode)

        return jsonify({
            "status": "success",
            "timestamp": datetime.now().isoformat(),
            "mode": mode,
            "reply": reply
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------------------
# Health Check API
# ---------------------------
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "running",
        "message": "AI Chatbot API is live 🚀"
    })


# ---------------------------
# Run Server
# ---------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)