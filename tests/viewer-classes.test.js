const {
  ProgressBar,
  EventBus,
  ScrollMode,
  SpreadMode,
  apiPageLayoutToViewerModes,
  apiPageModeToSidebarView,
} = require("./helpers/viewer-classes");

function createMockBar() {
  const classes = new Set();
  const styles = new Map();
  return {
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
    style: {
      setProperty: (k, v) => styles.set(k, v),
      getPropertyValue: (k) => styles.get(k),
    },
    _classes: classes,
    _styles: styles,
  };
}

describe("ProgressBar", () => {
  test("initializes with percent 0", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    expect(pb.percent).toBe(0);
  });

  test("clamps percent between 0 and 100", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);

    pb.percent = 50;
    expect(pb.percent).toBe(50);

    pb.percent = -10;
    expect(pb.percent).toBe(0);

    pb.percent = 150;
    expect(pb.percent).toBe(100);
  });

  test("sets CSS custom property for percent", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.percent = 75;
    expect(bar._styles.get("--progressBar-percent")).toBe("75%");
  });

  test("adds indeterminate class for NaN", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.percent = NaN;
    expect(bar._classes.has("indeterminate")).toBe(true);
  });

  test("removes indeterminate class for valid percent", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.percent = NaN;
    expect(bar._classes.has("indeterminate")).toBe(true);
    pb.percent = 50;
    expect(bar._classes.has("indeterminate")).toBe(false);
  });

  test("hide adds hidden class", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.hide();
    expect(bar._classes.has("hidden")).toBe(true);
  });

  test("hide is idempotent", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.hide();
    pb.hide();
    expect(bar._classes.has("hidden")).toBe(true);
  });

  test("show removes hidden class", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.hide();
    expect(bar._classes.has("hidden")).toBe(true);
    pb.show();
    expect(bar._classes.has("hidden")).toBe(false);
  });

  test("show is idempotent when already visible", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    pb.show();
    expect(bar._classes.has("hidden")).toBe(false);
  });

  test("setWidth does nothing without a viewer", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    expect(() => pb.setWidth(null)).not.toThrow();
  });

  test("setWidth sets scrollbar offset", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    const viewer = {
      offsetWidth: 980,
      parentNode: { offsetWidth: 1000 },
    };
    pb.setWidth(viewer);
    expect(bar._styles.get("--progressBar-end-offset")).toBe("20px");
  });

  test("setWidth ignores zero scrollbar width", () => {
    const bar = createMockBar();
    const pb = new ProgressBar(bar);
    const viewer = {
      offsetWidth: 1000,
      parentNode: { offsetWidth: 1000 },
    };
    pb.setWidth(viewer);
    expect(bar._styles.has("--progressBar-end-offset")).toBe(false);
  });
});

