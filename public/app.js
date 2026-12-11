const $ = (s) => document.querySelector(s),
  main = $("main"),
  header = $("header");
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const date = (x) =>
  new Date(x).toLocaleString("uk-UA", {
    dateStyle: "short",
    timeStyle: "short",
  });
const time = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const checked = (x) => (x ? "checked" : ""),
  selected = (x) => (x ? "selected" : "");
const id = new URLSearchParams(location.search).get("id"),
  home = '<a href="/">← До кабінету</a>';
let me,
  offset = 0,
  timer,
  notice,
  live = null,
  dirty = false;
function tell(msg) {
  $("#notice").textContent = msg;
  clearTimeout(notice);
  notice = setTimeout(() => ($("#notice").textContent = ""), 5500);
}
window.addEventListener("unhandledrejection", (e) => tell(e.reason.message));
window.onbeforeunload = (e) => {
  if (live || dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
};
async function api(action, b = {}) {
  let r;
  try {
    r = await fetch("/api/" + action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Error("Немає зв’язку із сервером. Спробуйте ще раз.");
  }
  if (action === "csv" && r.ok) return r.blob();
  const result = await r.json();
  if (!r.ok) throw Object.assign(Error(result.error), { status: r.status });
  offset = result.now - Date.now();
  return result.data;
}
const logo = '<a class="logo" href="/"><b>✓</b>Testy</a>';
function nav() {
  header.innerHTML = `<nav>${logo}${me ? `<a class="cabinet" href="/">${me.role === "teacher" ? "Кабінет викладача" : "Кабінет студента"}</a><a class="push wrap" href="/?profile=1">${esc(me.name)} · Профіль</a><button id="exit">Вийти</button>` : ""}</nav>`;
  if (me)
    $("#exit").onclick = async () => {
      if (
        (live || dirty) &&
        !confirm(
          "Вийти? Незбережені зміни буде втрачено. Таймер активної спроби продовжить відлік.",
        )
      )
        return;
      await api("logout");
      live = null;
      dirty = false;
      location.href = "/";
    };
}
//Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools
const art = `<aside class="art"><svg viewBox="-39.2575 -39.2575 471.09 471.09" aria-hidden="true">
<g id="SVGRepo_bgCarrier" stroke-width="0"/>
<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>
<g id="SVGRepo_iconCarrier">
<path fill="#FFFFFF" d="M237.576,330.72h-38.529c-6.012,0-10.925-4.848-10.925-10.925V281.33 c0-2.844,1.164-5.624,3.168-7.758l75.636-75.636V32.829c0-6.012-4.848-10.925-10.925-10.925H84.558v51.782 c0,6.012-4.848,10.925-10.925,10.925H21.851v275.265c0,6.012,4.848,10.925,10.925,10.925h223.418 c6.012,0,10.925-4.848,10.925-10.925V305.96l-21.721,21.592C243.329,329.556,240.549,330.72,237.576,330.72z"/> 
<path fill="#b4ed85" d="M73.568,84.611H44.671l-2.715,252.315c-0.065,6.012,4.784,10.99,10.731,11.055l179.782,2.004 c6.012,0.065,10.99-4.784,11.055-10.731l0.065-10.279c-1.745,1.228-3.943,1.875-6.077,1.875h-38.529 c-6.012,0-10.925-4.848-10.925-10.925v-38.529c0-2.844,1.164-5.624,3.168-7.758l53.527-53.527l1.875-164.267 c0.065-6.012-4.784-10.99-10.731-11.055L84.364,43.237V73.75C84.558,79.698,79.58,84.611,73.568,84.611z"/> 
<g> 
<path fill="#183653" d="M211.846,83.641h-90.634c-6.012,0-10.925-4.848-10.925-10.925c0-6.012,4.848-10.925,10.925-10.925 h90.634c6.012,0,10.925,4.848,10.925,10.925C222.772,78.793,217.923,83.641,211.846,83.641z"/> 
<path fill="#183653" d="M211.846,145.379H76.929c-6.012,0-10.925-4.848-10.925-10.925s4.848-10.925,10.925-10.925h134.982 c6.012,0,10.925,4.848,10.925,10.925C222.772,140.53,217.923,145.379,211.846,145.379z"/> 
<path fill="#183653" d="M211.846,207.116H76.929c-6.012,0-10.925-4.848-10.925-10.925c0-6.077,4.848-10.925,10.925-10.925 h134.982c6.012,0,10.925,4.848,10.925,10.925C222.836,202.267,217.923,207.116,211.846,207.116z"/> 
<path fill="#183653" d="M152.76,268.983h-75.83c-6.012,0-10.925-4.848-10.925-10.925c0-6.012,4.848-10.925,10.925-10.925 h75.83c6.012,0,10.925,4.848,10.925,10.925C163.685,264.134,158.772,268.983,152.76,268.983z"/> 
<path fill="#183653" d="M152.76,330.72h-75.83c-6.012,0-10.925-4.848-10.925-10.925s4.848-10.925,10.925-10.925h75.83 c6.012,0,10.925,4.848,10.925,10.925S158.772,330.72,152.76,330.72z"/> 
<path fill="#183653" d="M384.453,149.968l-15.451-15.451c-11.895-10.731-26.958-10.667-38.529,0L288.84,176.15V32.829 c0-18.036-14.675-32.711-32.711-32.711H82.683c-8.727,0-17.002,3.426-23.208,9.568L9.568,59.593C3.362,65.799,0,73.944,0,82.671 v277.075c0,18.036,14.675,32.711,32.711,32.711h223.418c18.036,0,32.711-14.675,32.711-32.711V284.11l95.612-95.612 C395.572,176.991,394.99,160.183,384.453,149.968z M62.642,37.354V62.76H37.236L62.642,37.354z M267.055,359.811 c0,6.012-4.848,10.925-10.925,10.925H32.711c-6.012,0-10.925-4.848-10.925-10.925v-275.2h51.782 c6.012,0,10.925-4.848,10.925-10.925V21.904h171.636c6.012,0,10.925,4.848,10.925,10.925v165.107l-75.572,75.636 c-2.004,2.004-3.168,4.784-3.168,7.758v38.529c0,6.012,4.848,10.925,10.925,10.925h38.529c2.844,0,5.624-1.164,7.758-3.168 l21.657-21.657L267.055,359.811L267.055,359.811z M233.115,308.934h-23.079v-23.079l106.408-106.473l23.079,23.079L233.115,308.934 z M369.002,173.047l-13.964,13.964l-23.079-23.079l13.964-13.964c2.78-2.263,5.301-2.004,7.758,0l15.386,15.386 C371.006,166.776,371.394,171.108,369.002,173.047z"/> </g> 
<g> <polygon fill="#ffdf79" points="62.642,37.354 37.236,62.76 62.642,62.76 "/> 
<polygon fill="#ffdf79" points="210.036,285.791 210.036,308.934 233.115,308.934 339.588,202.526 316.444,179.383 "/> </g> 
<path fill="#FFFFFF" d="M353.616,149.968c-2.392-2.004-4.978-2.263-7.758,0l-13.964,13.964l23.079,23.079l13.964-13.964 c2.392-1.939,2.004-6.271,0-7.758L353.616,149.968z"/> 
</g></svg><strong>Перевірка знань разом із Testy</strong></aside>`;
function auth(mode = "login") {
  const edit = mode === "profile",
    reg = mode === "register",
    extra = edit || reg;
  main.innerHTML = `<section class="auth"><form><div class="eyebrow">${edit ? "Обліковий запис" : "Платформа тестування"}</div><h1>${edit ? "Мій профіль" : reg ? "Реєстрація" : "Вхід до Testy"}</h1>
 ${extra ? `<label>Прізвище та ім’я<input name="name" required maxlength="100" autocomplete="name" value="${esc(me?.name)}"></label>` : ""}
 <label>Електронна пошта<input name="email" type="email" required autocomplete="email" placeholder="name@example.com" value="${esc(me?.email)}"></label>
 ${reg ? '<label>Роль<select name="role"><option value="student">Студент</option><option value="teacher">Викладач</option></select></label>' : ""}
 ${edit ? '<label>Поточний пароль<input type="password" name="current" required autocomplete="current-password"></label>' : ""}
 <label>${edit ? "Новий пароль (за потреби)" : "Пароль"}<input name="password" type="password" minlength="8" maxlength="128" autocomplete="${extra ? "new" : "current"}-password" ${edit ? "" : "required"}></label>
 ${extra ? `<small>Від 8 символів, принаймні одна літера й цифра.</small><label>Повторіть пароль<input name="repeat" type="password" autocomplete="new-password" ${edit ? "" : "required"}></label>` : ""}
 <button class="primary">${edit ? "Зберегти" : reg ? "Зареєструватися" : "Увійти"}</button>
 ${edit ? home : `${reg ? "Уже є акаунт?" : "Ще немає акаунта?"} <button class="plain" type="button">${reg ? "Увійти" : "Зареєструватися"}</button>`}</form>${art}</section>`;
  if (!edit) $(".plain").onclick = () => auth(reg ? "login" : "register");
  const form = $(".auth form");
  form.noValidate = true;
  const formError = document.createElement("p");
  formError.id = "auth-error";
  formError.className = "tag bad";
  formError.setAttribute("role", "alert");
  formError.hidden = true;
  form.querySelector("h1").after(formError);

  function showError(text, field) {
    formError.textContent = text;
    formError.hidden = false;
    if (field) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", formError.id);
      field.focus();
    }
  }
  function resetError() {
    formError.hidden = true;
    formError.textContent = "";
    const field = form.querySelector('[aria-describedby="auth-error"]');
    if (field) {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
  }
  form.addEventListener("input", resetError);
  form.onsubmit = async (event) => {
    event.preventDefault();
    resetError();
    const field = form.querySelector("input:invalid");
    if (field) {
      let message = field.validationMessage;
      if (field.validity.valueMissing) message = "Заповніть це поле.";
      else if (field.type === "email" && field.validity.typeMismatch)
        message = "Введіть електронну адресу у форматі name@example.com.";
      else if (field.validity.tooShort)
        message = "Пароль має містити щонайменше 8 символів.";
      showError(message, field);
      return;
    }
    try {
      me = await api(mode, Object.fromEntries(new FormData(form)));
      if (edit) {
        sessionStorage.updated = "1";
        location.href = "/";
        return;
      }
      await route();
    } catch (error) {
      showError(error.message);
    }
  };
}
const url = (i) => location.origin + "/?id=" + i;
async function dashboard() {
  const rows = await api("list"),
    teacher = me.role === "teacher";
  main.innerHTML = teacher
    ? `<div class="bar"><h1>Мої тести</h1><a class="btn primary" href="/editor">＋ Створити тест</a></div>
 ${rows.map((t) => `<section><div class="bar"><span class="tag ${t.active ? "good" : ""}">${t.active ? "Активний" : "Неактивний"}</span><small>Створено ${date(t.created)}</small></div><h2 class="spaced">${esc(t.title)}</h2><p>Запитань — ${t.count} · ${t.minutes ? t.minutes + " хв" : "Без ліміту"} · До ${t.max} балів</p><div class="row"><button data-copy="${t.id}">Копіювати посилання</button><a class="btn" href="/statistics?id=${t.id}">Результати</a><a class="btn" href="/editor?id=${t.id}">Редагувати</a><button class="danger push" data-del="${t.id}">Видалити</button></div></section>`).join("") || '<section class="empty"><h2>Створіть перший тест</h2><p>Додайте запитання, позначте правильні відповіді та поділіться посиланням зі студентами.</p></section>'}`
    : `<h1>Мої тестування</h1><section><h2>Приєднатися до тесту</h2><form class="row"><input type="text" required aria-label="Посилання" placeholder="Вставте посилання від викладача"><button class="primary">Відкрити тест</button></form></section><h2>Історія тестувань</h2>${rows.map((t) => `<section class="bar"><div class="wrap"><h3>${esc(t.title)}</h3><small>${date(t.done || t.start)}</small></div><strong>${t.hidden || (t.done ? t.score + " / " + t.max : "Триває")}</strong><a class="btn" href="/?id=${t.id}">${t.done ? "Результат" : "Продовжити"}</a></section>`).join("") || "<p>Тут з’являться ваші спроби та оцінки.</p>"}`;
  if (!teacher)
    $("form").onsubmit = (e) => {
      e.preventDefault();
      const value = $("input").value.trim();
      location.href =
        "/?id=" +
        encodeURIComponent(value.match(/[?&]id=([^&#]+)/)?.[1] || value);
    };
  main.onclick = async (e) => {
    const { copy, del } = e.target.dataset;
    if (copy && !rows.find((t) => t.id === copy).active)
      return tell("Спочатку активуйте тест у налаштуваннях.");
    if (copy)
      try {
        await navigator.clipboard.writeText(url(copy));
        tell("Посилання скопійовано");
      } catch {
        prompt("Скопіюйте посилання", url(copy));
      }
    if (
      del &&
      confirm(
        "Назавжди видалити тест, усі відповіді та результати з історії студентів? За потреби спочатку експортуйте CSV.",
      )
    ) {
      try {
        await api("delete", { id: del });
      } catch (e) {
        if (e.status !== 409) throw e;
        if (!confirm(e.message)) return;
        await api("delete", { id: del, force: true });
      }
      await dashboard();
    }
  };
}

const blank = () => ({
  text: "",
  multi: false,
  points: 1,
  options: ["", ""],
  key: [],
});
async function editor() {
  const t = id
    ? await api("get", { id })
    : {
        title: "",
        description: "",
        minutes: 0,
        release: "now",
        active: true,
        details: false,
        shuffle: true,
        back: true,
        partial: false,
        questions: [blank()],
      };
  const flags = {
    active: "Тест активний",
    shuffle: "Перемішувати запитання",
    back: "Дозволити повернення",
    details: "Показувати розбір відповідей після завершення",
    partial: "Нараховувати часткові бали",
  };
  main.innerHTML = `${home}<h1 class="spaced">${id ? "Редагування тесту" : "Новий тест"}</h1><form class="grid"><div><section><label>Назва тесту<input required maxlength="200" name="title" placeholder="Наприклад, Основи JavaScript" value="${esc(t.title)}"></label><label>Опис<textarea maxlength="3000" name="description" placeholder="Тема або інструкції для студентів">${esc(t.description)}</textarea></label></section><div id="questions"></div><button type="button" id="add">＋ Додати запитання</button></div><section class="sticky"><h2>Налаштування</h2><label>Час у хвилинах (0 — без ліміту)<input type="number" required min="0" max="1440" name="minutes" value="${t.minutes}"></label><label>Коли показувати оцінку<select name="release"><option value="now">Одразу</option><option value="closed" ${selected(t.release === "closed")}>Після деактивації</option><option value="never" ${selected(t.release === "never")}>Не показувати</option></select></label>${Object.entries(
    flags,
  )
    .map(
      ([k, v]) =>
        `<label class="choice"><input type="checkbox" ${k === "active" ? 'role="switch"' : ""} name="${k}" ${checked(t[k])}>${v}</label>`,
    )
    .join(
      "",
    )}<small>Часткові бали нараховуються пропорційно кількості обраних правильних варіантів лише за відсутності помилкових.</small><p class="spaced" id="total"></p><button class="primary full">Зберегти</button></section></form>`;
  const qs = t.questions,
    box = $("#questions");
  function total() {
    $("#total").textContent =
      "Запитань — " +
      qs.length +
      " · Балів — " +
      qs.reduce((s, q) => s + q.points, 0);
  }
  function render() {
    total();
    box.innerHTML = qs
      .map(
        (
          q,
          i,
        ) => `<section data-i="${i}"><div class="bar"><h2>Запитання ${i + 1}</h2><button type="button" class="danger plain" data-action="remove" ${qs.length === 1 ? "disabled" : ""}>Видалити запитання</button></div>
 <textarea required maxlength="2000" aria-label="Текст запитання" data-field="text" placeholder="Введіть запитання">${esc(q.text)}</textarea>
 <div class="row"><label>Тип запитання<select data-field="multi"><option value="0">Одна відповідь</option><option value="1" ${selected(q.multi)}>Кілька відповідей</option><option value="short" ${selected(q.short)}>Коротка відповідь</option></select></label><label>Бали<input required type="number" min="1" max="1000" data-field="points" value="${q.points}"></label></div>${
   q.short
     ? `<p>Введіть кожну прийнятну відповідь окремо. Достатньо збігу з однією з них. Регістр, зайві пробіли й написання апострофа не впливають на бал.</p>
 ${q.key.map((v, j) => `<div class="row"><input type="text" required maxlength="500" data-written="${j}" aria-label="Прийнятна відповідь ${j + 1}" placeholder="Прийнятна відповідь ${j + 1}" value="${esc(v)}"><button type="button" data-remove-written="${j}" aria-label="Прибрати відповідь ${j + 1}" ${q.key.length === 1 ? "disabled" : ""}>×</button></div>`).join("")}
 <button type="button" class="plain" data-action="written" ${q.key.length >= 20 ? "disabled" : ""}>＋ Додати прийнятну відповідь</button>`
     : `<p>Позначте правильні варіанти ліворуч.</p>
 ${q.options.map((o, j) => `<div class="row"><input aria-label="Правильний варіант ${j + 1}" type="${q.multi ? "checkbox" : "radio"}" name="key${i}" data-key="${j}" ${checked(q.key.includes(j))}><input required maxlength="500" type="text" data-option="${j}" aria-label="Варіант ${j + 1}" placeholder="Варіант ${j + 1}" value="${esc(o)}"><button type="button" aria-label="Прибрати варіант ${j + 1}" data-drop="${j}" ${q.options.length <= 2 ? "disabled" : ""}>×</button></div>`).join("")}
 <button type="button" class="plain" data-action="option" ${q.options.length >= 20 ? "disabled" : ""}>＋ Додати варіант</button>`
 }</section>`,
      )
      .join("");
  }
  render();
  const alternatives = new WeakMap();
  $("form").oninput = () => (dirty = true);
  box.oninput = (e) => {
    const el = e.target,
      q = qs[el.closest("section").dataset.i],
      d = el.dataset;
    if (d.field === "multi") {
      const short = el.value === "short";
      if (short !== Boolean(q.short)) {
        const previous = alternatives.get(q);
        alternatives.set(q, q.key);
        q.key = previous ?? (short ? [""] : []);
        q.options ??= ["", ""];
        q.short = short;
      }
      q.multi = el.value === "1";
      if (!short && !q.multi) q.key = q.key.slice(0, 1);
      render();
    }
    if (d.field === "text") q.text = el.value;
    if (d.field === "points") q.points = Number(el.value);
    if (d.written !== undefined) q.key[d.written] = el.value;
    if (d.option !== undefined) q.options[d.option] = el.value;
    if (d.key !== undefined)
      q.key = [
        ...el.closest("section").querySelectorAll("[data-key]:checked"),
      ].map((x) => Number(x.dataset.key));
    total();
  };
  box.onclick = (e) => {
    const el = e.target;
    if (el.tagName !== "BUTTON") return;
    const i = Number(el.closest("section").dataset.i),
      q = qs[i],
      d = el.dataset;
    if (d.action === "remove" && confirm("Видалити це запитання?"))
      qs.splice(i, 1);
    if (d.action === "written") q.key.push("");
    if (d.removeWritten !== undefined) q.key.splice(Number(d.removeWritten), 1);
    if (d.action === "option") q.options.push("");
    if (d.drop !== undefined) {
      const j = Number(d.drop);
      q.options.splice(j, 1);
      q.key = q.key.filter((x) => x !== j).map((x) => (x > j ? x - 1 : x));
    }
    dirty = true;
    render();
  };
  $("#add").onclick = () => {
    if (qs.length >= 100) return tell("Максимум 100 запитань.");
    dirty = true;
    qs.push(blank());
    render();
    box.lastElementChild.querySelector("textarea").focus();
  };
  const form = document.querySelector("form.grid");
  form.noValidate = true;
  const save = form.querySelector(".sticky button.primary");
  const errorBox = document.createElement("p");
  errorBox.id = "editor-error";
  errorBox.setAttribute("role", "alert");
  errorBox.className = "tag bad";
  errorBox.hidden = true;
  save.before(errorBox);

  function showProblem(message, field) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    if (field) {
      field.setAttribute("aria-describedby", errorBox.id);
      field.focus();
    }
  }
  form.addEventListener("input", () => {
    errorBox.hidden = true;
    const marked = form.querySelector('[aria-describedby="editor-error"]');
    if (marked) marked.removeAttribute("aria-describedby");
  });

  form.onsubmit = async (event) => {
    event.preventDefault();
    if (save.disabled) return;
    const fields = [...form.querySelectorAll("input[required], textarea[required]")];
    const field = fields.find(input => !input.value.trim() || !input.validity.valid);
    if (field) {
      const section = field.closest("[data-i]");
      const prefix = section ? "Запитання №" + (Number(section.dataset.i) + 1) + ". " : "";
      let message = "Заповніть поле.";
      if (field.name === "title") message = "Введіть назву тесту.";
      else if (field.name === "minutes") message = "Час має бути цілим числом від 0 до 1440 хвилин.";
      else if (field.dataset.field === "points") message = "Введіть цілу кількість балів від 1 до 1000.";
      else if (field.dataset.field === "text") message = "Введіть текст запитання.";
      else if (field.hasAttribute("data-option")) message = "Заповніть варіант відповіді.";
      else if (field.hasAttribute("data-written")) message = "Введіть прийнятну відповідь.";
      showProblem(prefix + message, field);
      return;
    }
    const missing = qs.findIndex(question => !question.short && !question.key.length);
    if (missing >= 0) {
      const firstOption = box.querySelector('[data-i="' + missing + '"] [data-key]');
      showProblem("Запитання №" + (missing + 1) + ". Позначте правильну відповідь.", firstOption);
      return;
    }
    const values = new FormData(form);
    for (const key in flags) t[key] = values.has(key);
    save.disabled = true;
    try {
      await api("save", {
        ...t,
        title: values.get("title"),
        description: values.get("description"),
        minutes: Number(values.get("minutes")),
        release: values.get("release"),
      });
      dirty = false;
      location.href = "/";
    } catch (error) {
      showProblem(error.message);
    } finally {
      save.disabled = false;
    }
  };
}
function result(a, teacher = false) {
  live = null;
  clearInterval(timer);
  localStorage.removeItem("testy:" + me.id + ":" + a.id);
  if (a.hidden) {
    main.innerHTML =
      home +
      "<section><h1>Тестування завершено</h1><p>" +
      esc(a.hidden) +
      "</p></section>";
    return;
  }
  const counts = [0, 0, 0];
  const details = a.questions
    ?.map((q, i) => {
      const level = a.marks[i] === q.points ? 0 : a.marks[i] > 0 ? 1 : 2;
      counts[level]++;
      const names = (indices) =>
        indices.map((j) => esc(q.short ? j : q.options[j])).join(" · ") ||
        "Без відповіді";
      return `<section><span class="tag ${["good", "warn", "bad"][level]}">${a.marks[i]} / ${q.points}</span><h3 class="spaced pre">${i + 1}. ${esc(q.text)}</h3><p>${q.short ? "Відповідь студента" : "Обрано"} — ${names(a.answers[i])}</p><p>${q.short ? "Прийнятні відповіді" : "Правильна відповідь"} — ${names(q.key)}</p></section>`;
    })
    .join("");
  main.innerHTML = `<div class="narrow">${teacher ? `<a href="/statistics?id=${id}">← До результатів</a>` : home}<section>${teacher ? `<div class="student"><strong>${esc(a.student.name)}</strong><small>${esc(a.student.email)}</small></div>` : ""}<div class="eyebrow">${a.done === a.end ? "Час вичерпано" : "Тестування завершено"}</div><h1>${esc(a.title)}</h1><div class="score">${a.score} / ${a.max}</div><p>${date(a.done)} · Витрачено ${time(Math.floor((a.done - a.start) / 1000))}</p>${details ? `<div class="row"><span class="tag good">Правильних — ${counts[0]}</span><span class="tag warn">Часткових — ${counts[1]}</span><span class="tag bad">Помилок і пропусків — ${counts[2]}</span></div>` : "<small>Викладач відкрив лише підсумковий бал.</small>"}</section>${details || ""}</div>`;
}
async function stats() {
  const user = new URLSearchParams(location.search).get("user");
  if (user) return result(await api("report", { id, user }), true);
  const { title, rows } = await api("stats", { id });
  main.innerHTML = `${home}<div class="eyebrow spaced">Результати тестування</div><h1>${esc(title)}</h1><div class="bar"><strong>Завершених спроб — ${rows.length}</strong><div class="row"><a href="/statistics?id=${id}">Оновити</a><button class="primary" id="csv" ${rows.length ? "" : "disabled"}>Експортувати CSV</button></div></div><section class="scroll">${rows.length ? `<table><thead><tr><th>Студент</th><th>Завершено</th><th>Час, хв:с</th><th>Бал</th><th>Відповіді</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.name)}<br><small>${esc(r.email)}</small></td><td>${date(r.done)}</td><td>${time(Math.floor((r.done - r.start) / 1000))}</td><td><span class="tag ${r.score / r.max >= 0.8 ? "good" : r.score / r.max >= 0.5 ? "warn" : "bad"}">${r.score} / ${r.max}</span></td><td><a href="/statistics?id=${id}&user=${r.id}">Протокол</a></td></tr>`).join("")}</tbody></table>` : "Поки що ніхто не завершив цей тест."}</section>`;
  $("#csv").onclick = async () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await api("csv", { id }));
    a.download = "Testy-" + id + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
}

async function student() {
  const a = await api("get", { id });
  if (a.done) return result(a);
  if (a.start) return play(a);
  main.innerHTML = `<div class="narrow">${home}<section><div class="eyebrow">Перед початком</div><h1>${esc(a.title)}</h1><p class="pre">${esc(a.description)}</p><h3>${a.minutes ? a.minutes + " хв" : "Без ліміту"} · Запитань — ${a.count} · Максимум — ${a.max}</h3><p>Доступна одна спроба. ${a.minutes ? "Після початку таймер не зупиняється, навіть якщо закрити сторінку." : ""}</p><p>${a.back ? "Можна повертатися до попередніх запитань." : "Повернутися до попередніх запитань не можна."} ${a.partial ? "За неповний набір правильних варіантів без помилок нараховуються часткові бали." : "Бали нараховуються лише за повністю правильну відповідь."}</p><button class="primary">Почати тестування</button></section></div>`;
  $("main button").onclick = async (e) => {
    e.target.disabled = true;
    try {
      const a = await api("start", { id });
      a.done ? result(a) : play(a);
    } finally {
      e.target.disabled = false;
    }
  };
}
function play(a) {
  live = a;
  const key = "testy:" + me.id + ":" + id;
  let pending = false,
    busy = false,
    ending = false,
    expired = false,
    conflict = false,
    next = null,
    version = 0,
    status = "Збережено на сервері",
    retry = 0;
  // Якщо сторінку закрили до підтвердження запису, відновлюємо чернетку.
  try {
    const draft = JSON.parse(localStorage.getItem(key));
    if (draft?.start === a.start && draft.rev === a.rev) {
      a.answers = draft.answers;
      a.pos = draft.pos;
      pending = true;
    } else if (
      draft?.start === a.start &&
      draft.rev < a.rev &&
      JSON.stringify(draft.answers) !== JSON.stringify(a.answers) &&
      confirm("Є локальні зміни. Відновити їх поверх збережених відповідей?") &&
      (a.back || draft.pos === a.pos)
    ) {
      a.answers = draft.answers;
      pending = true;
    }
  } catch {}
  function cache() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          start: a.start,
          rev: a.rev,
          answers: a.answers,
          pos: a.pos,
        }),
      );
    } catch {
      tell("Браузер не дозволив зберегти локальну копію.");
    }
  }
  function remaining() {
    if (a.end === null) return Infinity;
    return Math.max(0, Math.ceil((a.end - Date.now() - offset) / 1000));
  }
  function label(s) {
    status = s;
    if ($("#sync")) $("#sync").textContent = s;
  }
  function render() {
    const q = a.questions[a.pos],
      answered = a.answers.filter((x) => x.length).length;
    main.innerHTML = `<div class="narrow"><div class="bar"><strong class="wrap">${esc(a.title)}</strong><span class="tag ${remaining() < 60 ? "bad" : "good"}" id="clock">${a.end ? time(remaining()) : "Без ліміту"}</span></div><progress max="${a.count}" value="${answered}" aria-label="Кількість відповідей"></progress><div class="bar"><small>Відповідей — <span id="answered">${answered}</span> з ${a.count}</small><small id="sync" role="status">${esc(status)}</small></div><section><div class="eyebrow">Запитання ${a.pos + 1} з ${a.count} · Балів — ${q.points}</div><h2 class="pre">${esc(q.text)}</h2>${
      q.short
        ? `<label>Ваша відповідь<input id="written" type="text" maxlength="500" autocomplete="off" placeholder="Введіть відповідь" value="${esc(a.answers[a.pos][0])}"></label><small>До 500 символів. Великі й малі літери рівнозначні.</small><br>`
        : `<p>${q.multi ? "Оберіть усі правильні варіанти" : "Оберіть один варіант"}</p>
 ${q.options.map((o, i) => `<label class="choice answer"><input type="${q.multi ? "checkbox" : "radio"}" name="answer" value="${i}" ${checked(a.answers[a.pos].includes(i))}>${esc(o)}</label>`).join("")}`
    }
 <button class="plain" id="clear">Очистити відповідь</button><div class="row spaced">${a.back && a.pos ? '<button id="prev">← Назад</button>' : ""}${a.pos + 1 < a.count ? '<button class="primary" id="next">Далі →</button>' : ""}<button class="push danger" id="finish">Завершити тест</button></div></section>${a.back ? `<div class="row">${a.questions.map((_, i) => `<button data-pos="${i}" class="${i === a.pos ? "primary" : a.answers[i].length ? "good" : ""}">${i + 1}</button>`).join("")}</div>` : ""}<p class="spaced">${a.end ? "Після завершення часу сервер оцінить останні отримані відповіді." : "Завершіть тест, коли будете готові."}</p></div>`;
    if (expired || ending || next !== null || conflict)
      main
        .querySelectorAll("button,input")
        .forEach((el) => (el.disabled = true));
    if (q.short)
      $("#written").oninput = (e) => {
        const text = e.target.value;
        a.answers[a.pos] = text.trim() ? [text] : [];
        const count = a.answers.filter((x) => x.length).length;
        $("#answered").textContent = count;
        $("progress").value = count;
        version++;
        pending = true;
        cache();
        send();
      };
    main.onchange = () => {
      if (q.short) return;
      a.answers[a.pos] = [...main.querySelectorAll("input:checked")].map((x) =>
        Number(x.value),
      );
      changed();
    };
    main.onclick = (e) => {
      const el = e.target;
      if (!live || el.tagName !== "BUTTON" || el.disabled) return;
      if (el.id === "clear") {
        a.answers[a.pos] = [];
        changed();
        return;
      }
      if (el.id === "finish") {
        if (
          !confirm(
            "Завершити тест? Без відповіді — " +
              (a.count - a.answers.filter((x) => x.length).length) +
              ". Повторної спроби немає.",
          )
        )
          return;
        ending = true;
        render();
        send();
        return;
      }
      const target =
        el.id === "next"
          ? a.pos + 1
          : el.id === "prev"
            ? a.pos - 1
            : Number(el.dataset.pos);
      if (!a.back) {
        next = target;
        render();
        send();
        return;
      }
      a.pos = target;
      changed();
    };
  }
  function changed() {
    version++;
    pending = true;
    cache();
    render();
    send();
  }
  async function send() {
    if (!live || busy || conflict || Date.now() < retry) return;
    const v = version,
      destination = next,
      final = ending;
    if (!pending && !final && destination === null && !expired) return;
    busy = true;
    label(expired ? "Час вичерпано. Отримуємо результат…" : "Збереження…");
    try {
      const r = await api(expired ? "get" : final ? "finish" : "answer", {
        id,
        rev: a.rev,
        answers: a.answers,
        pos: destination ?? a.pos,
      });
      if (r.done) {
        main.onclick = null;
        main.onchange = null;
        return result(r);
      }
      a.rev = r.rev;
      if (destination !== null) {
        a.pos = r.pos;
        next = null;
      }
      pending = version !== v;
      if (pending) cache();
      else localStorage.removeItem(key);
      label(pending ? "Збереження…" : "Збережено на сервері");
      if (destination !== null) render();
    } catch (e) {
      retry = Date.now() + 2500;
      if (e.status) {
        conflict = true;
        label(e.message + " Оновіть сторінку.");
      } else label("Немає зв’язку. Повторюємо запит автоматично.");
      if (!expired) {
        ending = false;
        next = null;
      }
      if (conflict || expired || destination !== null || final) render();
    } finally {
      busy = false;
    }
    if (live && !expired && !conflict && Date.now() >= retry) send();
  }
  render();
  send();
  timer = setInterval(() => {
    const left = remaining();
    if (!left && !expired) {
      expired = true;
      render();
    }
    $("#clock").textContent = a.end ? time(left) : "Без ліміту";
    if (left < 60) $("#clock").className = "tag bad";
    if (expired && conflict) location.reload();
    send();
  }, 500);
}
async function route() {
  nav();
  if (!me) return auth();
  if (sessionStorage.updated) {
    tell("Профіль оновлено");
    delete sessionStorage.updated;
  }
  if (location.search.includes("profile=")) return auth("profile");
  if (me.role === "teacher") {
    if (location.pathname === "/editor") return editor();
    if (location.pathname === "/statistics") return stats();
    if (id) {
      main.innerHTML =
        "<section>Для проходження тесту увійдіть як студент.</section>" + home;
      return;
    }
  } else if (id) return student();
  return dashboard();
}
try {
  me = await api("me");
  await route();
} catch (e) {
  main.innerHTML = "<section>" + esc(e.message) + "</section>" + home;
}

window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    live = null;
    dirty = false;
    location.reload();
  }
});
