import http from "node:http";
import { readFile } from "node:fs/promises";
import { randomUUID, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import {
  users,
  tests,
  attempts,
  put,
  remove,
  serial,
  log,
} from "./src/store.js";
import {
  check,
  str,
  quiz,
  start,
  change,
  finish,
  summary,
  view,
  csv,
} from "./src/model.js";
const sessions = new Map(),
  derive = promisify(scrypt);
const profile = ({ id, name, email, role }) => ({ id, name, email, role });
const deny = (ok) => check(ok, "Немає доступу.", 403);
const found = (x) => {
  check(x, "Запис не знайдено.", 404);
  return x;
};
async function password(p, salt = randomBytes(16).toString("hex")) {
  check(
    typeof p === "string" &&
      p.length >= 8 &&
      p.length <= 128 &&
      /\p{L}/u.test(p) &&
      /\d/.test(p),
    "Пароль має містити 8–128 символів, літеру та цифру.",
  );
  return salt + ":" + (await derive(p, salt, 64)).toString("hex");
}
async function verify(u, p) {
  check(
    u &&
      timingSafeEqual(
        Buffer.from(u.hash),
        Buffer.from(await password(p, u.hash.split(":")[0])),
      ),
    "Неправильна пошта або пароль.",
    401,
  );
}
// Видимість визначають поточні налаштування, оцінку — копія тесту на початку спроби.
function studentView(a, brief = false) {
  const current = tests.get(a.t.id);
  const base = { ...summary(a.t), start: a.start, done: a.done };
  if (
    a.done &&
    (current.release === "never" ||
      (current.release === "closed" && current.active))
  )
    return {
      ...base,
      hidden:
        current.release === "never"
          ? "Викладач приховав оцінку."
          : "Оцінка з’явиться після деактивації тесту.",
    };
  return brief
    ? { ...base, score: a.score }
    : view({ ...a, t: { ...a.t, details: current.details } });
}
async function expire(now) {
  for (const a of attempts.values())
    if (!a.done && a.end !== null && now >= a.end)
      await put(attempts, finish(a, now));
}
setInterval(() => serial(() => expire(Date.now())).catch(log), 1000).unref();
setInterval(() => {
  for (const [k, v] of sessions) if (v.until < Date.now()) sessions.delete(k);
}, 60000).unref();
async function api(action, b, token, res, now) {
  const session = sessions.get(token),
    u = session?.until > now ? users.get(session.id) : null;
  function login(user) {
    sessions.delete(token);
    const key = user ? randomBytes(32).toString("hex") : "";
    if (user) sessions.set(key, { id: user.id, until: Date.now() + 86400000 });
    res.setHeader(
      "Set-Cookie",
      "sid=" +
        key +
        "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
        (user ? 86400 : 0) +
        (process.env.SECURE_COOKIE === "1" ? "; Secure" : ""),
    );
    return user ? profile(user) : null;
  }
  if (action === "me") return u ? profile(u) : null;
  if (action === "logout") return login(null);
  if (["register", "login", "profile"].includes(action)) {
    const email = str(b.email, 254).toLowerCase();
    check(
      /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email),
      "Перевірте адресу пошти.",
    );
    const other = [...users.values()].find((x) => x.email === email);
    if (action === "login") {
      await verify(other, b.password);
      return login(other);
    }
    const name = str(b.name, 100);
    const editing = action === "profile";
    if (editing) {
      deny(u);
      await verify(u, b.current);
    } else {
      check(["student", "teacher"].includes(b.role));
    }
    check(
      !other || (editing && other.id === u.id),
      "Ця пошта вже зареєстрована.",
    );
    check(b.password === b.repeat, "Паролі не збігаються.");
    const hash = editing && !b.password ? u.hash : await password(b.password);
    const user = await put(users, {
      id: editing ? u.id : randomUUID(),
      role: editing ? u.role : b.role,
      name,
      email,
      hash,
    });
    if (editing)
      for (const [k, s] of sessions) if (s.id === u.id) sessions.delete(k);
    return login(user);
  }
  check(u, "Увійдіть до облікового запису.", 401);
  await expire(now);
  if (u.role === "student")
    deny(["list", "get", "start", "answer", "finish"].includes(action));
  const all = [...attempts.values()],
    t = tests.get(b.id);
  if (u.role === "teacher") {
    if (action === "list")
      return [...tests.values()]
        .filter((x) => x.owner === u.id)
        .map(summary)
        .reverse();
    if (action === "save" && !b.id)
      return put(tests, {
        ...quiz(b),
        id: randomUUID(),
        owner: u.id,
        created: now,
        version: 1,
      });
    deny(found(t).owner === u.id);
    const linked = all.filter((a) => a.t.id === t.id);
    if (action === "get") return t;
    if (action === "save") {
      check(
        t.version === b.version,
        "Тест уже змінено. Оновіть сторінку.",
        409,
      );
      return put(tests, { ...t, ...quiz(b), version: t.version + 1 });
    }
    if (action === "delete") {
      check(
        b.force === true || linked.every((a) => a.done),
        "Є незавершені спроби. Видалити тест разом з ними? Студенти втратять відповіді.",
        409,
      );
      for (const a of linked) await remove(attempts, a.id);
      await remove(tests, t.id);
      return true;
    }
    if (action === "report") {
      const attempt = found(linked.find((a) => a.user === b.user && a.done));
      const { name, email } = found(users.get(attempt.user));
      return { ...view(attempt, true), student: { name, email } };
    }
    if (["stats", "csv"].includes(action)) {
      const rows = linked
        .filter((a) => a.done)
        .sort((a, b) => b.done - a.done)
        .map((a) => ({
          ...summary(a.t),
          ...profile(users.get(a.user)),
          start: a.start,
          done: a.done,
          score: a.score,
        }));
      return action === "csv" ? csv(rows) : { title: t.title, rows };
    }
  } else {
    if (action === "list")
      return all
        .filter((a) => a.user === u.id)
        .sort((a, b) => (b.done || b.start) - (a.done || a.start))
        .map((a) => studentView(a, true));
    let a = attempts.get(b.id + "_" + u.id);
    if (!a) {
      check(found(t).active, "Викладач закрив доступ до тесту.", 403);
      if (action === "get") return summary(t);
      check(action === "start", "Спробу ще не розпочато.");
      a = await put(attempts, start(t, u.id, now));
    }
    if (["get", "start"].includes(action) || a.done) return studentView(a);
    if (["answer", "finish"].includes(action)) {
      const updated = change(a, b);
      return studentView(
        await put(
          attempts,
          action === "finish" ? finish(updated, now) : updated,
        ),
      );
    }
  }
  check(false, "Невідома дія.", 404);
}
const files = {
  "/": "index.html",
  "/editor": "index.html",
  "/statistics": "index.html",
  "/app.js": "app.js",
  "/style.css": "style.css",
};
const server = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  res.setHeader("Referrer-Policy", "no-referrer");
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (req.method === "GET" && Object.hasOwn(files, path)) {
      const file = files[path];
      res.setHeader(
        "Content-Type",
        { html: "text/html", js: "text/javascript", css: "text/css" }[
          file.split(".").pop()
        ] + "; charset=utf-8",
      );
      return res.end(
        await readFile(new URL("./public/" + file, import.meta.url)),
      );
    }
    check(
      req.method === "POST" && path.startsWith("/api/"),
      "Сторінку не знайдено.",
      404,
    );
    deny(
      !req.headers.origin ||
        new URL(req.headers.origin).host === req.headers.host,
    );
    check(req.headers["content-type"]?.split(";")[0] === "application/json");
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      check(size <= 6000000, "Завеликий запит.", 413);
      chunks.push(chunk);
    }
    let b;
    try {
      b = JSON.parse(Buffer.concat(chunks));
    } catch {
      check(false);
    }
    check(b && typeof b === "object" && !Array.isArray(b));
    const token = req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9]+)/)?.[1];
    const now = Date.now(),
      action = path.slice(5);
    const data = await serial(() => api(action, b, token, res, now));
    if (action === "csv") {
      res.setHeader("Content-Disposition", 'attachment; filename="testy.csv"');
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      return res.end(data);
    }
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ data, now: Date.now() }));
  } catch (e) {
    if (!e.status || e.status === 403) log(e);
    res.writeHead(e.status || 500, {
      "Content-Type": "application/json; charset=utf-8",
    });
    res.end(
      JSON.stringify({
        error: e.status
          ? e.message
          : "Помилка сервера. Перевірте журнал подій.",
      }),
    );
  }
});
server.listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || "127.0.0.1",
  () =>
    console.log(
      "Testy http://" + server.address().address + ":" + server.address().port,
    ),
);
