import json
import os
from datetime import datetime

DATA_FILE = "schedules.json"

def load_data():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []

def save_data(data):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)

def add_schedule(date, title, description, category="Normal"):
    data = load_data()
    new_entry = {
        "id": datetime.now().strftime("%Y%m%d%H%M%S%f"),
        "date": date,  # Assuming format YYYY-MM-DD
        "title": title,
        "description": description,
        "category": category,
        "created_at": datetime.now().isoformat()
    }
    data.append(new_entry)
    save_data(data)
    return new_entry

def delete_schedule(schedule_id):
    data = load_data()
    data = [item for item in data if item["id"] != schedule_id]
    save_data(data)

def get_schedules_by_date(date_str):
    data = load_data()
    return [item for item in data if item["date"] == date_str]

def get_all_schedules():
    return load_data()
