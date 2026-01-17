import time
import uuid
import logging
import sys
from fastapi import Request, FastAPI
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

# Configure logging
logging.basicConfig(
    stream=sys.stdout,
    format='{"time": "%(asctime)s", "level": "%(levelname)s", "message": "%(message)s", "request_id": "%(request_id)s"}',
    level=logging.INFO
)

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = str(uuid.uuid4())
        struct_logger = logging.LoggerAdapter(logging.getLogger("uvicorn"), {"request_id": request_id})
        
        start_time = time.time()
        struct_logger.info(f"Incoming request: {request.method} {request.url.path}")
        
        try:
            response = await call_next(request)
            process_time = time.time() - start_time
            struct_logger.info(f"Request completed: {response.status_code} in {process_time:.4f}s")
            response.headers["X-Request-ID"] = request_id
            return response
        except Exception as e:
            process_time = time.time() - start_time
            struct_logger.error(f"Request failed: {str(e)} after {process_time:.4f}s")
            return JSONResponse(
                status_code=500,
                content={"detail": "Internal Server Error", "request_id": request_id}
            )

def setup_exception_handlers(app: FastAPI):
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logging.error(f"Unhandled exception: {str(exc)}", extra={"request_id": "GLOBAL"})
        return JSONResponse(
            status_code=500,
            content={"detail": "An unexpected error occurred. Please contact support."}
        )
