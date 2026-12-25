import { resolveAsset } from "@/lib/practice/assets";
import type { PracticeFiles, PracticeTask } from "@/lib/practice/types";

export type PreviewConfig = {
  id: string;
  mode: "live" | "check";
  answers?: PracticeTask["answers"];
  tests?: string[];
  /** Тексеруге берілетін бастапқы мәліметтер */
  context?: { src: string; html: string; files: PracticeFiles; outs?: string[]; rows?: unknown };
};

/**
 * Iframe ішінде оқушы кодынан бұрын іске қосылатын скрипт.
 * Беттің өзінен оқшау (opaque origin) орындалады, байланыс тек postMessage арқылы.
 */
const HARNESS = String.raw`(function (cfg) {
  var send = function (message) { message.juz = cfg.id; parent.postMessage(message, "*"); };
  var show = function (value) {
    if (typeof value === "string") return value;
    try { return value instanceof Error ? String(value) : (JSON.stringify(value) || String(value)); } catch (e) { return String(value); }
  };
  var alerts = [], logs = [], prompts = [], confirms = [];
  var answers = Object.assign({ prompt: "Айбек", confirm: true }, cfg.answers || {});
  ["log", "info", "warn", "error"].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var text = Array.prototype.map.call(arguments, show).join(" ");
      logs.push(text); send({ type: "console", level: level, text: text });
      original.apply(console, arguments);
    };
  });
  window.addEventListener("error", function (event) {
    if (event.message) send({ type: "console", level: "error", text: event.message });
  });
  if (cfg.mode === "check") {
    window.alert = function (text) { alerts.push(String(text)); };
    window.prompt = function (title, value) { prompts.push([String(title), value]); return answers.prompt; };
    window.confirm = function (question) { confirms.push(String(question)); return answers.confirm; };
  } else {
    ["alert", "prompt", "confirm"].forEach(function (name) {
      var original = window[name];
      window[name] = function () {
        send({ type: "console", level: "info", text: name + "(): " + show(arguments[0]) });
        return original.apply(window, arguments);
      };
    });
  }
  window.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[href]");
    if (!link || event.defaultPrevented) return;
    var href = link.getAttribute("href");
    event.preventDefault();
    if (href.charAt(0) === "#") {
      var name = decodeURIComponent(href.slice(1));
      var target = document.getElementById(name) || document.getElementsByName(name)[0];
      if (target) target.scrollIntoView({ behavior: "smooth" });
    } else if (cfg.mode === "live") send({ type: "link", href: href });
  });
  window.addEventListener("submit", function (event) {
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (cfg.mode !== "live") return;
    var data = {};
    new FormData(event.target, event.submitter).forEach(function (value, key) { data[key] = String(value); });
    send({ type: "submit", method: (event.target.getAttribute("method") || "get").toUpperCase(), action: event.target.getAttribute("action") || "", data: data });
  });
  if (cfg.mode !== "check") return;

  var context = cfg.context;
  var doc = new DOMParser().parseFromString(context.html, "text/html");
  var norm = function (value) { return String(value).replace(/\s+/g, " ").trim(); };
  var pick = function (target) { return typeof target === "string" ? document.querySelector(target) : target; };
  var api = {
    doc: doc, src: context.src, files: context.files, outs: context.outs || [], out: (context.outs || [])[0] || "",
    alerts: alerts, logs: logs, prompts: prompts, confirms: confirms, answers: answers, norm: norm,
    $: function (s) { return document.querySelector(s); },
    $$: function (s) { return Array.from(document.querySelectorAll(s)); },
    $$raw: function (s) { return Array.from(doc.querySelectorAll(s)); },
    css: function (target, property) { return getComputedStyle(pick(target)).getPropertyValue(property); },
    same: function (selector, property, value) {
      var elements = document.querySelectorAll(selector);
      return elements.length > 0 && Array.from(elements).every(function (element) {
        var probe = document.createElement(element.tagName);
        probe.style.setProperty(property, value);
        element.parentNode.insertBefore(probe, element.nextSibling);
        var expected = getComputedStyle(probe).getPropertyValue(property);
        probe.remove();
        return getComputedStyle(element).getPropertyValue(property) === expected;
      });
    },
    fire: function (target, type, options) {
      var Kind = /^key/.test(type) ? KeyboardEvent : /^(mouse|click|dbl)/.test(type) ? MouseEvent : Event;
      return pick(target).dispatchEvent(new Kind(type, Object.assign({ bubbles: !/^(focus|blur|load)$/.test(type), cancelable: true }, options)));
    }
  };
  var names = Object.keys(api), values = names.map(function (name) { return api[name]; });
  var started = false, tested = false;
  var runTests = function () {
    if (tested) return;
    tested = true;
    send({ type: "checks", results: cfg.tests.map(function (source) {
      try { return !!Function.apply(null, names.concat("return (" + source + ");")).apply(window, values); } catch (e) { return false; }
    }) });
  };
  var start = function () {
    if (started) return;
    started = true;
    // Браузер жаңа iframe-нің орналасуын бірінші кадрға дейін есептемеуі мүмкін,
    // сондықтан кадр салынғанша күтеміз. Бет фонда тұрса кадр болмайды — таймер бар
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(runTests, 40); }); });
    setTimeout(runTests, 1200);
  };
  window.addEventListener("load", start);
  // Сыртқы сурет ұзақ жүктелсе, тексеру оны күтіп қалмайды
  setTimeout(start, 1500);
})`;

