import sqlite3
import os
import time

# Resolve users.db path
DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "node_server", "users.db")

def save_log_to_db(level, message, source):
    """
    Persistently stores a security log in the shared SQLite database.
    This allows frontend 'Logs' view to show historical ML analysis.
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # In SQLite, timestamp defaults to CURRENT_TIMESTAMP if correctly defined
        cursor.execute(
            "INSERT INTO logs (level, message, source, timestamp) VALUES (?, ?, ?, ?)",
            (level, message, source, time.strftime("%Y-%m-%d %H:%M:%S"))
        )
        
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[!] DB_LOG_WRITE_ERROR: {e}")

def get_latest_topology(user_id=None):
    """
    Retrieves the most recent topology saved by the user.
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        if user_id:
            cursor.execute("SELECT data FROM topologies WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", (user_id,))
        else:
            cursor.execute("SELECT data FROM topologies ORDER BY created_at DESC LIMIT 1")
            
        row = cursor.fetchone()
        conn.close()
        return row[0] if row else None
    except Exception as e:
        print(f"[!] DB_TOPO_READ_ERROR: {e}")
        return None
