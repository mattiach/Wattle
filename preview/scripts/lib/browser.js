// @ts-check
// biome-ignore-all lint/performance/noAwaitInLoops: polling waits by definition.
/**
 * Headless Edge, spoken to directly over the DevTools protocol.
 *
 * Edge is already on every machine Wattle is built on, and what the previews
 * need of it is small: open a page, wait, click, take a picture. That is not
 * worth a browser-automation dependency.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  process.env.EDGE_PATH ??
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const POLL_MS = 50;
const TIMEOUT_MS = 60_000;

/**
 * @typedef {object} Page
 * @property {(expression: string) => Promise<any>} evaluate
 * @property {(expression: string) => Promise<void>} waitFor
 * @property {(selector: string) => Promise<void>} click
 * @property {(selector: string, text: string) => Promise<void>} clickText
 * @property {(text: string) => Promise<void>} type
 * @property {(selectors?: string[]) => Promise<Buffer>} screenshot the window, or some elements of it
 * @property {(selector: string) => Promise<void>} hide
 * @property {() => Promise<void>} strip leaves the page behind the elements transparent
 * @property {string[]} errors what the page complained about
 * @property {() => Promise<void>} close
 */

/**
 * @template T
 * @param {() => T | Promise<T>} probe
 * @param {string} what
 */
const until = async (probe, what) => {
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    const found = await probe();
    if (found) {
      return found;
    }
    await sleep(POLL_MS);
  }
  throw new Error(`Timed out waiting for ${what}`);
};

/** One socket, many conversations: replies are matched to requests by id. */
const connect = async (/** @type {string} */ url) => {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let nextId = 0;
  /** @type {Map<number, { resolve: (value: any) => void, reject: (error: Error) => void }>} */
  const waiting = new Map();
  /** @type {Set<(message: any) => void>} */
  const listeners = new Set();

  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(String(data));
    const request = waiting.get(message.id);
    if (!request) {
      for (const listener of listeners) {
        listener(message);
      }
      return;
    }
    waiting.delete(message.id);
    if (message.error) {
      request.reject(new Error(message.error.message));
    } else {
      request.resolve(message.result);
    }
  });

  return {
    close: () => socket.close(),
    listeners,
    send: (
      /** @type {string} */ method,
      /** @type {object} */ params = {},
      /** @type {string} */ sessionId = ""
    ) => {
      nextId += 1;
      const id = nextId;
      return /** @type {Promise<any>} */ (
        new Promise((resolve, reject) => {
          waiting.set(id, { reject, resolve });
          socket.send(
            JSON.stringify({
              id,
              method,
              params,
              sessionId: sessionId || undefined,
            })
          );
        })
      );
    },
  };
};

