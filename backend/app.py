from flask import Flask
# flask api for speech to text and summarization
import os
from groq import Groq
from dotenv import load_dotenv

from flask import Flask, request, jsonify, json
import requests

import asyncio

from groq import AsyncGroq
from flask_cors import CORS

# Load environment variables from .env file
load_dotenv()

# Load your API key from an environment variable
groq_api_key = os.getenv("GROQ_API_KEY")

# Initialize the Groq client
client = Groq(api_key=groq_api_key)

# ✅ Allowed extensions
ALLOWED_EXTENSIONS = {'flac', 'mp3', 'mp4', 'mpeg', 'mpga', 'm4a', 'ogg', 'wav', 'webm'}

app = Flask(__name__)
# dont sort the keys in alphabetical order, else it will
app.json.sort_keys = False
CORS(app)  # allows all domains by default


@app.route('/test-flask', methods=['GET'])
def get_data():
    # Call external API
    try:
        processed = {
            'city': ['name'],
            'temperature': ['main'],
            'condition': ['weather']
        }

        return jsonify(processed), 200

    except requests.exceptions.RequestException as e:
        return jsonify({'error': str(e)}), 500

############################################################################################################################################
# Summarize alone
@app.route('/summarize-alone', methods=['POST'])
def summarize_alone_api():
    # if test mode, we will return dummy response
    testmode = request.form.get('testmode', 'true')
    text_input = request.form.get('text_input', '')
    language = request.form.get('language', 'en')
    # stop right here if test mode, this is done to save grok api hits, so that we dont exhaust it.
    if testmode == 'true':
        return jsonify({
            'error': 'No Error',
            'status_code': 200,
            'transcript': "",
            'key_points': ["Point One", "Point Two", "Point Three"],
            # range from 0-5 can also include negative
            'emotional_map': {"valence": 2, "arousal": 3},
            "labels": ["label1", "label2", "label3"],
            "people": ["people1", "people2", "people3"],
            "mood": "Calm and composed",
            "tomorrow_topic": "This is the topic for tomorrow",
            "events": ["event1", "event2", "event3"],

        }), 200

    # Check empty string
    if text_input.strip():
        # proceed
        if isinstance(text_input, str):
            # summarize the transcript and then return
            return summarization_as_json(text_input, language)
        else:
            return emptyJsonSample('Input is not valid')
    else:
        return emptyJsonSample('Input is empty')


def emptyJsonSample(error_desc):
    return jsonify({
        'error': error_desc,
        'status_code': 200,
        'transcript': "",
        'key_points': [],
        # range from 0-5 can also include negative
        'emotional_map': {"valence": 0, "arousal": 0},
        "labels": [],
        "people": [],
        "mood": "",
        "tomorrow_topic": "",
        "events": [],

    }), 200

############################################################################################################################################

############################################################################################################################################
# Trancribe alone
@app.route('/get-transcript-alone', methods=['POST'])
def transcript_get_alone():
    print("get-transcript-alone")
    # Check if a file part is in the request
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in the request'}), 400

    uploaded_file = request.files['file']
    # in one of these formats: flac, mp3, mp4, mpeg, mpga, m4a, ogg, wav, or webm

    language = request.form.get('language', 'en')
    topic = request.form.get('topic', '')
    # if test mode, we will return dummy response
    testmode = request.form.get('testmode', 'true')

    print(f"process_file Start,language:")
    print(language)
    print(type(language))

    # if its not test mode, we continue with the processs
    # print(f"Type of uploaded_file: {type(uploaded_file)}") #werkzeug.datastructures.file_storage.FileStorage

    if uploaded_file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

        # ✅ Check file extension
    if not allowed_file(uploaded_file.filename):
        return jsonify({
            'error': 'Unsupported file format',
            'allowed_formats': list(ALLOWED_EXTENSIONS),
            'status_code': 400,
            'transcript': "",
            'key_points': [],
            # range from 0-5 can also include negative
            'emotional_map': {"valence": 0, "arousal": 0},
            "labels": [],
            "people": [],
            "mood": "",
            "tomorrow_topic": "",
            "events": [],
        }), 400

    # stop right here if test mode, this is done to save grok api hits, so that we dont exhaust it.
    if testmode == 'true':
        return get_my_output_format(transcription="This is a sample transcript",
                                    bulletPoints=["Point One", "Point Two", "Point Three"], key_themes=["abs workout",
                                                                                                        "project meeting",
                                                                                                        "worked on",
                                                                                                        "calls",
                                                                                                        "AI hackathon team call"],
                                    detected_mood="Calm and composed", tomorrow_prompt="This is the topic for tomorrow",
                                    podcast_ideas=[], reflection=[{"gratitude": ["productive team call",
                                                                                 "opportunity to work on freelance projects"],
                                                                   "learnings": [
                                                                       "importance of planning for the hackathon day"]}],emotional_map=[],suggested_topic="Sample topic")

    try:
        print(f"Type of filename: {uploaded_file.filename}")
        print(f"Type of files mimetype: {uploaded_file.mimetype}")
        print("Transcribing...")
        # https://console.groq.com/docs/api-reference#audio
        # This is Groq client function, these are built in functions from the package  from groq import Groq
        transcription = client.audio.transcriptions.create(
            file=(uploaded_file.filename, uploaded_file.read()),
            model="whisper-large-v3-turbo",
            # model="whisper-large-v3",
            # prompt="Transcribe",  # Optional
            response_format="json",  # Optional
            # todo: update the language dynamically
            # language="en",  # Optional
            language=language,  # Optional
            # temperature=0.0  # Optional
            # temperature=0.7,
        )
        print(transcription.text)
        print("Transcript details:")
        # note that the structure is maintained for simplicity of code and front end processing, here just transcipt alone is returned. others are empty
        return get_my_output_format(transcription=transcription.text, bulletPoints=[], key_themes=[],
                                    detected_mood="", tomorrow_prompt="",
                                    podcast_ideas=[], reflection=[{"gratitude": [], "learnings": []}],emotional_map=[],suggested_topic="")

    except requests.exceptions.RequestException as e:
        # todo: in production, dont display errors
        return jsonify({'error': str(e)}), 500

