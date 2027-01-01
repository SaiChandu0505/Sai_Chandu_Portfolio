FROM python:3.12-slim AS builder
COPY ai-service/requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt
FROM python:3.12-slim
COPY --from=builder /install /usr/local
WORKDIR /site/ai-service
COPY ai-service .
COPY shared /site/shared
COPY frontend/public/resume.pdf /site/frontend/public/resume.pdf
USER 10002
ENV PYTHONDONTWRITEBYTECODE=1
CMD ["sh","-c","python knowledge.py --resume && exec uvicorn app:app --host 0.0.0.0 --port 8000"]
