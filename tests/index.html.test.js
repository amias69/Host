const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const html = fs.readFileSync(
  path.resolve(__dirname, "../index.html"),
  "utf-8"
);

describe("index.html", () => {
  let dom;
  let document;

  beforeAll(() => {
    dom = new JSDOM(html);
    document = dom.window.document;
  });

  test("has correct doctype", () => {
    expect(html.trim().startsWith("<!DOCTYPE html>")).toBe(true);
  });

  test("sets lang attribute to Spanish", () => {
    const htmlEl = document.querySelector("html");
    expect(htmlEl.getAttribute("lang")).toBe("es");
  });

  test("has UTF-8 charset meta tag", () => {
    const meta = document.querySelector('meta[charset="UTF-8"]');
    expect(meta).not.toBeNull();
  });

  test("has meta refresh redirecting to web/viewer.html", () => {
    const meta = document.querySelector('meta[http-equiv="refresh"]');
    expect(meta).not.toBeNull();
    const content = meta.getAttribute("content");
    expect(content).toContain("url=web/viewer.html");
    expect(content).toMatch(/^0;\s*url=web\/viewer\.html$/);
  });

  test("has correct title", () => {
    expect(document.title).toBe("Rendición");
  });

  test("has fallback paragraph for non-redirect browsers", () => {
    const p = document.querySelector("body p");
    expect(p).not.toBeNull();
    expect(p.textContent).toContain("Redirigiendo");
  });

  test("redirect delay is 0 seconds (immediate)", () => {
    const meta = document.querySelector('meta[http-equiv="refresh"]');
    const content = meta.getAttribute("content");
    expect(content.startsWith("0;")).toBe(true);
  });

  test("body contains no script tags", () => {
    const scripts = document.querySelectorAll("body script");
    expect(scripts.length).toBe(0);
  });

  test("head contains no external stylesheets", () => {
    const links = document.querySelectorAll('head link[rel="stylesheet"]');
    expect(links.length).toBe(0);
  });
});