############################################################################################################################################

@app.route('/upload-file-and-transcribe', methods=['POST'])
def process_file():
    print("upload-file-and-transcribe start")
    # Check if a file part is in the request
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in the request'}), 400

    uploaded_file = request.files['file']
    # in one of these formats: flac, mp3, mp4, mpeg, mpga, m4a, ogg, wav, or webm

    language = request.form.get('language', 'en')
    topic = request.form.get('topic', '')
    # if test mode, we will return dummy response
    testmode = request.form.get('testmode', 'true')

    print(f"process_file Start,language:")
    print(language)
    print(type(language))

    # if its not test mode, we continue with the processs
    # print(f"Type of uploaded_file: {type(uploaded_file)}") #werkzeug.datastructures.file_storage.FileStorage

    if uploaded_file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

        # ✅ Check file extension
    if not allowed_file(uploaded_file.filename):
        return jsonify({
            'error': 'Unsupported file format',
            'allowed_formats': list(ALLOWED_EXTENSIONS),
            'status_code': 400,
            'transcript': "",
            'key_points': [],
            # range from 0-5 can also include negative
            'emotional_map': {"valence": 0, "arousal": 0},
            "labels": [],
            "people": [],
            "mood": "",
            "tomorrow_topic": "",
            "events": [],
        }), 400

    # stop right here if test mode, this is done to save grok api hits, so that we dont exhaust it.
    if testmode == 'true':
        return jsonify({
            'error': 'No Error',
            'status_code': 200,
            'transcript': "This is a sample transcript",
            'key_points': ["Point One", "Point Two", "Point Three"],
            # range from 0-5 can also include negative
            'emotional_map': {"valence": 2, "arousal": 3},
            "labels": ["label1", "label2", "label3"],
            "people": ["people1", "people2", "people3"],
            "mood": "Calm and composed",
            "tomorrow_topic": "This is the topic for tomorrow",
            "events": ["event1", "event2", "event3"],

        }), 200

    try:
        # Prepare file to send to external API
        files = {'file': (uploaded_file.filename, uploaded_file.stream, uploaded_file.mimetype)}
        print(f"Type of filename: {uploaded_file.filename}")
        print(f"Type of files mimetype: {uploaded_file.mimetype}")
        print("Transcribing...")
        # https://console.groq.com/docs/api-reference#audio
        # This is Groq client function, these are built in functions from the package  from groq import Groq
        transcription = client.audio.transcriptions.create(
            file=(uploaded_file.filename, uploaded_file.read()),
            model="whisper-large-v3-turbo",
            # model="whisper-large-v3",
            # prompt="Transcribe",  # Optional
            response_format="json",  # Optional
            # todo: update the language dynamically
            # language="en",  # Optional
            language=language,  # Optional
            # temperature=0.0  # Optional
            # temperature=0.7,
        )
        print(transcription.text)
        print("Transcript details:")

        # Summarize the audio
        print("Summarizing...")
        # bulletPoints=""
        # note: we have to pass transcription.text only, not the entire object
        # bulletPoints=asyncio.run(summarize(transcription.text,language))
        # bulletPoints=bulletPoints.split("\n")
        # bulletPoints.pop(0)#remove the 1st item which is "here is list"
        print("Summarization complete...")
        # emotional map
        emotional_map = []
        # emotional_map = get_emotional_map(transcription)

        # summarize the transcript and then return
        transcription_text = transcription.text
        return summarization_as_json(transcription_text, language)

    except requests.exceptions.RequestException as e:
        # todo: in production, dont display errors
        return jsonify({'error': str(e)}), 500


