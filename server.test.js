const test = require("node:test");
const assert = require("node:assert/strict");
const {createServer} = require("./server");
test("serves the site and keeps server source private", async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  try {
    const page = await fetch(base);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<html/i);
    assert.equal((await fetch(base + "/server.js")).status, 404);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
