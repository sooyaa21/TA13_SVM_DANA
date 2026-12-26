
from flask import Flask, render_template, request, jsonify
import joblib
import re
import os

# =================================
# FLASK CONFIGURATION
# =================================

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "model")

# =================================
# MODEL FILE PATHS
# =================================

MODEL_PATH = os.path.join(
    MODEL_DIR, "svm_dana_model.pkl"
)

TFIDF_PATH = os.path.join(
    MODEL_DIR, "tfidf_vectorizer.pkl"
)

STOPWORDS_PATH = os.path.join(
    MODEL_DIR, "stopwords.pkl"
)

# =================================
# LOAD MODEL DAN VECTORIZER
# =================================

model = joblib.load(MODEL_PATH)
tfidf = joblib.load(TFIDF_PATH)

# Memuat stopwords yang sama dengan Google Colab
FILTER_STOPWORDS = set(
    joblib.load(STOPWORDS_PATH)
)

print("SVM Model berhasil dimuat!")
print("TF-IDF berhasil dimuat!")
print("Stopwords berhasil dimuat:", len(FILTER_STOPWORDS))

# =================================
# TEXT PREPROCESSING
# Sama dengan Google Colab
# =================================

def preprocess_text(text):

    text = str(text).lower()

    # Menghapus URL
    text = re.sub(
        r'http\S+|www\S+',
        ' ',
        text
    )

    # Menghapus angka dan karakter khusus
    text = re.sub(
        r'[^a-z\s]',
        ' ',
        text
    )

    # Menghapus spasi berlebih
    text = re.sub(
        r'\s+',
        ' ',
        text
    ).strip()

    # Tokenisasi
    tokens = text.split()

    # Menghapus stopwords
    tokens = [
        word for word in tokens
        if word not in FILTER_STOPWORDS
    ]

    return ' '.join(tokens)


# =================================
# DASHBOARD
# =================================

@app.route('/')
def home():

    return render_template('index.html')


# =================================
# SENTIMENT ANALYSIS
# =================================

@app.route('/predict', methods=['POST'])
def predict():

    try:

        data = request.get_json(silent=True) or request.form

        review = str(
            data.get('review', '')
        ).strip()

        # Validasi input kosong
        if not review:

            return jsonify({
                'success': False,
                'error': 'Masukkan ulasan terlebih dahulu.'
            }), 400

        # Batas karakter
        if len(review) > 2000:

            return jsonify({
                'success': False,
                'error': 'Ulasan maksimal 2000 karakter.'
            }), 400

        # Preprocessing
        clean_text = preprocess_text(review)

        if not clean_text:

            return jsonify({
                'success': False,
                'error': 'Ulasan tidak memiliki kata yang dapat dianalisis.'
            }), 400

        # TF-IDF Transformation
        vector = tfidf.transform([
            clean_text
        ])

        # Prediksi SVM
        prediction = int(
            model.predict(vector)[0]
        )

        sentiment = (
            'POSITIVE'
            if prediction == 1
            else 'NEGATIVE'
        )

        # Decision Function
        decision_score = float(
            model.decision_function(vector)[0]
        )

        # Penjelasan hasil
        explanation = (
            'Ulasan menunjukkan kecenderungan pengalaman positif terhadap aplikasi DANA.'
            if prediction == 1
            else
            'Ulasan menunjukkan kecenderungan pengalaman negatif terhadap aplikasi DANA.'
        )

        return jsonify({

            'success': True,

            'review': review,

            'clean_text': clean_text,

            'sentiment': sentiment,

            'label': prediction,

            'decision_score': round(
                decision_score, 4
            ),

            'explanation': explanation

        })

    except Exception:

        app.logger.exception(
            "Terjadi kesalahan saat prediksi."
        )

        return jsonify({

            'success': False,

            'error': 'Terjadi kesalahan saat memproses ulasan.'

        }), 500


# =================================
# VERCEL ENTRY POINT
# =================================

if __name__ == '__main__':

    app.run(debug=True)