export const launchBrowser = async () => {
  if (!existsSync(EDGE)) {
    throw new Error(`Edge is not at ${EDGE}. Set EDGE_PATH to where it is.`);
  }
  const profile = mkdtempSync(join(tmpdir(), "wattle-preview-"));
  const edge = spawn(
    EDGE,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--force-color-profile=srgb",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  // Edge picks a free port and writes it here, with the socket's path under it.
  const portFile = join(profile, "DevToolsActivePort");
  const [port, path] = await until(() => {
    const lines = existsSync(portFile)
      ? readFileSync(portFile, "utf8").split("\n")
      : [];
    return lines.length > 1 ? lines : null;
  }, "Edge to start");
  const connection = await connect(`ws://127.0.0.1:${port}${path}`);

  /**
   * @param {string} url
   * @param {{ height: number, width: number, scale?: number, script?: string }} options
   *   `script` runs before anything of the page's own.
   * @returns {Promise<Page>}
   */
  const open = async (url, { height, scale = 1, script, width }) => {
    const { targetId } = await connection.send("Target.createTarget", {
      url: "about:blank",
    });
    const { sessionId } = await connection.send("Target.attachToTarget", {
      flatten: true,
      targetId,
    });
    const send = (
      /** @type {string} */ method,
      /** @type {object} */ params = {}
    ) => connection.send(method, params, sessionId);

    /** @type {string[]} */
    const errors = [];
    const listener = (/** @type {any} */ message) => {
      if (message.sessionId !== sessionId) {
        return;
      }
      if (message.method === "Runtime.exceptionThrown") {
        const { exception, text } = message.params.exceptionDetails;
        errors.push(exception?.description ?? text);
      }
      if (
        message.method === "Runtime.consoleAPICalled" &&
        message.params.type === "error"
      ) {
        errors.push(
          message.params.args
            .map((/** @type {any} */ arg) => arg.value ?? arg.description)
            .join(" ")
        );
      }
    };
    connection.listeners.add(listener);

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      deviceScaleFactor: scale,
      height,
      mobile: false,
      width,
    });
    if (script) {
      await send("Page.addScriptToEvaluateOnNewDocument", { source: script });
    }
    await send("Page.navigate", { url });

    const evaluate = async (/** @type {string} */ expression) => {
      const { exceptionDetails, result } = await send("Runtime.evaluate", {
        awaitPromise: true,
        expression,
        returnByValue: true,
      });
      if (exceptionDetails) {
        throw new Error(
          exceptionDetails.exception?.description ?? exceptionDetails.text
        );
      }
      return result.value;
    };

    // A page that is mid-navigation has no context to ask, which is "not yet"
    // rather than a failure.
    const waitFor = async (/** @type {string} */ expression) => {
      await until(
        () => evaluate(`Boolean(${expression})`).catch(() => false),
        `${expression} on ${url}\n${errors.join("\n")}`
      );
    };

    /** A real press, where the element is: focus and carets follow it. */
    const pressOn = async (/** @type {string} */ element) => {
      await waitFor(element);
      const point = await evaluate(`(() => {
        const node = ${element};
        node.scrollIntoView({ behavior: "instant", block: "nearest" });
        const box = node.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      })()`);
      for (const type of ["mousePressed", "mouseReleased"]) {
        await send("Input.dispatchMouseEvent", {
          ...point,
          button: "left",
          clickCount: 1,
          type,
        });
      }
      // Out of the way, so nothing is captured with a hover on it.
      await send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: 0,
        y: 0,
      });
    };

    const addStyle = (/** @type {string} */ css) =>
      evaluate(`(() => {
        const style = document.createElement("style");
        style.textContent = ${JSON.stringify(css)};
        document.head.append(style);
      })()`);

    return {
      click: (selector) =>
        pressOn(`document.querySelector(${JSON.stringify(selector)})`),
      clickText: (selector, text) =>
        pressOn(
          `[...document.querySelectorAll(${JSON.stringify(selector)})].find((node) => node.textContent.trim() === ${JSON.stringify(text)})`
        ),
      close: async () => {
        connection.listeners.delete(listener);
        await connection.send("Target.closeTarget", { targetId });
      },
      errors,
      evaluate,
      hide: (selector) =>
        addStyle(`${selector} { visibility: hidden !important }`),
      screenshot: async (selectors) => {
        const clip =
          selectors &&
          (await evaluate(`(() => {
            const boxes = ${JSON.stringify(selectors)}.map((selector) =>
              document.querySelector(selector).getBoundingClientRect()
            );
            const x = Math.min(...boxes.map((box) => box.left));
            const y = Math.min(...boxes.map((box) => box.top));
            return {
              height: Math.max(...boxes.map((box) => box.bottom)) - y,
              scale: 1,
              width: Math.max(...boxes.map((box) => box.right)) - x,
              // A clip is measured from the top of the page, not of the window.
              x: x + scrollX,
              y: y + scrollY,
            };
          })()`));
        const { data } = await send("Page.captureScreenshot", {
          captureBeyondViewport: false,
          clip: clip || undefined,
          format: "png",
        });
        return Buffer.from(data, "base64");
      },
      strip: async () => {
        await send("Emulation.setDefaultBackgroundColorOverride", {
          color: { a: 0, b: 0, g: 0, r: 0 },
        });
        await addStyle(
          "html, body, #root, #root > * { background: transparent !important } .shadow-float { box-shadow: none !important }"
        );
      },
      type: async (text) => {
        await send("Input.insertText", { text });
      },
      waitFor,
    };
  };

  const close = async () => {
    const gone = new Promise((resolve) => {
      edge.once("exit", resolve);
    });
    await connection.send("Browser.close").catch(() => null);
    connection.close();
    await gone;
    // Windows can hold a file of the profile for a moment after Edge is gone.
    rmSync(profile, { force: true, maxRetries: 20, recursive: true });
  };

  return { close, open };
};
