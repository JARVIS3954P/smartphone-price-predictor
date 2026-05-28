import os
import joblib
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify, render_template

app = Flask(__name__)

# Load model and metadata
model_path = os.path.join(os.path.dirname(__file__), 'best_model.joblib')
metadata_path = os.path.join(os.path.dirname(__file__), 'model_metadata.joblib')

pipeline = joblib.load(model_path)
metadata = joblib.load(metadata_path)

@app.route('/')
def index():
    return render_template('index.html', 
                           brands=metadata['brands'], 
                           os_types=metadata['os_types'])

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Build input dataframe for pipeline
        input_data = {
            'brand': [str(data.get('brand', 'Samsung'))],
            'rating': [float(data.get('rating', 78.0))],
            'is_foldable': [bool(data.get('is_foldable', False))],
            'ram_gb': [float(data.get('ram_gb', 8.0))],
            'rom_gb': [float(data.get('rom_gb', 128.0))],
            'battery_capacity_mah': [float(data.get('battery_capacity_mah', 5000.0))],
            'fast_charging_w': [float(data.get('fast_charging_w', 33.0))],
            'has_fast_charging': [int(data.get('has_fast_charging', 1))],
            'screen_size_inches': [float(data.get('screen_size_inches', 6.6))],
            'display_width_px': [float(data.get('display_width_px', 1080.0))],
            'display_height_px': [float(data.get('display_height_px', 2400.0))],
            'refresh_rate_hz': [float(data.get('refresh_rate_hz', 120.0))],
            'primary_rear_mp': [float(data.get('primary_rear_mp', 50.0))],
            'secondary_rear_mp': [float(data.get('secondary_rear_mp', 8.0))],
            'tertiary_rear_mp': [float(data.get('tertiary_rear_mp', 2.0))],
            'front_mp': [float(data.get('front_mp', 16.0))],
            'os_type': [str(data.get('os_type', 'Android'))],
            'os_version': [float(data.get('os_version', 13.0))],
            'has_card_slot': [int(data.get('has_card_slot', 1))],
            'is_hybrid_slot': [int(data.get('is_hybrid_slot', 0))],
            'card_capacity_gb': [float(data.get('card_capacity_gb', 1024.0))]
        }
        
        df_input = pd.DataFrame(input_data)
        
        # Predict price (model outputs log-transformed value)
        pred_log = pipeline.predict(df_input)
        price_pred = float(np.expm1(pred_log)[0])
        
        # Ensure predicted price is reasonable (non-negative)
        price_pred = max(3000.0, price_pred)
        
        return jsonify({
            'success': True,
            'predicted_price': round(price_pred, 2)
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
