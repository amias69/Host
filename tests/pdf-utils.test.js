const {
  _isValidProtocol,
  createValidAbsoluteUrl,
  isDataScheme,
  isPdfFile,
  getFilenameFromUrl,
  getPdfFilenameFromUrl,
  updateUrlHash,
  shadow,
  Util,
  PDFDateString,
} = require("./helpers/pdf-utils");

describe("_isValidProtocol", () => {
  test("accepts http protocol", () => {
    expect(_isValidProtocol(new URL("http://example.com"))).toBe(true);
  });

  test("accepts https protocol", () => {
    expect(_isValidProtocol(new URL("https://example.com"))).toBe(true);
  });

  test("accepts ftp protocol", () => {
    expect(_isValidProtocol(new URL("ftp://example.com"))).toBe(true);
  });

  test("accepts mailto protocol", () => {
    expect(_isValidProtocol(new URL("mailto:test@example.com"))).toBe(true);
  });

  test("accepts tel protocol", () => {
    expect(_isValidProtocol(new URL("tel:+1234567890"))).toBe(true);
  });

  test("rejects javascript protocol", () => {
    expect(_isValidProtocol({ protocol: "javascript:" })).toBe(false);
  });

  test("rejects data protocol", () => {
    expect(_isValidProtocol({ protocol: "data:" })).toBe(false);
  });

  test("rejects null", () => {
    expect(_isValidProtocol(null)).toBe(false);
  });

  test("rejects undefined", () => {
    expect(_isValidProtocol(undefined)).toBe(false);
  });
});

describe("createValidAbsoluteUrl", () => {
  test("returns null for empty url", () => {
    expect(createValidAbsoluteUrl("")).toBeNull();
    expect(createValidAbsoluteUrl(null)).toBeNull();
    expect(createValidAbsoluteUrl(undefined)).toBeNull();
  });

  test("parses absolute https url", () => {
    const result = createValidAbsoluteUrl("https://example.com/doc.pdf");
    expect(result).not.toBeNull();
    expect(result.href).toBe("https://example.com/doc.pdf");
  });

  test("resolves relative url with base", () => {
    const result = createValidAbsoluteUrl(
      "doc.pdf",
      "https://example.com/dir/"
    );
    expect(result).not.toBeNull();
    expect(result.href).toBe("https://example.com/dir/doc.pdf");
  });

  test("adds default protocol to www URLs with option", () => {
    const result = createValidAbsoluteUrl("www.example.com/doc.pdf", null, {
      addDefaultProtocol: true,
    });
    expect(result).not.toBeNull();
    expect(result.href).toBe("http://www.example.com/doc.pdf");
  });

  test("does not add protocol to www URL with single dot", () => {
    const result = createValidAbsoluteUrl("www.example", null, {
      addDefaultProtocol: true,
    });
    expect(result).toBeNull();
  });

  test("rejects javascript: urls", () => {
    const result = createValidAbsoluteUrl("javascript:alert(1)");
    expect(result).toBeNull();
  });

  test("rejects data: urls", () => {
    const result = createValidAbsoluteUrl("data:text/plain;base64,SGVsbG8=");
    expect(result).toBeNull();
  });
});

describe("isDataScheme", () => {
  test("detects data: scheme", () => {
    expect(isDataScheme("data:text/plain;base64,SGVsbG8=")).toBe(true);
  });

  test("detects data: with leading whitespace", () => {
    expect(isDataScheme("  data:text/plain")).toBe(true);
  });

  test("is case-insensitive", () => {
    expect(isDataScheme("DATA:text/plain")).toBe(true);
    expect(isDataScheme("Data:image/png")).toBe(true);
  });

  test("rejects non-data urls", () => {
    expect(isDataScheme("https://example.com")).toBe(false);
    expect(isDataScheme("http://example.com")).toBe(false);
  });

  test("rejects strings that start with 'dat' but not 'data:'", () => {
    expect(isDataScheme("database://localhost")).toBe(false);
  });
});

describe("isPdfFile", () => {
  test("detects .pdf extension", () => {
    expect(isPdfFile("document.pdf")).toBe(true);
  });

  test("is case-insensitive", () => {
    expect(isPdfFile("document.PDF")).toBe(true);
    expect(isPdfFile("document.Pdf")).toBe(true);
  });

  test("rejects non-pdf files", () => {
    expect(isPdfFile("document.doc")).toBe(false);
    expect(isPdfFile("document.txt")).toBe(false);
    expect(isPdfFile("pdf")).toBe(false);
  });

  test("rejects non-string input", () => {
    expect(isPdfFile(null)).toBe(false);
    expect(isPdfFile(undefined)).toBe(false);
    expect(isPdfFile(123)).toBe(false);
  });

  test("rejects pdf in middle of filename", () => {
    expect(isPdfFile("document.pdf.bak")).toBe(false);
  });
});