/** `</script>` мен `<!--` тізбектері скрипттің ішінде тегті жауып жібермеуі керек */
const embed = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Алдын ала көру iframe-іне берілетін толық құжат */
export function buildPreview(html: string, files: PracticeFiles, config: PreviewConfig): string {
  const fileOf = (path: string) => files[path] ?? files[path.replace(/^\.?\//, "")];
  const unquote = (value: string) => value.replace(/^["']|["']$/g, "").trim();

  const page = (content: string) => `data:text/html;charset=utf-8,${encodeURIComponent(content)}`;
  const inlineCss = (css: string): string =>
    css
      .replace(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?\s*\)?\s*;/gi, (whole, path: string) => fileOf(path) ?? whole)
      .replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (whole, _quote, path: string) => {
        const asset = resolveAsset(path);
        return asset ? `url("${asset}")` : whole;
      });

  const body = html
    .replace(/<link\b[^>]*\bhref\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)[^>]*>/gi, (whole, path: string) => {
      const css = /stylesheet/i.test(whole) ? fileOf(unquote(path)) : undefined;
      return css === undefined ? whole : `<style>${css}</style>`;
    })
    .replace(/<script\b([^>]*)\bsrc\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)([^>]*)>\s*<\/script>/gi, (whole, before: string, path: string, after: string) => {
      const js = fileOf(unquote(path));
      return js === undefined ? whole : `<script${before}${after}>${js.replace(/<\/script/gi, "<\\/script")}</script>`;
    })
    .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_whole, open: string, css: string, close: string) => open + inlineCss(css) + close)
    .replace(/<(?!style\b|script\b)[a-z][^<>]*>/gi, (tag) =>
      tag
        .replace(/\b(src|background|poster|data)(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/gi, (whole, name: string, equals: string, value: string) => {
          const path = unquote(value);
          const file = /\.html?$/i.test(path) ? fileOf(path) : undefined;
          const resolved = file === undefined ? resolveAsset(path) : page(file);
          return resolved ? `${name}${equals}"${resolved}"` : whole;
        })
        .replace(/\bstyle(\s*=\s*)"([^"]*)"/gi, (_whole, equals: string, css: string) => `style${equals}"${inlineCss(css).replace(/"/g, "'")}"`)
    );

  const doctype = body.match(/^\s*<!doctype[^>]*>/i)?.[0] ?? "";
  return `${doctype}<script>${HARNESS}(${embed(config)});document.currentScript.remove();</script>${body.slice(doctype.length)}`;
}
