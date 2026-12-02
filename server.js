const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const assets = new Map([
  ["index.html", "text/html"], ["app.html", "text/html"],
  ["app.js", "text/javascript"], ["landing.js", "text/javascript"],
  ["styles.css", "text/css"], ["landing.css", "text/css"],
]);
function createServer() {
  return http.createServer(async (req, res) => {
    const route = (req.url || "").split("?")[0];
    const name = route === "/" ? "index.html" : route.slice(1);
    if (!["GET", "HEAD"].includes(req.method) || !assets.has(name)) {
      res.writeHead(404).end();
      return;
    }
    try {
      const body = await fs.readFile(path.join(__dirname, name));
      res.writeHead(200, {"Content-Type": assets.get(name)});
      res.end(req.method === "HEAD" ? undefined : body);
    } catch {
      res.writeHead(500).end();
    }
  });
}
module.exports = {createServer};
if (require.main === module) createServer().listen(8000, "0.0.0.0");
