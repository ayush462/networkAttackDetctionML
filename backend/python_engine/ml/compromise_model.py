import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

def train_model():
    # Features: [vulnerability, asset, firewall_strength]
    # Scaling is crucial for Logistic Regression performance
    
    X = np.array([
        [2, 1, 9], [1, 2, 8], [3, 1, 9], # Low Risk
        [4, 5, 7], [5, 4, 6], [4, 6, 6], # Med Risk
        [8, 9, 3], [9, 10, 2], [8, 8, 4], # High Risk
        [9, 9, 1], [10, 10, 1]           # Critical
    ])

    # 1: Compromised, 0: Safe
    y = np.array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1])

    # Create a pipeline that scales data then fits the model
    # Industry-grade approach for stable weights
    model_pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', LogisticRegression(solver='lbfgs', max_iter=1000))
    ])

    model_pipeline.fit(X, y)

    return model_pipeline
