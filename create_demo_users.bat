@echo off
REM Run create_demo_users using the project virtualenv (avoids "No module named 'environ'").
cd /d "%~dp0"
.venv\Scripts\python.exe manage.py create_demo_users %*
pause
