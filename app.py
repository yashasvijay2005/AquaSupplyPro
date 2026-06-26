import streamlit as st
import torch
import torch.nn as nn
import pandas as pd
import numpy as np
import pickle
import plotly.graph_objects as go

# --- Load Model and Encoders ---
@st.cache_resource
def load_resources():
    # Model Definition (Must match training code)
    class HearingModel(nn.Module):
        def __init__(self, input_dim, num_levels, num_patterns):
            super(HearingModel, self).__init__()
            self.shared1 = nn.Linear(input_dim, 64)
            self.relu1 = nn.ReLU()
            self.shared2 = nn.Linear(64, 128)
            self.relu2 = nn.ReLU()
            self.dropout = nn.Dropout(0.2)
            self.shared3 = nn.Linear(128, 64)
            self.relu3 = nn.ReLU()

            self.level_head = nn.Linear(64, num_levels)
            self.pattern_head = nn.Linear(64, num_patterns)
            self.score_head = nn.Linear(64, 1)
            self.ear_age_head = nn.Linear(64, 1)

        def forward(self, x):
            x = self.relu1(self.shared1(x))
            x = self.relu2(self.shared2(x))
            x = self.dropout(x)
            x = self.relu3(self.shared3(x))

            out_level = self.level_head(x)
            out_pattern = self.pattern_head(x)
            out_score = self.score_head(x)
            out_ear_age = self.ear_age_head(x)

            return out_level, out_pattern, out_score, out_ear_age

    with open('le_level.pkl', 'rb') as f:
        le_level = pickle.load(f)
    with open('le_pattern.pkl', 'rb') as f:
        le_pattern = pickle.load(f)
    with open('scaler.pkl', 'rb') as f:
        scaler = pickle.load(f)

    num_levels = len(le_level.classes_)
    num_patterns = len(le_pattern.classes_)

    model = HearingModel(7, num_levels, num_patterns) # 7 input features (Age + 6 freqs)
    model.load_state_dict(torch.load('hearing_model.pth'))
    model.eval() # Set to evaluation mode

    return model, le_level, le_pattern, scaler

try:
    model, le_level, le_pattern, scaler = load_resources()
except Exception as e:
    st.error(f"Error loading model resources: {e}")
    st.stop()

# --- Streamlit UI ---
st.set_page_config(page_title="AI Hearing Test Analyzer", page_icon="👂", layout="wide")

st.title("👂 AI Hearing Test Analyzer")
st.markdown("""
Welcome to the AI Hearing Test Analyzer!
Adjust the sliders below to indicate the softest sound (in decibels, dB) you can hear at each frequency.
The AI model will analyze your inputs in real-time.
""")

# --- Input Form ---
st.sidebar.header("Your Information")
age = st.sidebar.number_input("Your Age", min_value=1, max_value=120, value=30)

st.sidebar.header("Hearing Test Results (dB HL)")
st.sidebar.markdown("*(Lower is better. 0-20 dB is typically normal)*")

freqs = [250, 500, 1000, 2000, 4000, 8000]
thresholds = {}

for f in freqs:
    thresholds[f] = st.sidebar.slider(f"{f} Hz", min_value=-10, max_value=120, value=10, step=1)

# Prepare input for model
input_data = [age] + [thresholds[f] for f in freqs]
input_array = np.array([input_data])
input_scaled = scaler.transform(input_array)
input_tensor = torch.tensor(input_scaled, dtype=torch.float32)

# --- Prediction ---
with torch.no_grad():
    out_level, out_pattern, out_score, out_ear_age = model(input_tensor)

    # Process outputs
    pred_level_idx = torch.argmax(out_level, dim=1).item()
    pred_level = le_level.classes_[pred_level_idx]

    pred_pattern_idx = torch.argmax(out_pattern, dim=1).item()
    pred_pattern = le_pattern.classes_[pred_pattern_idx]

    pred_score = out_score.item()
    pred_ear_age = out_ear_age.item()

# Ensure sensible bounds
pred_score = max(0.0, min(100.0, pred_score))
pred_ear_age = max(1.0, min(120.0, pred_ear_age))

# --- Main Dashboard ---
col1, col2, col3 = st.columns(3)

with col1:
    st.subheader("Diagnosis")
    st.info(f"**Loss Level:** {pred_level}")
    st.info(f"**Identified Pattern:** {pred_pattern}")

with col2:
    st.subheader("Health Score")
    # Gauge Chart for Score
    fig_score = go.Figure(go.Indicator(
        mode="gauge+number",
        value=pred_score,
        domain={'x': [0, 1], 'y': [0, 1]},
        gauge={
            'axis': {'range': [0, 100]},
            'bar': {'color': "darkblue"},
            'steps': [
                {'range': [0, 50], 'color': "lightcoral"},
                {'range': [50, 80], 'color': "khaki"},
                {'range': [80, 100], 'color': "lightgreen"}
            ]
        }
    ))
    fig_score.update_layout(height=200, margin=dict(l=10, r=10, t=10, b=10))
    st.plotly_chart(fig_score, width='stretch')

with col3:
    st.subheader("Ear Age Estimation")
    delta_age = int(pred_ear_age) - age

    # Bullet Chart for Age comparison
    fig_age = go.Figure(go.Indicator(
        mode="number+gauge+delta",
        value=int(pred_ear_age),
        delta={'reference': age, 'position': "top"},
        domain={'x': [0.1, 1], 'y': [0.2, 0.9]},
        title={'text': "Ear Age"},
        gauge={
            'shape': "bullet",
            'axis': {'range': [None, max(120, age+10, int(pred_ear_age)+10)]},
            'threshold': {
                'line': {'color': "red", 'width': 2},
                'thickness': 0.75,
                'value': age
            },
            'bar': {'color': "darkblue"}
        }
    ))
    fig_age.update_layout(height=200, margin=dict(l=10, r=10, t=10, b=10))
    st.plotly_chart(fig_age, width='stretch')
    st.caption(f"Target line (red) is your actual age: {age} yrs.")

st.markdown("---")

# --- Audiogram Visualization ---
st.subheader("Interactive Audiogram")

# Standard audiogram format:
# X-axis: Frequency (Log scale, often presented linearly in octaves)
# Y-axis: Hearing Level (dB), inverted (0 at top, 120 at bottom)

x_vals = [str(f) for f in freqs]
y_vals = [thresholds[f] for f in freqs]

fig = go.Figure()

# Plot user's hearing
fig.add_trace(go.Scatter(
    x=x_vals,
    y=y_vals,
    mode='lines+markers',
    name='Your Hearing',
    line=dict(color='red', width=3),
    marker=dict(symbol='x', size=10)
))

# Normal Hearing Baseline area
fig.add_hrect(y0=-10, y1=20, line_width=0, fillcolor="green", opacity=0.1, annotation_text="Normal Hearing Zone", annotation_position="top left")

# Update layout to match standard Audiogram
fig.update_layout(
    xaxis_title="Frequency (Hz)",
    yaxis_title="Hearing Level (dB HL)",
    yaxis=dict(autorange="reversed", range=[130, -10], dtick=10), # Invert Y axis
    template="plotly_white",
    height=500
)

st.plotly_chart(fig, width='stretch')

st.markdown("""
**How to read this chart:**
* The red line with 'X' markers represents your hearing thresholds.
* Points higher up on the chart (lower dB values) indicate better hearing.
* The green shaded area represents the "Normal Hearing" range (-10 to 20 dB).
* If your line drops below the green area, it indicates hearing loss at those frequencies.
""")
