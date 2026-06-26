import unittest
from unittest.mock import patch, MagicMock
import numpy as np

# Simple test to verify the model logic works without spinning up Streamlit UI
class TestHearingAnalyzer(unittest.TestCase):

    @patch('streamlit.set_page_config')
    @patch('streamlit.title')
    def test_model_loading_and_inference(self, mock_title, mock_set_page_config):
        # We can't easily test streamlit app.py directly because it runs linearly,
        # but we can test the model loading function we created.
        import app

        # Verify model loads
        model, le_level, le_pattern, scaler = app.load_resources()
        self.assertIsNotNone(model)
        self.assertIsNotNone(le_level)
        self.assertIsNotNone(le_pattern)
        self.assertIsNotNone(scaler)

        # Verify inference works with dummy data
        import torch
        age = 30
        thresholds = [10, 10, 15, 20, 25, 30] # Normal-ish hearing
        input_data = [age] + thresholds
        input_array = np.array([input_data])
        input_scaled = scaler.transform(input_array)
        input_tensor = torch.tensor(input_scaled, dtype=torch.float32)

        with torch.no_grad():
            out_level, out_pattern, out_score, out_ear_age = model(input_tensor)

        self.assertEqual(out_level.shape, (1, len(le_level.classes_)))
        self.assertEqual(out_pattern.shape, (1, len(le_pattern.classes_)))
        self.assertEqual(out_score.shape, (1, 1))
        self.assertEqual(out_ear_age.shape, (1, 1))

if __name__ == '__main__':
    unittest.main()
