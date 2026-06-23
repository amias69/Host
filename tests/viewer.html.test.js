const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const html = fs.readFileSync(
  path.resolve(__dirname, "../web/viewer.html"),
  "utf-8"
);

describe("viewer.html", () => {
  let dom;
  let document;

  beforeAll(() => {
    dom = new JSDOM(html);
    document = dom.window.document;
  });

  describe("head section", () => {
    test("has UTF-8 charset", () => {
      const meta = document.querySelector('meta[charset="utf-8"]');
      expect(meta).not.toBeNull();
    });

    test("has viewport meta tag with correct settings", () => {
      const meta = document.querySelector('meta[name="viewport"]');
      expect(meta).not.toBeNull();
      const content = meta.getAttribute("content");
      expect(content).toContain("width=device-width");
      expect(content).toContain("initial-scale=1");
      expect(content).toContain("maximum-scale=1");
    });

    test("has Google notranslate meta tag", () => {
      const meta = document.querySelector('meta[name="google"]');
      expect(meta).not.toBeNull();
      expect(meta.getAttribute("content")).toBe("notranslate");
    });

    test("has correct page title", () => {
      expect(document.title).toBe("PDF.js viewer");
    });

    test("loads pdf.mjs as a module script", () => {
      const script = document.querySelector('script[src*="pdf.mjs"]');
      expect(script).not.toBeNull();
      expect(script.getAttribute("type")).toBe("module");
      expect(script.getAttribute("src")).toBe("../build/pdf.mjs");
    });

    test("loads viewer.mjs as a module script", () => {
      const script = document.querySelector('script[src="viewer.mjs"]');
      expect(script).not.toBeNull();
      expect(script.getAttribute("type")).toBe("module");
    });

    test("loads viewer.css stylesheet", () => {
      const link = document.querySelector('link[href="viewer.css"]');
      expect(link).not.toBeNull();
      expect(link.getAttribute("rel")).toBe("stylesheet");
    });
  });

  describe("main layout structure", () => {
    test("has outerContainer div", () => {
      expect(document.getElementById("outerContainer")).not.toBeNull();
    });

    test("has mainContainer div inside outerContainer", () => {
      const outer = document.getElementById("outerContainer");
      const main = outer.querySelector("#mainContainer");
      expect(main).not.toBeNull();
    });

    test("has sidebarContainer div", () => {
      expect(document.getElementById("sidebarContainer")).not.toBeNull();
    });

    test("has viewerContainer div", () => {
      expect(document.getElementById("viewerContainer")).not.toBeNull();
    });

    test("has printContainer div", () => {
      expect(document.getElementById("printContainer")).not.toBeNull();
    });
  });

  describe("toolbar elements", () => {
    test("has toolbar container", () => {
      expect(document.getElementById("toolbarContainer")).not.toBeNull();
    });

    test("has page number input", () => {
      const input = document.getElementById("pageNumber");
      expect(input).not.toBeNull();
      expect(input.getAttribute("type")).toBe("number");
      expect(input.getAttribute("value")).toBe("1");
      expect(input.getAttribute("min")).toBe("1");
    });

    test("has zoom controls", () => {
      expect(document.getElementById("zoomInButton")).not.toBeNull();
      expect(document.getElementById("zoomOutButton")).not.toBeNull();
    });

    test("has scale select dropdown", () => {
      const select = document.getElementById("scaleSelect");
      expect(select).not.toBeNull();
      const options = select.querySelectorAll("option");
      expect(options.length).toBeGreaterThanOrEqual(8);
    });

    test("scale select has standard zoom options", () => {
      const select = document.getElementById("scaleSelect");
      const values = Array.from(select.options).map((o) => o.value);
      expect(values).toContain("auto");
      expect(values).toContain("page-actual");
      expect(values).toContain("page-fit");
      expect(values).toContain("page-width");
      expect(values).toContain("0.5");
      expect(values).toContain("1");
      expect(values).toContain("2");
    });

    test("has previous/next page buttons", () => {
      expect(document.getElementById("previous")).not.toBeNull();
      expect(document.getElementById("next")).not.toBeNull();
    });

    test("has sidebar toggle button", () => {
      const btn = document.getElementById("sidebarToggleButton");
      expect(btn).not.toBeNull();
      expect(btn.getAttribute("aria-expanded")).toBe("false");
      expect(btn.getAttribute("aria-controls")).toBe("sidebarContainer");
    });
  });

  describe("sidebar views", () => {
    test("has thumbnail view", () => {
      expect(document.getElementById("thumbnailView")).not.toBeNull();
    });

    test("has outline view", () => {
      const el = document.getElementById("outlineView");
      expect(el).not.toBeNull();
      expect(el.classList.contains("hidden")).toBe(true);
    });

    test("has attachments view", () => {
      const el = document.getElementById("attachmentsView");
      expect(el).not.toBeNull();
      expect(el.classList.contains("hidden")).toBe(true);
    });

    test("has layers view", () => {
      const el = document.getElementById("layersView");
      expect(el).not.toBeNull();
      expect(el.classList.contains("hidden")).toBe(true);
    });

    test("sidebar view buttons have correct radiogroup role", () => {
      const group = document.getElementById("sidebarViewButtons");
      expect(group.getAttribute("role")).toBe("radiogroup");
    });

    test("thumbnail button is toggled by default", () => {
      const btn = document.getElementById("viewThumbnail");
      expect(btn.classList.contains("toggled")).toBe(true);
      expect(btn.getAttribute("aria-checked")).toBe("true");
    });
  });

  describe("editor mode buttons", () => {
    test("has highlight editor button", () => {
      const btn = document.getElementById("editorHighlightButton");
      expect(btn).not.toBeNull();
      expect(btn.getAttribute("role")).toBe("radio");
    });

    test("has free text editor button", () => {
      const btn = document.getElementById("editorFreeTextButton");
      expect(btn).not.toBeNull();
      expect(btn.getAttribute("role")).toBe("radio");
    });

    test("has ink editor button", () => {
      const btn = document.getElementById("editorInkButton");
      expect(btn).not.toBeNull();
      expect(btn.getAttribute("role")).toBe("radio");
    });

    test("has stamp editor button", () => {
      const btn = document.getElementById("editorStampButton");
      expect(btn).not.toBeNull();
      expect(btn.getAttribute("role")).toBe("radio");
    });

    test("editor buttons start disabled", () => {
      const ids = [
        "editorHighlightButton",
        "editorFreeTextButton",
        "editorInkButton",
        "editorStampButton",
      ];
      ids.forEach((id) => {
        const btn = document.getElementById(id);
        expect(btn.disabled).toBe(true);
      });
    });
  });

  describe("find bar", () => {
    test("has findbar container", () => {
      expect(document.getElementById("findbar")).not.toBeNull();
    });

    test("has find input field", () => {
      const input = document.getElementById("findInput");
      expect(input).not.toBeNull();
      expect(input.tagName.toLowerCase()).toBe("input");
    });

    test("has find previous/next buttons", () => {
      expect(document.getElementById("findPreviousButton")).not.toBeNull();
      expect(document.getElementById("findNextButton")).not.toBeNull();
    });

    test("has highlight all checkbox", () => {
      const cb = document.getElementById("findHighlightAll");
      expect(cb).not.toBeNull();
      expect(cb.getAttribute("type")).toBe("checkbox");
    });

    test("has match case checkbox", () => {
      const cb = document.getElementById("findMatchCase");
      expect(cb).not.toBeNull();
      expect(cb.getAttribute("type")).toBe("checkbox");
    });

    test("has match diacritics checkbox", () => {
      expect(document.getElementById("findMatchDiacritics")).not.toBeNull();
    });

    test("has entire word checkbox", () => {
      expect(document.getElementById("findEntireWord")).not.toBeNull();
    });

    test("has results count and message spans", () => {
      expect(document.getElementById("findResultsCount")).not.toBeNull();
      expect(document.getElementById("findMsg")).not.toBeNull();
    });
  });

  describe("dialog elements", () => {
    test("has password dialog", () => {
      const dialog = document.getElementById("passwordDialog");
      expect(dialog).not.toBeNull();
    });

    test("has document properties dialog", () => {
      const dialog = document.getElementById("documentPropertiesDialog");
      expect(dialog).not.toBeNull();
    });

    test("has print service dialog", () => {
      const dialog = document.getElementById("printServiceDialog");
      expect(dialog).not.toBeNull();
    });
  });

  describe("accessibility", () => {
    test("has viewer-alert element with alert role", () => {
      const alert = document.getElementById("viewer-alert");
      expect(alert).not.toBeNull();
      expect(alert.getAttribute("role")).toBe("alert");
    });

    test("body has tabindex for keyboard navigation", () => {
      expect(document.body.getAttribute("tabindex")).toBe("0");
    });

    test("all buttons have data-l10n-id for localization", () => {
      const buttons = document.querySelectorAll("button[data-l10n-id]");
      expect(buttons.length).toBeGreaterThan(0);
      buttons.forEach((btn) => {
        expect(btn.getAttribute("data-l10n-id")).toBeTruthy();
      });
    });

    test("has localization resource link", () => {
      const link = document.querySelector('link[type="application/l10n"]');
      expect(link).not.toBeNull();
    });
  });

  describe("editor parameter panels", () => {
    test("has highlight color picker", () => {
      expect(document.getElementById("editorHighlightColorPicker")).not.toBeNull();
    });

    test("has free text font size slider", () => {
      const slider = document.getElementById("editorFreeTextFontSize");
      expect(slider).not.toBeNull();
      expect(slider.getAttribute("type")).toBe("range");
      expect(slider.getAttribute("min")).toBe("5");
      expect(slider.getAttribute("max")).toBe("100");
    });

    test("has free text color input", () => {
      const color = document.getElementById("editorFreeTextColor");
      expect(color).not.toBeNull();
      expect(color.getAttribute("type")).toBe("color");
    });

    test("has ink thickness slider", () => {
      const slider = document.getElementById("editorInkThickness");
      expect(slider).not.toBeNull();
      expect(slider.getAttribute("min")).toBe("1");
      expect(slider.getAttribute("max")).toBe("20");
    });

    test("has ink opacity slider", () => {
      const slider = document.getElementById("editorInkOpacity");
      expect(slider).not.toBeNull();
      expect(slider.getAttribute("min")).toBe("0.05");
      expect(slider.getAttribute("max")).toBe("1");
    });
  });
});
