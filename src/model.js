import { randomInt } from "node:crypto";
export function check(ok, message = "Перевірте введені дані.", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export function str(x, n = 200) {
  check(
    typeof x === "string" && x.trim() && x.length <= n,
    "Заповніть текстові поля та перевірте довжину.",
  );
  return x.trim();
}
// Порівнюємо повну відповідь. Оригінал лишається у протоколі.
function normalize(value) {
  return value
    .normalize("NFC")
    .toLocaleLowerCase("uk-UA")
    .replace(/[’‘ʼ`]/gu, "'")
    .trim()
    .replace(/\s+/gu, " ");
}
export function quiz(b) {
  check(
    Array.isArray(b.questions) &&
      b.questions.length > 0 &&
      b.questions.length <= 100,
    "Додайте від 1 до 100 запитань.",
  );
  check(
    Number.isInteger(b.minutes) && b.minutes >= 0 && b.minutes <= 1440,
    "Час має становити від 0 до 1440 хвилин.",
  );
  const release = b.release ?? "now";
  check(["now", "closed", "never"].includes(release));
  const flags = ["active", "details", "shuffle", "back", "partial"];
  check(flags.every((k) => typeof b[k] === "boolean"));
  const questions = b.questions.map((q, i) => {
    check(
      q &&
        typeof q.multi === "boolean" &&
        Number.isInteger(q.points) &&
        q.points > 0 &&
        q.points <= 1000,
    );
    if (q.short === true) {
      check(
        Array.isArray(q.key) && q.key.length >= 1 && q.key.length <= 20,
        "Укажіть від 1 до 20 прийнятних відповідей.",
      );
      const key = q.key.map((x) => str(x, 500));
      check(
        new Set(key.map(normalize)).size === key.length,
        "У запитанні №" +
          (i + 1) +
          " є рівнозначні відповіді. Залиште одну з них.",
      );
      return {
        text: str(q.text, 2000),
        points: q.points,
        short: true,
        multi: false,
        key,
      };
    }
    check(
      Array.isArray(q.options) &&
        q.options.length >= 2 &&
        q.options.length <= 20,
    );
    const options = q.options.map((x) => str(x, 500));
    check(
      new Set(options).size === options.length,
      "Варіанти відповіді мають відрізнятися.",
    );
    check(
      valid(q.key, { ...q, options }) && q.key.length > 0,
      "Позначте правильну відповідь у запитанні №" + (i + 1),
    );
    return {
      text: str(q.text, 2000),
      options,
      key: q.key,
      multi: q.multi,
      points: q.points,
    };
  });
  return {
    title: str(b.title),
    description: b.description ? str(b.description, 3000) : "",
    minutes: b.minutes,
    release,
    questions,
    ...Object.fromEntries(flags.map((k) => [k, b[k]])),
  };
}
function valid(a, q) {
  if (q.short)
    return (
      Array.isArray(a) &&
      a.length <= 1 &&
      a.every((x) => typeof x === "string" && x.length <= 500)
    );
  return (
    Array.isArray(a) &&
    (q.multi || a.length <= 1) &&
    new Set(a).size === a.length &&
    a.every((i) => Number.isInteger(i) && i >= 0 && i < q.options.length)
  );
}
export function start(t, user, now) {
  const snapshot = structuredClone(t),
    qs = snapshot.questions;
  // Фішер — Єйтс. Порядок зберігається на всю спробу.
  if (t.shuffle)
    for (let i = qs.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [qs[i], qs[j]] = [qs[j], qs[i]];
    }
  return {
    id: t.id + "_" + user,
    user,
    t: snapshot,
    start: now,
    end: t.minutes ? now + t.minutes * 60000 : null,
    pos: 0,
    rev: 0,
    answers: qs.map(() => []),
  };
}
export function change(a, b) {
  check(
    b.rev === a.rev,
    "Спробу змінено в іншій вкладці. Оновіть сторінку.",
    409,
  );
  const qs = a.t.questions;
  check(
    Number.isInteger(b.pos) &&
      b.pos >= 0 &&
      b.pos < qs.length &&
      Array.isArray(b.answers) &&
      b.answers.length === qs.length,
  );
  check(b.answers.every((x, i) => valid(x, qs[i])));
  if (!a.t.back) {
    check(b.pos === a.pos || b.pos === a.pos + 1);
    check(
      b.answers.every(
        (x, i) =>
          i === a.pos || JSON.stringify(x) === JSON.stringify(a.answers[i]),
      ),
      "Повернення до попередніх запитань вимкнено.",
    );
  }
  return { ...a, answers: b.answers, pos: b.pos, rev: a.rev + 1 };
}
export function finish(a, now) {
  const marks = a.t.questions.map((q, i) => {
    if (q.short) {
      const answer = normalize(a.answers[i][0] ?? "");
      return q.key.some((x) => normalize(x) === answer) ? q.points : 0;
    }
    const selected = a.answers[i],
      hits = selected.filter((x) => q.key.includes(x)).length;
    const exact = hits === q.key.length && hits === selected.length;
    const fraction =
      a.t.partial && hits === selected.length ? hits / q.key.length : 0;
    return exact ? q.points : Math.round(100 * q.points * fraction) / 100;
  });
  return {
    ...a,
    done: Math.min(now, a.end ?? now),
    marks,
    score: Math.round(100 * marks.reduce((s, x) => s + x, 0)) / 100,
  };
}
export function summary(t) {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    minutes: t.minutes,
    active: t.active,
    created: t.created,
    back: t.back,
    partial: t.partial,
    count: t.questions.length,
    max: t.questions.reduce((s, q) => s + q.points, 0),
  };
}
export function view(a, teacher = false) {
  const result = {
    ...summary(a.t),
    start: a.start,
    end: a.end,
    done: a.done,
    score: a.score,
    rev: a.rev,
    pos: a.pos,
  };
  if (a.done && !teacher && !a.t.details) return result;
  return {
    ...result,
    answers: a.answers,
    marks: a.marks,
    questions: a.t.questions.map(({ key, ...q }) =>
      a.done ? { ...q, key } : q,
    ),
  };
}
export function csv(rows) {
  const quote = (x) =>
    '"' +
    String(x)
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    "\uFEFF" +
    [
      [
        "ПІБ",
        "Пошта",
        "Тест",
        "Завершення (UTC)",
        "Секунди",
        "Бал",
        "Максимум",
      ],
      ...rows.map((r) => [
        r.name,
        r.email,
        r.title,
        new Date(r.done).toISOString(),
        Math.floor((r.done - r.start) / 1000),
        r.score,
        r.max,
      ]),
    ]
      .map((row) => row.map(quote).join(";"))
      .join("\r\n")
  );
}
