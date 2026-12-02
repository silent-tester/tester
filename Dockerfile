FROM node:22-alpine
WORKDIR /app
COPY server.js index.html app.html app.js landing.js styles.css landing.css ./
USER node
EXPOSE 8000
CMD ["node","server.js"]