def summarization_as_json(transcription, language):
    allInOne = asyncio.run(summarize(transcription, language))
    dataAllInOne = json.loads(allInOne)
    print(dataAllInOne)
    print(allInOne)
    print(type(allInOne))
    # bulletPoints=[]
    # the summary in 3 points from the transcript
    bulletPoints = dataAllInOne["summary_bullets"]
    # key_themes=[]
    key_themes = dataAllInOne["key_themes"]
    # emotion=[]
    # the emotinal map containing valence and arousal, which can be plotted in graph
    emotion = dataAllInOne["emotion"]
    # detected_mood=[]
    # a dominant mood
    detected_mood = dataAllInOne["detected_mood"]
    # tomorrow_prompt=""
    # idea for tomorrow what the user wishes to speak
    podcast_ideas = dataAllInOne["podcast_ideas"]
    # emotional_map=[]
    emotional_map = emotion

    # tomorrow_prompt=""
    # this contains the gratitude and learnings
    reflection = dataAllInOne["reflection"]

    # tomorrow_prompt=""
    tomorrow_prompt = dataAllInOne["tomorrow_prompt"]
    suggested_topic = dataAllInOne["suggested_topic"]

    if bulletPoints == "Error":
        bulletPoints = []

    if transcription != "":
        return get_my_output_format(transcription=transcription, bulletPoints=bulletPoints, key_themes=key_themes,
                                    detected_mood=detected_mood, tomorrow_prompt=tomorrow_prompt,
                                    podcast_ideas=podcast_ideas, reflection=reflection,emotional_map=emotional_map,suggested_topic=suggested_topic)
    else:
        return jsonify({
            'error': 'External API error',
            'status_code': 500,
            'transcript': "",
            'key_points': [""],
            # range from 0-5 can also include negative
            'emotional_map': {"valence": 0, "arousal": 0},
            "labels": [""],
            "people": [""],
            "mood": "",
            "tomorrow_topic": ""

        }), 500


def get_my_output_format(transcription, bulletPoints, emotional_map, key_themes, detected_mood, tomorrow_prompt,
                         podcast_ideas, reflection,suggested_topic):
    return jsonify({
        'error': 'No Error',
        'status_code': 200,
        'transcript': transcription,
        # todo: make into array
        # 'key_points': ["Point One", "Point Two", "Point Three"],
        'key_points': bulletPoints,
        # range from 0-5 can also include negative
        'emotional_map': emotional_map,
        "labels": key_themes,
        "people": ["people1", "people2", "people3"],
        "mood": detected_mood,
        "tomorrow_topic": tomorrow_prompt,
        "podcast_ideas": podcast_ideas,
        "reflection": reflection,
        "events": ["event1", "event2", "event3"],
        "suggested_topic":suggested_topic,

    }), 200


# utils
def allowed_file(filename):
    """Check if the file has an allowed extension"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


async def summarize(transcript, language):
    try:
        # transcript=("So, this is Raj speaking, and i wanna just share about how my day went today."
        #             "The day started with a meeting, it was productive, I planned few taks insted of taking too many at time"
        #             "which i usually do and there will be too much context switching and discussions that i was not able to complete even"
        #             "one task earlier, but today, since i focused on only few tasks, it was good and managable, i wish to be awarae of this"
        #             "and be always taking in tasks and planning better")
        # prefixPrompt=get_prompt_prefix(language)
        prefixPrompt = getDetailedPromptInclIdealanguage(language)
        #         summary_prompt = f"""
        #         Summarize the following transcript into exactly 3 concise bullet points.
        #
        #         Guidelines:
        # - Write in **first-person**, as if I am the one speaking.
        # - Do NOT use phrases like "the speaker said" or "the speaker mentioned".
        # - Keep it concise and natural, like key talking points from a speech.
        #
        #         {transcript}
        #         """
        summary_prompt = f"""
        {prefixPrompt}\n
        {transcript}"""

        print("Prompt is")
        print(summary_prompt)
        client = AsyncGroq()

        chat_completion = await client.chat.completions.create(
            #
            # Required parameters
            #
            messages=[
                # Set an optional system message. This sets the behavior of the
                # assistant and can be used to provide specific instructions for
                # how it should behave throughout the conversation.
                {
                    "role": "system",
                    "content": "You are a summarization assistant that writes from the speaker's point of view."
                },
                # Set a user message for the assistant to respond to.
                {
                    "role": "user",
                    "content": summary_prompt,
                }
            ],

            # The language model which will generate the completion.
            model="llama-3.3-70b-versatile",

            #
            # Optional parameters
            #

            # Controls randomness: lowering results in less random completions.
            # As the temperature approaches zero, the model will become
            # deterministic and repetitive.
            temperature=0.5,

            # The maximum number of tokens to generate. Requests can use up to
            # 2048 tokens shared between prompt and completion.
            max_completion_tokens=1024,

            # Controls diversity via nucleus sampling: 0.5 means half of all
            # likelihood-weighted options are considered.
            top_p=1,

            # A stop sequence is a predefined or user-specified text string that
            # signals an AI to stop generating content, ensuring its responses
            # remain focused and concise. Examples include punctuation marks and
            # markers like "[end]".
            stop=None,

            # If set, partial message deltas will be sent.
            stream=False,
        )

        # Print the completion returned by the LLM.
        print(chat_completion.choices[0].message.content)
        return chat_completion.choices[0].message.content
    except Exception as e:  # Catching any other exception
        print(f"An unexpected error occurred: {e}")
        return "Error"


