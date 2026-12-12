from .base import *  # noqa: F403
from .base import env

DEBUG = env.bool("DJANGO_DEBUG", default=True)

# Dev only: accept the Vite app from localhost or 127.0.0.1 on any port,
# so a different port or host never causes a silent CORS failure.
CORS_ALLOWED_ORIGIN_REGEXES = [r"^http://(localhost|127\.0\.0\.1):\d+$"]
