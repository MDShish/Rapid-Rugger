FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY package.json server.js ./
COPY src ./src
COPY public ./public
RUN addgroup -S rapidrugger && adduser -S rapidrugger -G rapidrugger \
    && mkdir -p /app/data \
    && chown -R rapidrugger:rapidrugger /app
USER rapidrugger
EXPOSE 8080
CMD ["node", "server.js"]

