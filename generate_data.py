import numpy as np
import pandas as pd
import random

# Frequencies tested in standard audiogram
frequencies = [250, 500, 1000, 2000, 4000, 8000]
num_samples = 10000

data = []

for _ in range(num_samples):
    age = random.randint(10, 80)

    # Base hearing thresholds
    thresholds = {}

    # Decide pattern
    pattern = random.choices(
        ['Normal', 'Mild', 'Moderate', 'Severe', 'Profound', 'Noise-Induced', 'Age-Related'],
        weights=[30, 20, 15, 10, 5, 10, 10]
    )[0]

    if pattern == 'Normal':
        for f in frequencies:
            thresholds[f] = random.randint(-10, 20)
        level = 'Normal'

    elif pattern == 'Mild':
        for f in frequencies:
            thresholds[f] = random.randint(21, 40)
        level = 'Mild'

    elif pattern == 'Moderate':
        for f in frequencies:
            thresholds[f] = random.randint(41, 55)
        level = 'Moderate'

    elif pattern == 'Severe':
        for f in frequencies:
            thresholds[f] = random.randint(56, 70)
        level = 'Severe'

    elif pattern == 'Profound':
        for f in frequencies:
            thresholds[f] = random.randint(71, 90)
        level = 'Profound'

    elif pattern == 'Noise-Induced':
        for f in frequencies:
            if f == 4000:
                thresholds[f] = random.randint(40, 80) # Characteristic notch
            else:
                thresholds[f] = random.randint(-10, 30)
        level = 'Mild' # Generally, though 4k is bad

    elif pattern == 'Age-Related':
        # High frequency loss
        for f in frequencies:
            if f <= 1000:
                thresholds[f] = random.randint(-10, 30)
            elif f == 2000:
                thresholds[f] = random.randint(20, 50)
            else:
                thresholds[f] = random.randint(40, 80)
        level = 'Moderate'

    # Introduce some noise to make it realistic
    for f in frequencies:
        thresholds[f] += random.randint(-5, 5)
        thresholds[f] = max(-10, min(120, thresholds[f])) # Clamp to valid dB ranges

    # Calculate Hearing Health Score
    # Simple average of thresholds (lower is better, so invert it)
    avg_threshold = sum(thresholds.values()) / len(thresholds)
    # Score out of 100
    score = max(0, 100 - (avg_threshold / 120 * 100))

    # Ear age estimation (rough logic: higher high-frequency loss -> older ear age)
    high_freq_avg = (thresholds[4000] + thresholds[8000]) / 2
    estimated_ear_age = age + (high_freq_avg / 2) # Penalize high freq loss
    estimated_ear_age = min(100, max(10, estimated_ear_age))

    row = {
        'Age': age,
        'Threshold_250Hz': thresholds[250],
        'Threshold_500Hz': thresholds[500],
        'Threshold_1000Hz': thresholds[1000],
        'Threshold_2000Hz': thresholds[2000],
        'Threshold_4000Hz': thresholds[4000],
        'Threshold_8000Hz': thresholds[8000],
        'Pattern': pattern,
        'Hearing_Loss_Level': level,
        'Hearing_Health_Score': round(score, 2),
        'Estimated_Ear_Age': round(estimated_ear_age)
    }
    data.append(row)

df = pd.DataFrame(data)
df.to_csv('hearing_data.csv', index=False)
print("Synthetic dataset 'hearing_data.csv' generated with 10000 samples.")
