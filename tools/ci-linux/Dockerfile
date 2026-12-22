FROM node:22.12.0-bookworm-slim AS minimum
FROM node:26.15.1-bookworm-slim AS node
FROM mcr.microsoft.com/playwright:v1.63.0-noble AS ci

COPY --from=node /usr/local/ /usr/local/
WORKDIR /workspace
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml nx.json .nvmrc ./
COPY packages/core-runtime/package.json ./packages/core-runtime/
COPY packages/ui/package.json ./packages/ui/
COPY packages/core/package.json ./packages/core/
COPY packages/plugins/package.json ./packages/plugins/
COPY packages/plugins-runtime/package.json ./packages/plugins-runtime/
COPY apps/docs/package.json ./apps/docs/
RUN npm install -g "$(node -p "require('./package.json').packageManager")" && pnpm install --frozen-lockfile && node -e "const fs = require('node:fs'); const assert = require('node:assert/strict'); assert.equal(process.versions.node, fs.readFileSync('.nvmrc', 'utf8').trim()); for (const browser of ['chromium', 'firefox', 'webkit']) fs.accessSync(require('playwright')[browser].executablePath(), fs.constants.X_OK)"
COPY . .

ENV CI=true TZ=UTC
ENTRYPOINT ["bash", "tools/ci-linux/run.sh"]

FROM ci AS prerelease
COPY --from=minimum /usr/local/bin/node /opt/node22/bin/node
ENV QUARELLE_MIN_NODE=/opt/node22/bin/node
RUN node tools/testing/check-min-node.mjs