describe("getFilenameFromUrl", () => {
  test("extracts filename from simple URL", () => {
    expect(getFilenameFromUrl("https://example.com/doc.pdf")).toBe("doc.pdf");
  });

  test("extracts filename from URL with query string", () => {
    expect(getFilenameFromUrl("https://example.com/doc.pdf?v=1")).toBe(
      "doc.pdf"
    );
  });

  test("extracts filename from URL with hash", () => {
    expect(getFilenameFromUrl("https://example.com/doc.pdf#page=1")).toBe(
      "doc.pdf"
    );
  });

  test("handles URL with no path", () => {
    expect(getFilenameFromUrl("https://example.com/")).toBe("");
  });

  test("handles simple filename", () => {
    expect(getFilenameFromUrl("doc.pdf")).toBe("doc.pdf");
  });
});

describe("getPdfFilenameFromUrl", () => {
  test("extracts PDF filename from URL", () => {
    expect(getPdfFilenameFromUrl("https://example.com/test.pdf")).toBe(
      "test.pdf"
    );
  });

  test("returns default for non-string input", () => {
    expect(getPdfFilenameFromUrl(null)).toBe("document.pdf");
    expect(getPdfFilenameFromUrl(123)).toBe("document.pdf");
  });

  test("returns default for data: URLs", () => {
    expect(getPdfFilenameFromUrl("data:application/pdf;base64,JVBERi")).toBe(
      "document.pdf"
    );
  });

  test("uses custom default filename", () => {
    expect(getPdfFilenameFromUrl(null, "custom.pdf")).toBe("custom.pdf");
  });

  test("extracts from path with directories", () => {
    expect(
      getPdfFilenameFromUrl("https://example.com/dir/subdir/report.pdf")
    ).toBe("report.pdf");
  });

  test("extracts from query parameter value", () => {
    expect(
      getPdfFilenameFromUrl(
        "https://example.com/viewer?file=report.pdf&v=1"
      )
    ).toBe("report.pdf");
  });

  test("returns default when no .pdf in URL", () => {
    expect(getPdfFilenameFromUrl("https://example.com/page")).toBe(
      "document.pdf"
    );
  });

  test("extracts from hash fragment", () => {
    expect(
      getPdfFilenameFromUrl("https://example.com/viewer#file=report.pdf")
    ).toBe("report.pdf");
  });
});

describe("updateUrlHash", () => {
  test("updates hash on absolute URL", () => {
    const result = updateUrlHash("https://example.com/doc.pdf", "page=5");
    expect(result).toContain("#page=5");
  });

  test("replaces existing hash", () => {
    const result = updateUrlHash(
      "https://example.com/doc.pdf#page=1",
      "page=5"
    );
    expect(result).toContain("#page=5");
    expect(result).not.toContain("page=1");
  });

  test("handles relative URL with allowRel", () => {
    const result = updateUrlHash("doc.pdf", "page=3", true);
    expect(result).toBe("doc.pdf#page=3");
  });

  test("returns empty string for invalid URL without allowRel", () => {
    const result = updateUrlHash("not-a-url", "hash");
    expect(result).toBe("");
  });
});

describe("shadow", () => {
  test("defines non-writable property", () => {
    const obj = {};
    shadow(obj, "test", 42);
    expect(obj.test).toBe(42);
    expect(() => {
      "use strict";
      obj.test = 99;
    }).toThrow();
  });

  test("defines enumerable property by default", () => {
    const obj = {};
    shadow(obj, "test", "value");
    expect(Object.keys(obj)).toContain("test");
  });

  test("defines non-enumerable property when nonSerializable", () => {
    const obj = {};
    shadow(obj, "test", "value", true);
    expect(Object.keys(obj)).not.toContain("test");
  });

  test("returns the value", () => {
    const result = shadow({}, "key", "hello");
    expect(result).toBe("hello");
  });
});

