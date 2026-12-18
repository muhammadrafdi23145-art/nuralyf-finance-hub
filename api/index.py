import sys
import os

# Tambahkan root folder ke path agar import `app.*` tetap berjalan
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app