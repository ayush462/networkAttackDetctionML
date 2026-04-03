# state.py

GLOBAL_STATE = {
    "graph": None,
    "version": 0,

    # ip -> attacker state
    "attackers": {
        # "1.2.3.4": {
        #   "attack_type": "scan",
        #   "current_node": "Internet",
        #   "score": 0.0,
        #   "isolated": False,
        #   "paths": [],
        #   "events": [],
        #   "last_move": 0
        # }
    },

    "stop_simulation": False,
    "_last_ui_push": 0
}
