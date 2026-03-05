import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

# 1. Load Environment Variables
load_dotenv()

app = Flask(__name__)
# Explicitly allow the React development ports (3000 or 5173)
CORS(app, resources={r"/*": {"origins": "*"}}) 

# 2. Configure Gemini AI
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("⚠️ WARNING: GEMINI_API_KEY not found in .env file!")
else:
    genai.configure(api_key=api_key)

def get_working_model():
    try:
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f"✅ Found Working Model: {m.name}")
                return m.name
    except Exception as e:
        print(f"❌ Error listing models: {e}")
    return 'gemini-1.5-flash' # Fallback    

model = genai.GenerativeModel(get_working_model())

# --- NLP Intent Classifier (Simulating Rasa NLU) ---
def classify_intent(text):
    text = text.lower()
    if any(word in text for word in ["hi", "hello", "hey"]):
        return "Greeting"
    if any(word in text for word in ["sad", "depressed", "lonely", "upset"]):
        return "Emotional Reassurance"
    if any(word in text for word in ["success", "work", "goal", "fail"]):
        return "Success & Motivation"
    if any(word in text for word in ["love", "heart", "breakup"]):
        return "Love & Relationships"
    if any(word in text for word in ["funny", "joke", "laugh", "bored"]):
        return "Humor"
    return "General Inspiration"

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        if not data or "message" not in data:
            return jsonify({"error": "No message provided"}), 400

        user_message = data.get("message")
        
        # Identify User Intent (NLP Part)
        intent = classify_intent(user_message)

        # Generate Context-Aware Response with Gemini
        prompt = f"""
        You are a Quote Recommendation Chatbot.
        User Intent: {intent}
        User Message: "{user_message}"
        
        Provide a high-quality quote related to this intent. 
        Then, add a brief, supportive sentence to encourage the user.
        Format it neatly without extra symbols.
        """
        
        response = model.generate_content(prompt)
        
        return jsonify({
            "reply": response.text, 
            "intent": intent
        })

    except Exception as e:
        print(f"Error: {str(e)}") # Log error to console for debugging
        return jsonify({"error": "Internal Server Error"}), 500

# if __name__ == '__main__':
#     # Running on 0.0.0.0 makes it accessible on your local network if needed
#     app.run(host='0.0.0.0', port=5000, debug=True)