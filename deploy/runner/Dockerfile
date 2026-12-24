# Gitea runner that only publishes asaderopalacio.es. Jobs run inside this container (host
# mode), without the Docker socket or any folder of the Raspberry Pi.
FROM gitea/runner:6.2.1 AS runner

FROM node:24-bookworm-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl git openssh-client tini \
  && rm -rf /var/lib/apt/lists/* \
  && npm install -g pnpm@9 \
  && install -d -o node -g node /estado /runner
COPY --from=runner /usr/local/bin/gitea-runner /usr/local/bin/gitea-runner
COPY config.yaml /etc/gitea-runner.yaml
USER node
WORKDIR /runner
ENTRYPOINT ["tini", "--", "gitea-runner", "--config", "/etc/gitea-runner.yaml"]
CMD ["daemon"]
