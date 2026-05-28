# AI Smartphone Price Predictor

This is an end-to-end Machine Learning project that leverages supervised learning algorithms to predict smartphone market prices based on technical specifications. The project includes a complete data cleaning and feature extraction pipeline, evaluation of **12 different supervised machine learning regression models**, and a sleek **Glassmorphism Web Dashboard** for real-time model inference.

---

## Project Architecture & Preprocessing Pipeline

The raw dataset scraped from online listings consists of **1,020 rows and 11 columns**, where almost all feature columns are unstructured, composite text strings (e.g., camera specifications, RAM/storage configurations, battery size with charging watts).

The following flowchart outlines the end-to-end preprocessing pipeline implemented in the codebase:

```mermaid
graph TD
    A["Raw Dataset (1,020 rows, 11 columns)"] 
    --> B["Step 1: Drop Exact Duplicates (1,019 rows remaining)"]
    B --> C["Step 2: 10-Stage Column Alignment Parser (Fix column shifts)"]
    C --> D["Step 3: Noise Filtering (Remove 242 basic feature phones)"]
    D --> E["Clean Modern Smartphones (777 rows remaining)"]
    E --> F["Step 4: Regex Feature Extraction (Create 23 numerical/categorical features)"]
    F --> G["Step 5: Missing Value Imputation (Impute ratings via brand-wise medians)"]
    G --> H["Cleaned & Prepared Dataset (777 rows, 23 features)"]
```

### Detailed Pipeline Steps

1. **Handling Duplicates**: Drop exact duplicate rows, reducing rows from **1,020** to **1,019**.
2. **10-Stage Column Alignment**: Web scraping frequently introduces column shifts when specifications are missing. A sequential **10-stage parser** was constructed to detect keyword indicators (`mAh`, `GHz`, `MB`, `Android`, etc.) in the wrong columns and restore them.
   * *Critical Optimization*: The parser runs **Rule 4 (Processor in RAM Shift)** before **Rule 2 (RAM in Battery Shift)**. If Rule 2 ran first, processor details for 26 models would have been incorrectly discarded as RAM specifications.
3. **Filtering Out Feature Phone Noise**: Basic keypad feature phones (like the Nokia 2660 Flip) skew pricing models because they operate in a completely different price bracket (typically < ₹3,000) and have archaic specifications. A phone is filtered out if:
   * Price is less than **₹3,000**
   * Screen size is less than **4.0 inches**
   * RAM contains the unit **"MB"** (instead of GB)
   * *Result*: **242 feature phones** removed, leaving **777 modern smartphones**.
4. **Text-Based Feature Extraction**: Decomposed complex specification text strings into clean, model-ready numerical columns:
   * **RAM & Storage**: Extracted `ram_gb` and `rom_gb` (converting TB to GB).
   * **Battery**: Parsed capacities and speeds to get `battery_capacity_mah`, `fast_charging_w`, and `has_fast_charging` (binary).
   * **Display**: Parsed display strings to extract `screen_size_inches`, `display_width_px`, `display_height_px`, and `refresh_rate_hz`.
   * **Camera**: Split rear and front configurations, extracting `primary_rear_mp`, `secondary_rear_mp`, `tertiary_rear_mp`, and `front_mp`.
   * **OS**: Normalized values to `os_type` (`Android`, `iOS`, `Other`) and extracted `os_version`.
   * **Expandable Storage**: Parsed card slots into `has_card_slot` (binary), `is_hybrid_slot` (binary), and `card_capacity_gb`.
5. **Missing Value Imputation**: Imputed missing ratings using the **median rating of their respective brand**. If a brand had no rated models, the overall median rating of **78.0** was applied.

---

## 📊 Correlation Analysis & Key Insights

Computing Pearson correlation coefficients between the cleaned numerical features and `price` yields fascinating structural insights:

*   **`rom_gb` (+0.773)**: *Strongest positive correlation*. Internal storage space is the single highest pricing driver.
*   **`display_width_px` (+0.585)**: *High positive correlation*. Premium displays have higher resolutions (e.g. 1440px width vs. 720px width).
*   **`rating` (+0.499)**: *Moderate positive correlation*. More expensive phones generally receive higher expert/spec ratings.
*   **`screen_size_inches` (+0.063)**: *Near-zero correlation*. Budget and premium phones now have almost identical physical screen sizes (~6.5–6.7 inches). Size is not a pricing differentiator, but *resolution* is.
*   **`battery_capacity_mah` (-0.310)**: *Moderate negative correlation*. Budget phones often feature massive batteries (6,000mAh+) to target heavy users, whereas ultra-premium flagships focus on slim builds and CPU efficiency, using standard 4,000–5,000mAh batteries.
*   **`has_card_slot` (-0.582)**: *Strong negative correlation*. Premium smartphones (e.g., iPhones, Samsung S-series, Google Pixels) have completely abandoned expandable storage, forcing users to buy higher internal storage tiers. Budget phones almost always include card slots.

