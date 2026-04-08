# 1. Imagen base de Python
FROM python:3.10-slim

# 2. Directorio de trabajo
WORKDIR /app

# 3. Copiar y subir dependencias
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 4. Copiar el código
COPY . .

# 5. Comando para iniciar FastAPI
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]