# def getAllInOnPrompt(language):
#     return """Provide ONLY a valid JSON object with this exact structure (no markdown, no extra text):
# {{
#   "summary_bullets": ["point 1", "point 2", "point 3"],
#   "key_themes": ["theme 1", "theme 2", "theme 3"],
#   "emotion": {{
#     "valence": <number between -10 and 10, where -10 is unpleasant and 10 is pleasant>,
#     "arousal": <number between -10 and 10, where -10 is calm and 10 is energized>
#   }},
#   "detected_mood": "<one word mood like: calm, anxious, happy, frustrated, content, excited, sad, angry, peaceful, stressed>",
#   "tomorrow_prompt": "<a brief, actionable suggestion for tomorrow based on today's entry>"
# }}
#
# Guidelines:
# - Summary bullets should capture the main points concisely
# - Key themes should identify underlying topics or concerns
# - Emotion coordinates should reflect the overall emotional tone
# - Tomorrow's prompt should be constructive and forward-looking.
#
# Here is the input:""";

def getDetailedPromptInclIdealanguage(language):
    return """Provide ONLY a valid JSON object with this exact structure (no markdown, no extra text):
{{
  "summary_bullets": ["point 1", "point 2", "point 3"],
  "key_themes": ["theme 1", "theme 2", "theme 3"],
  "emotion": {{
    "valence": <number between -10 and 10, where -10 is unpleasant and 10 is pleasant>,
    "arousal": <number between -10 and 10, where -10 is calm and 10 is energized>
  }},
  "detected_mood": "<one word mood like: calm, anxious, happy, frustrated, content, excited, sad, angry, peaceful, stressed>",
  "reflection": {{
    "gratitude": ["thing 1", "thing 2", "thing 3"],
    "learnings": ["learning 1", "learning 2", "learning 3"]
  }},
  "podcast_ideas": [
    {{
      "title": "<compelling podcast episode title>",
      "angle": "<unique perspective or approach>",
      "why": "<brief explanation of why this would resonate with audiences>"
    }}
  ],
  "tomorrow_prompt": "<a brief, actionable suggestion for tomorrow based on today's entry>",
  "suggested_topic": "<Analyze the input and provide the overall topic or main subject being discussed. Return a suggested phrase or short sentence (5-10 words) that captures what this input data is fundamentally about to create as topic>",
}}

Guidelines:
- Summary bullets should capture the main points concisely, it can have maximum 3 points
- Key themes should identify underlying topics or concerns
- Emotion coordinates should reflect the overall emotional tone
- Reflection gratitude should list things the person expressed appreciation for (use empty array if none)
- Reflection learnings should capture insights, realizations, or lessons mentioned (use empty array if none)
- Podcast ideas should be generated for virtually all content - think creatively about how to turn any experience, thought, or moment into shareable content. Consider angles like: personal anecdotes, life lessons, productivity tips, relationship insights, career reflections, daily observations, problem-solving approaches, or emotional journeys. Even mundane moments can become relatable podcast episodes
- Provide 2-4 podcast ideas as simple, engaging episode titles or concepts
- Be generous and creative - if someone talked about it, there's probably a podcast angle
- If there are rants and negative experiences, return empty array for podcast_ideas
- Tomorrow's prompt should be constructive and forward-looking

Here is the input:"""


@app.route('/')
def hello_world():  # put application's code here
    return 'Hello World!'


if __name__ == '__main__':
    app.run()
