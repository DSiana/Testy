import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { quiz, start, change, finish, view, csv } from "../src/model.js";
const q = {
  text: "Парні числа",
  multi: true,
  options: ["2", "4", "5"],
  key: [0, 1],
  points: 3,
};
const t = {
  title: "Числа",
  minutes: 5,
  active: true,
  shuffle: false,
  details: false,
  partial: true,
  back: true,
  questions: [q],
};
test("Повна, неповна, помилкова й пропущена відповіді", () => {
  for (const [answer, score] of [
    [[0, 1], 3],
    [[1], 1.5],
    [[0, 2], 0],
    [[], 0],
  ]) {
    const a = start(t, "u", 100);
    a.answers = [answer];
    assert.equal(finish(a, 200).score, score);
    a.t.partial = false;
    assert.equal(finish(a, 200).score, score === 3 ? 3 : 0);
  }
});
test("Валідація ключа, варіантів і таймера", () => {
  for (const patch of [
    { key: [] },
    { key: [9] },
    { multi: false },
    { options: ["2", "2"] },
  ])
    assert.throws(() => quiz({ ...t, questions: [{ ...q, ...patch }] }));
  assert.throws(() => quiz({ ...t, minutes: -1 }));
});
test("Заборона повернення та зміни попередніх відповідей", () => {
  const a = start({ ...t, back: false, questions: [q, q] }, "u", 1);
  const b = change(a, { rev: 0, pos: 1, answers: [[0], []] });
  assert.throws(() => change(b, { ...b, pos: 0 }));
  assert.throws(() => change(b, { ...b, answers: [[1], []] }));
});
test("Ключі приховані до завершення, деталі залежать від налаштувань", () => {
  const a = start(t, "u", 1);
  assert.equal(view(a).questions[0].key, undefined);
  const r = finish(a, a.end + 10);
  assert.equal(r.done, a.end);
  assert.equal(view(r).questions, undefined);
  assert.deepEqual(view(r, true).questions[0].key, q.key);
  r.t.details = true;
  assert.deepEqual(view(r).questions[0].key, q.key);
});
test("CSV екранує лапки та формули", () => {
  assert.ok(
    csv([{ name: '=1+"2"', done: 100, start: 0 }]).includes('\'=1+""2""'),
  );
});
test("HTTP, ролі, паралельні спроби, перезапуск і завершення за часом", async (ctx) => {
  const dir = await mkdtemp(join(tmpdir(), "testy-"));
  let child, base;
  async function boot() {
    child = spawn(process.execPath, ["server.js"], {
      env: {
        ...process.env,
        PORT: "0",
        HOST: "127.0.0.1",
        TESTY_DATA: dir,
        SECURE_COOKIE: "0",
      },
    });
    base = String((await once(child.stdout, "data"))[0])
      .trim()
      .split(" ")[1];
  }
  async function stop() {
    if (child && child.exitCode === null && !child.signalCode) {
      child.kill();
      await once(child, "exit");
    }
  }
  ctx.after(async () => {
    await stop();
    await rm(dir, { recursive: true, force: true });
  });
  await boot();
  function client() {
    let cookie = "";
    return async (action, b = {}, status = 200) => {
      const r = await fetch(base + "/api/" + action, {
        method: "POST",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify(b),
      });
      if (r.headers.get("set-cookie"))
        cookie = r.headers.get("set-cookie").split(";")[0];
      const text = await r.text();
      assert.equal(r.status, status, text.slice(0, 120));
      return action === "csv" ? text : JSON.parse(text).data;
    };
  }
  const account = (name, role = "student") => ({
    name,
    email: name + "@example.org",
    password: "password1",
    repeat: "password1",
    role,
  });
  const teacher = client(),
    other = client();
  const first = await teacher("register", account("a", "teacher"));
  const second = await other("register", account("b", "teacher"));
  // Однакові паролі повинні мати різні солі та хеші.
  const hashes = [];
  for (const user of [first, second]) {
    const raw = await readFile(join(dir, "users", user.id + ".json"), "utf8");
    assert.ok(!raw.includes(account("a").password));
    assert.ok(!("hash" in user));
    const hash = JSON.parse(raw).hash;
    assert.match(hash, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
    hashes.push(hash.split(":"));
  }
  assert.notEqual(hashes[0][0], hashes[1][0]);
  assert.notEqual(hashes[0][1], hashes[1][1]);
  await client()("login", {email: first.email, password: "wrongpass1"}, 401);
  await other("register", account("a"), 400);
  const original = await teacher("save", t),
    id = original.id;
  await other("stats", { id }, 403);
  const count = Number(process.env.TESTY_GROUP || 5);
  const group = Array.from({ length: count }, () => client());
  const people = await Promise.all(
    group.map((c, i) => c("register", account("s" + i))),
  );
  await group[0]("save", t, 403);
  await group[0]("stats", { id }, 403);
  async function batch(name, body) {
    const times = [];
    const result = await Promise.all(
      group.map(async (c) => {
        const before = performance.now();
        const r = await c(name, body);
        times.push(performance.now() - before);
        return r;
      }),
    );
    times.sort((a, b) => a - b);
    ctx.diagnostic(
      name +
        " n=" +
        count +
        " p95=" +
        Math.round(times[Math.ceil(count * 0.95) - 1]) +
        " ms",
    );
    return result;
  }
  await batch("start", { id });
  await teacher("save", {
    ...original,
    active: false,
    questions: [{ ...q, points: 9 }],
  });
  await batch("answer", { id, rev: 0, pos: 0, answers: [[0, 1]] });
  await group[0]("answer", { id, rev: 0, pos: 0, answers: [[]] }, 409);
  await teacher("delete", { id }, 409);
  await stop();
  // Імітуємо завершення часу під час зупинки сервера.
  const file = join(dir, "attempts", id + "_" + people[0].id + ".json");
  const a = JSON.parse(await readFile(file));
  a.end = Date.now() - 1000;
  a.start = a.end - 300000;
  await writeFile(file, JSON.stringify(a));
  await boot();
  await teacher("login", account("a"));
  await Promise.all(group.map((c, i) => c("login", account("s" + i))));
  const results = await batch("finish", { id, rev: 1, pos: 0, answers: [[0]] });
  assert.equal(results[0].score, 3);
  assert.equal(results[1].score, 1.5);
  assert.equal((await group[0]("start", { id })).done, a.end);
  assert.equal((await teacher("stats", { id })).rows.length, count);
  assert.equal((await teacher("csv", { id })).split("\r\n").length, count + 1);
  const report = await teacher("report", { id, user: people[0].id });
  assert.deepEqual(report.student, {
    name: people[0].name,
    email: people[0].email,
  });
  await group[1]("report", { id, user: people[0].id }, 403);
  let edited = await teacher("get", { id });
  edited = await teacher("save", {
    ...edited,
    active: true,
    release: "closed",
  });
  assert.equal((await group[0]("get", { id })).score, undefined);
  assert.equal((await group[0]("list"))[0].score, undefined);
  edited = await teacher("save", { ...edited, active: false });
  assert.equal((await group[0]("get", { id })).score, 3);
  await teacher("save", { ...edited, release: "never", details: true });
  const hidden = await group[0]("get", { id });
  assert.ok(hidden.hidden && !hidden.questions && hidden.score === undefined);
  await teacher("delete", { id });
  assert.deepEqual(await group[0]("list"), []);
});

test("Спроба без ліміту часу завершується вручну", () => {
  const a = start(quiz({ ...t, minutes: 0 }), "u", 100);
  assert.equal(a.end, null);
  assert.equal(finish(a, 1000000).done, 1000000);
});
const written = {
  text: "Назва",
  short: true,
  multi: false,
  points: 4,
  key: ["Кам’янець", "Старе місто"],
};
test("Коротка відповідь допускає альтернативи, регістр, апостроф і пробіли", () => {
  const a = start(quiz({ ...t, questions: [written, q] }), "u", 10);
  for (const [answer, score] of [
    ["  КАМ'ЯНЕЦЬ  ", 4],
    ["камʼянець", 4],
    ["старе   МІСТО", 4],
    ["місто", 0],
    ["Кам’янець.", 0],
    ["", 0],
  ]) {
    const b = change(a, {
      rev: 0,
      pos: 0,
      answers: [answer ? [answer] : [], [0, 1]],
    });
    assert.equal(finish(b, 20).score, score + 3);
  }
});
test("Еталони приховані, у протоколі зберігається введений текст", () => {
  const a = start(quiz({ ...t, questions: [written] }), "u", 10);
  assert.ok(!JSON.stringify(view(a)).includes("Кам’янець"));
  const b = finish(
    change(a, { rev: 0, pos: 0, answers: [["КАМ’янець"]] }),
    a.end,
  );
  assert.equal(view(b).questions, undefined);
  assert.deepEqual(view(b, true).questions[0].key, written.key);
  assert.equal(view(b, true).answers[0][0], "КАМ’янець");
});
test("Перевірка еталонів і формату письмових відповідей", () => {
  for (const key of [[], [" "], ["А", " а "], [123]])
    assert.throws(() => quiz({ ...t, questions: [{ ...written, key }] }));
  const a = start(quiz({ ...t, questions: [written] }), "u", 10);
  for (const x of [[0], ["a", "b"], ["a".repeat(501)]])
    assert.throws(() => change(a, { rev: 0, pos: 0, answers: [x] }));
});
