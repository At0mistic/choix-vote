import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const pages = ["index.html", "assemblees.html", "bulletin-unique.html", "sandbox.html"];

test("toutes les pages publiées chargent le thème partagé", async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`./${page}`, import.meta.url), "utf8");
    assert.match(html, /<script src="theme\.js"><\/script>/, page);
    assert.match(html, /<link rel="stylesheet" href="theme\.css">/, page);
    assert.match(html, /data-theme-toggle/, page);
  }
});

test("l’onglet de simulation ne présente plus le nom Sandbox", async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`./${page}`, import.meta.url), "utf8");
    assert.doesNotMatch(html, />Sandbox</, page);
    assert.doesNotMatch(html, /Sandbox ·/, page);
  }
});
