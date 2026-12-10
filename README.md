# Industrial ERP - Oil Preparation Company
React + Django REST + MySQL

## Backend
```
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # DB password fill pannunga
# MySQL: CREATE DATABASE industrial_erp CHARACTER SET utf8mb4;
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
## Frontend
```
npm create vite@latest frontend -- --template react   # first time mattum (ippo src/ already irukku, merge pannunga)
cd frontend && npm install axios react-router-dom
cp .env.example .env && npm run dev
```
## Git rule
develop-la irundhu feature branch edunga, PR -> develop, review aana appuram merge. main/develop-la direct push venaam.