describe("Util", () => {
  describe("makeHexColor", () => {
    test("converts RGB to hex", () => {
      expect(Util.makeHexColor(255, 0, 0)).toBe("#ff0000");
      expect(Util.makeHexColor(0, 255, 0)).toBe("#00ff00");
      expect(Util.makeHexColor(0, 0, 255)).toBe("#0000ff");
    });

    test("handles black and white", () => {
      expect(Util.makeHexColor(0, 0, 0)).toBe("#000000");
      expect(Util.makeHexColor(255, 255, 255)).toBe("#ffffff");
    });

    test("pads single-digit hex values", () => {
      expect(Util.makeHexColor(1, 2, 3)).toBe("#010203");
    });
  });

  describe("transform", () => {
    test("composes identity transforms", () => {
      const identity = [1, 0, 0, 1, 0, 0];
      const result = Util.transform(identity, identity);
      expect(result).toEqual([1, 0, 0, 1, 0, 0]);
    });

    test("applies translation", () => {
      const identity = [1, 0, 0, 1, 0, 0];
      const translate = [1, 0, 0, 1, 10, 20];
      const result = Util.transform(identity, translate);
      expect(result).toEqual([1, 0, 0, 1, 10, 20]);
    });

    test("applies scaling", () => {
      const scale = [2, 0, 0, 3, 0, 0];
      const identity = [1, 0, 0, 1, 0, 0];
      const result = Util.transform(scale, identity);
      expect(result).toEqual([2, 0, 0, 3, 0, 0]);
    });

    test("composes scale and translation", () => {
      const scale = [2, 0, 0, 2, 0, 0];
      const translate = [1, 0, 0, 1, 5, 10];
      const result = Util.transform(scale, translate);
      expect(result).toEqual([2, 0, 0, 2, 10, 20]);
    });
  });

  describe("applyTransform", () => {
    test("applies identity transform", () => {
      const p = [3, 4];
      Util.applyTransform(p, [1, 0, 0, 1, 0, 0]);
      expect(p).toEqual([3, 4]);
    });

    test("applies translation", () => {
      const p = [3, 4];
      Util.applyTransform(p, [1, 0, 0, 1, 10, 20]);
      expect(p).toEqual([13, 24]);
    });

    test("applies scaling", () => {
      const p = [3, 4];
      Util.applyTransform(p, [2, 0, 0, 3, 0, 0]);
      expect(p).toEqual([6, 12]);
    });

    test("applies at specified position", () => {
      const p = [0, 0, 3, 4];
      Util.applyTransform(p, [1, 0, 0, 1, 10, 20], 2);
      expect(p).toEqual([0, 0, 13, 24]);
    });
  });

  describe("applyInverseTransform", () => {
    test("inverts a translation", () => {
      const p = [13, 24];
      Util.applyInverseTransform(p, [1, 0, 0, 1, 10, 20]);
      expect(p[0]).toBeCloseTo(3);
      expect(p[1]).toBeCloseTo(4);
    });

    test("inverts a scaling", () => {
      const p = [6, 12];
      Util.applyInverseTransform(p, [2, 0, 0, 3, 0, 0]);
      expect(p[0]).toBeCloseTo(3);
      expect(p[1]).toBeCloseTo(4);
    });
  });

  describe("inverseTransform", () => {
    test("inverts identity matrix", () => {
      const result = Util.inverseTransform([1, 0, 0, 1, 0, 0]);
      expect(result).toEqual([1, -0, -0, 1, 0, 0]);
    });

    test("inverse of scale is reciprocal", () => {
      const result = Util.inverseTransform([2, 0, 0, 4, 0, 0]);
      expect(result[0]).toBeCloseTo(0.5);
      expect(result[3]).toBeCloseTo(0.25);
    });

    test("composing transform with its inverse yields identity", () => {
      const m = [2, 1, 3, 4, 5, 6];
      const inv = Util.inverseTransform(m);
      const result = Util.transform(m, inv);
      expect(result[0]).toBeCloseTo(1);
      expect(result[1]).toBeCloseTo(0);
      expect(result[2]).toBeCloseTo(0);
      expect(result[3]).toBeCloseTo(1);
      expect(result[4]).toBeCloseTo(0);
      expect(result[5]).toBeCloseTo(0);
    });
  });

  describe("normalizeRect", () => {
    test("returns same rect when already normalized", () => {
      expect(Util.normalizeRect([0, 0, 10, 10])).toEqual([0, 0, 10, 10]);
    });

    test("swaps x coordinates when inverted", () => {
      expect(Util.normalizeRect([10, 0, 0, 10])).toEqual([0, 0, 10, 10]);
    });

    test("swaps y coordinates when inverted", () => {
      expect(Util.normalizeRect([0, 10, 10, 0])).toEqual([0, 0, 10, 10]);
    });

    test("swaps both when both are inverted", () => {
      expect(Util.normalizeRect([10, 10, 0, 0])).toEqual([0, 0, 10, 10]);
    });
  });

  describe("intersect", () => {
    test("returns intersection of overlapping rects", () => {
      expect(Util.intersect([0, 0, 10, 10], [5, 5, 15, 15])).toEqual([
        5, 5, 10, 10,
      ]);
    });

    test("returns null for non-overlapping rects (x)", () => {
      expect(Util.intersect([0, 0, 5, 5], [10, 0, 15, 5])).toBeNull();
    });

    test("returns null for non-overlapping rects (y)", () => {
      expect(Util.intersect([0, 0, 5, 5], [0, 10, 5, 15])).toBeNull();
    });

    test("returns touching edge for adjacent rects", () => {
      const result = Util.intersect([0, 0, 5, 5], [5, 0, 10, 5]);
      expect(result).toEqual([5, 0, 5, 5]);
    });

    test("returns contained rect", () => {
      expect(Util.intersect([0, 0, 20, 20], [5, 5, 10, 10])).toEqual([
        5, 5, 10, 10,
      ]);
    });
  });

  describe("pointBoundingBox", () => {
    test("expands minMax to include point", () => {
      const minMax = [0, 0, 10, 10];
      Util.pointBoundingBox(15, 15, minMax);
      expect(minMax).toEqual([0, 0, 15, 15]);
    });

    test("contracts minMax when point is inside", () => {
      const minMax = [0, 0, 10, 10];
      Util.pointBoundingBox(5, 5, minMax);
      expect(minMax).toEqual([0, 0, 10, 10]);
    });

    test("expands min values for negative point", () => {
      const minMax = [0, 0, 10, 10];
      Util.pointBoundingBox(-5, -5, minMax);
      expect(minMax).toEqual([-5, -5, 10, 10]);
    });
  });
});