---

## 🤖 Supervised Machine Learning Validation Results

We evaluated **12 different supervised machine learning regression models** inside the project notebook: [predictor.ipynb](file:///c:/dev/projects/smartphones-price-predictor/predictor.ipynb). 

To ensure stability across the wide range of smartphone prices, a log-transformation `y = log(price)` was applied to the target variable during training, and predictions were exponentiated back to the original rupee scale using `np.expm1` for validation.

The exact metrics sorted by **Test $R^2$ score** (highest to lowest) are:

| Rank | Model | Test $R^2$ Score | Test MAE (₹) | Test RMSE (₹) | Test MAPE (%) | CV Train $R^2$ |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **1** | **Random Forest** | **0.9720** | **₹2,813.17** | **₹4,639.09** | **11.63%** | **0.9304** |
| 2 | XGBoost | 0.9643 | ₹2,912.02 | ₹5,237.17 | 11.69% | 0.9361 |
| 3 | Gradient Boosting | 0.9527 | ₹3,530.83 | ₹6,029.78 | 12.82% | 0.9371 |
| 4 | LightGBM | 0.9434 | ₹3,400.73 | ₹6,593.76 | 12.77% | 0.9377 |
| 5 | SVR (RBF Kernel) | 0.9231 | ₹3,826.76 | ₹7,685.36 | 15.77% | 0.9288 |
| 6 | Decision Tree | 0.9099 | ₹4,550.64 | ₹8,316.80 | 17.49% | 0.8548 |
| 7 | AdaBoost | 0.8872 | ₹4,833.27 | ₹9,309.67 | 18.35% | 0.8978 |
| 8 | Ridge Regression | 0.8530 | ₹5,061.24 | ₹10,624.88 | 17.05% | 0.9184 |
| 9 | ElasticNet | 0.8477 | ₹5,598.76 | ₹10,817.82 | 19.43% | 0.8944 |
| 10 | Linear Regression | 0.8458 | ₹5,077.36 | ₹10,885.00 | 17.00% | 0.9177 |
| 11 | KNN Regressor | 0.8364 | ₹4,615.29 | ₹11,208.62 | 15.89% | 0.8980 |
| 12 | Lasso Regression | 0.8266 | ₹6,102.95 | ₹11,542.59 | 20.99% | 0.8799 |

### Feature Importance (Random Forest Regressor)
The features ranked by their Gini importance in our best-performing model:
1. **`display_width_px` (29.7%)**: The strongest pricing differentiator. This is a proxy for panel quality (OLED vs. LCD).
2. **`secondary_rear_mp` (15.0%)**: Premium phones pack high-quality ultra-wide or telephoto secondary lenses (12MP–50MP).
3. **`display_height_px` (12.5%)**: Associated with display width to determine resolution limits.
4. **`rom_gb` (10.6%)**: Storage tiering is systematically used by manufacturers to upscale pricing.

---

## 🎨 Interactive Glassmorphism Dashboard

We built a beautiful, dark-mode Web Dashboard utilizing our best-performing Random Forest pipeline. The frontend communicates with a Flask backend to serve real-time predictions.

### Key Web Features:
*   **Quick Spec Presets**: Click *Ultra-Premium*, *Mid-Range*, or *Entry/Budget* preset buttons to instantly fill inputs with realistic, pre-configured specifications.
*   **Tab-Grouped Specifications**: Form fields are split across responsive tabs (*General*, *Display*, *Performance*, *Cameras*, *Battery & Slot*) to ensure a smooth layout.
*   **Dependent Form Validations**: Toggling expandable card slots automatically enables/disables dependent hybrid toggles and capacity menus.
*   **Animated Counter & Badges**: Price results count up dynamically and are automatically categorized into pricing tiers (*Budget Class*, *Mid-Range Tier*, *Flagship Tier*, *Ultra-Premium Tier*).

---

## 🚀 Running the Project Locally

### 1. Setup Environment & Install Dependencies
Ensure you have Python installed, then set up the virtual environment:
```powershell
# Create venv (if not already present)
python -m venv venv

# Activate venv (Windows PowerShell)
.\venv\Scripts\activate

# Install requirements
pip install -r requirements.txt
```

### 2. View/Execute Notebook
The preprocessing and modeling pipeline are fully detailed and executed inside the notebook:
```powershell
# Launch jupyter lab or notebook
jupyter notebook
```
Open [predictor.ipynb](file:///c:/dev/projects/smartphones-price-predictor/predictor.ipynb) to inspect the code, metrics, and plots.

### 3. Run the Web Dashboard
Start the local web server to predict smartphone prices interactively:
```powershell
# Start the Flask app
python app.py
```
Open your browser and navigate to **[http://127.0.0.1:5000](http://127.0.0.1:5000)**.