describe("EventBus", () => {
  test("dispatches events to listeners", () => {
    const bus = new EventBus();
    const handler = jest.fn();
    bus.on("test", handler);
    bus.dispatch("test", { value: 42 });
    expect(handler).toHaveBeenCalledWith({ value: 42 });
  });

  test("supports multiple listeners on same event", () => {
    const bus = new EventBus();
    const h1 = jest.fn();
    const h2 = jest.fn();
    bus.on("test", h1);
    bus.on("test", h2);
    bus.dispatch("test", {});
    expect(h1).toHaveBeenCalled();
    expect(h2).toHaveBeenCalled();
  });

  test("removes listener with off", () => {
    const bus = new EventBus();
    const handler = jest.fn();
    bus.on("test", handler);
    bus.off("test", handler);
    bus.dispatch("test", {});
    expect(handler).not.toHaveBeenCalled();
  });

  test("supports once option", () => {
    const bus = new EventBus();
    const handler = jest.fn();
    bus.on("test", handler, { once: true });
    bus.dispatch("test", { first: true });
    bus.dispatch("test", { second: true });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({ first: true });
  });

  test("does nothing when dispatching unknown event", () => {
    const bus = new EventBus();
    expect(() => bus.dispatch("unknown", {})).not.toThrow();
  });

  test("off does nothing for unknown event", () => {
    const bus = new EventBus();
    expect(() => bus.off("unknown", () => {})).not.toThrow();
  });

  test("off does nothing for unregistered listener", () => {
    const bus = new EventBus();
    const h1 = jest.fn();
    const h2 = jest.fn();
    bus.on("test", h1);
    bus.off("test", h2);
    bus.dispatch("test", {});
    expect(h1).toHaveBeenCalled();
  });

  test("supports AbortSignal to auto-remove listener", () => {
    const bus = new EventBus();
    const handler = jest.fn();
    const ac = new AbortController();
    bus.on("test", handler, { signal: ac.signal });
    bus.dispatch("test", { before: true });
    expect(handler).toHaveBeenCalledTimes(1);
    ac.abort();
    bus.dispatch("test", { after: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  test("rejects already-aborted signal", () => {
    const bus = new EventBus();
    const handler = jest.fn();
    const ac = new AbortController();
    ac.abort();
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();
    bus.on("test", handler, { signal: ac.signal });
    bus.dispatch("test", {});
    expect(handler).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  test("handles different events independently", () => {
    const bus = new EventBus();
    const h1 = jest.fn();
    const h2 = jest.fn();
    bus.on("event1", h1);
    bus.on("event2", h2);
    bus.dispatch("event1", { id: 1 });
    expect(h1).toHaveBeenCalledTimes(1);
    expect(h2).not.toHaveBeenCalled();
  });

  test("internal listeners fire before external ones", () => {
    const bus = new EventBus();
    const order = [];
    const external = () => order.push("external");
    const internal = () => order.push("internal");
    bus.on("test", external);
    bus._on("test", internal, { external: false });
    bus.dispatch("test", {});
    expect(order).toEqual(["internal", "external"]);
  });
});

describe("apiPageLayoutToViewerModes", () => {
  test("SinglePage returns PAGE scroll mode", () => {
    const result = apiPageLayoutToViewerModes("SinglePage");
    expect(result.scrollMode).toBe(ScrollMode.PAGE);
    expect(result.spreadMode).toBe(SpreadMode.NONE);
  });

  test("OneColumn returns VERTICAL scroll mode", () => {
    const result = apiPageLayoutToViewerModes("OneColumn");
    expect(result.scrollMode).toBe(ScrollMode.VERTICAL);
    expect(result.spreadMode).toBe(SpreadMode.NONE);
  });

  test("TwoColumnLeft returns ODD spread mode", () => {
    const result = apiPageLayoutToViewerModes("TwoColumnLeft");
    expect(result.scrollMode).toBe(ScrollMode.VERTICAL);
    expect(result.spreadMode).toBe(SpreadMode.ODD);
  });

  test("TwoColumnRight returns EVEN spread mode", () => {
    const result = apiPageLayoutToViewerModes("TwoColumnRight");
    expect(result.scrollMode).toBe(ScrollMode.VERTICAL);
    expect(result.spreadMode).toBe(SpreadMode.EVEN);
  });

  test("TwoPageLeft returns PAGE scroll with ODD spread", () => {
    const result = apiPageLayoutToViewerModes("TwoPageLeft");
    expect(result.scrollMode).toBe(ScrollMode.PAGE);
    expect(result.spreadMode).toBe(SpreadMode.ODD);
  });

  test("TwoPageRight returns PAGE scroll with EVEN spread", () => {
    const result = apiPageLayoutToViewerModes("TwoPageRight");
    expect(result.scrollMode).toBe(ScrollMode.PAGE);
    expect(result.spreadMode).toBe(SpreadMode.EVEN);
  });

  test("unknown layout defaults to VERTICAL / NONE", () => {
    const result = apiPageLayoutToViewerModes("UnknownLayout");
    expect(result.scrollMode).toBe(ScrollMode.VERTICAL);
    expect(result.spreadMode).toBe(SpreadMode.NONE);
  });
});

describe("apiPageModeToSidebarView", () => {
  test("UseNone returns 0", () => {
    expect(apiPageModeToSidebarView("UseNone")).toBe(0);
  });

  test("UseThumbs returns 1", () => {
    expect(apiPageModeToSidebarView("UseThumbs")).toBe(1);
  });

  test("UseOutlines returns 2", () => {
    expect(apiPageModeToSidebarView("UseOutlines")).toBe(2);
  });

  test("UseAttachments returns 3", () => {
    expect(apiPageModeToSidebarView("UseAttachments")).toBe(3);
  });

  test("UseOC returns 4", () => {
    expect(apiPageModeToSidebarView("UseOC")).toBe(4);
  });

  test("unknown mode returns -1", () => {
    expect(apiPageModeToSidebarView("Unknown")).toBe(-1);
    expect(apiPageModeToSidebarView(null)).toBe(-1);
  });
});
