# Lightweight Java 22 + Node 22 Tracer Backend for DSA Atlas
# Deploy on Render, Railway, Fly.io, or Koyeb while Frontend stays on Vercel.
FROM node:22-bookworm-slim AS nodebin

FROM eclipse-temurin:22-jdk-jammy
COPY --from=nodebin /usr/local/bin/node /usr/local/bin/node

WORKDIR /app

# Copy only the Java Tracer backend (frontend is deployed separately on Vercel)
COPY server ./server

# Pre-compile JavaTracer.java cleanly into server/java-tracer/bin
RUN mkdir -p /app/server/java-tracer/bin \
    && javac -d /app/server/java-tracer/bin /app/server/java-tracer/JavaTracer.java \
    && groupadd --system appgroup \
    && useradd --system --gid appgroup --home /app appuser \
    && chown -R appuser:appgroup /app/server

USER appuser

ENV NODE_ENV=production
ENV PORT=4173
EXPOSE 4173

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4173) + '/api/java-health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/index.mjs"]