describe("PDFDateString", () => {
  describe("toDateObject", () => {
    test("returns Date object for Date input", () => {
      const date = new Date();
      expect(PDFDateString.toDateObject(date)).toBe(date);
    });

    test("returns null for null/undefined input", () => {
      expect(PDFDateString.toDateObject(null)).toBeNull();
      expect(PDFDateString.toDateObject(undefined)).toBeNull();
      expect(PDFDateString.toDateObject("")).toBeNull();
    });

    test("returns null for non-string input", () => {
      expect(PDFDateString.toDateObject(12345)).toBeNull();
    });

    test("parses full PDF date string", () => {
      const result = PDFDateString.toDateObject("D:20231215103045Z");
      expect(result).toBeInstanceOf(Date);
      expect(result.getUTCFullYear()).toBe(2023);
      expect(result.getUTCMonth()).toBe(11);
      expect(result.getUTCDate()).toBe(15);
      expect(result.getUTCHours()).toBe(10);
      expect(result.getUTCMinutes()).toBe(30);
      expect(result.getUTCSeconds()).toBe(45);
    });

    test("parses date with only year", () => {
      const result = PDFDateString.toDateObject("D:2023");
      expect(result).toBeInstanceOf(Date);
      expect(result.getUTCFullYear()).toBe(2023);
    });

    test("parses date with positive timezone offset", () => {
      const result = PDFDateString.toDateObject("D:20231215120000+05'00'");
      expect(result).toBeInstanceOf(Date);
      expect(result.getUTCHours()).toBe(7);
    });

    test("parses date with negative timezone offset", () => {
      const result = PDFDateString.toDateObject("D:20231215120000-05'00'");
      expect(result).toBeInstanceOf(Date);
      expect(result.getUTCHours()).toBe(17);
    });

    test("returns null for invalid format", () => {
      expect(PDFDateString.toDateObject("not-a-date")).toBeNull();
      expect(PDFDateString.toDateObject("2023-12-15")).toBeNull();
    });

    test("handles out-of-range month by defaulting to January", () => {
      const result = PDFDateString.toDateObject("D:20231315");
      expect(result.getUTCMonth()).toBe(0);
    });

    test("handles out-of-range day by defaulting to 1", () => {
      const result = PDFDateString.toDateObject("D:20231200");
      expect(result.getUTCDate()).toBe(1);
    });
  });
});
