import numpy as np
from sklearn.ensemble import RandomForestClassifier

# ================================
# ML MODEL
# ================================

MODEL = RandomForestClassifier(
    n_estimators=300,
    max_depth=8,
    random_state=42
)

# ----------------
# TRAINING DATA
# ----------------
# Features:
# [syn_rate, rst_rate, unique_ports, unique_src, arp_rate, mac_per_ip]

X = np.array([
    [0.05, 0.01, 2, 1, 0, 1],     # normal
    [0.70, 0.05, 90, 1, 0, 1],    # scan
    [0.20, 0.65, 3, 1, 0, 1],     # bruteforce
    [0.02, 0.00, 1, 1, 50, 4],    # mitm
    [0.90, 0.02, 15, 1, 0, 1],    # syn_flood
])

y = np.array([
    "normal",
    "scan",
    "bruteforce",
    "mitm",
    "syn_flood"
])

MODEL.fit(X, y)

# ================================
# PREDICTION
# ================================

def predict_attack(features):
    probs = MODEL.predict_proba([features])[0]
    idx = probs.argmax()

    return MODEL.classes_[idx], float(probs[idx])
