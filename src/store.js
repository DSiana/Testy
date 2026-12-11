import * as fs from "node:fs/promises";
import { join } from "node:path";
import { quiz, check, change } from "./model.js";
const root = process.env.TESTY_DATA || "data";
export const users = new Map(),
  tests = new Map(),
  attempts = new Map();
const folders = new Map([
  [users, "users"],
  [tests, "tests"],
  [attempts, "attempts"],
]);
export function log(e) {
  console.error(e);
  fs.appendFile(
    join(root, "events.log"),
    new Date().toISOString() + " " + String(e) + "\n",
  ).catch(console.error);
}
function validate(table, obj) {
  check(/^[a-f0-9_-]+$/.test(obj.id));
  if (table === tests) quiz(obj);
  if (table === users)
    check(
      obj.name &&
        obj.email &&
        obj.hash &&
        ["teacher", "student"].includes(obj.role),
    );
  if (table === attempts) {
    quiz(obj.t);
    change(obj, obj);
    check(
      (obj.end === null || obj.end > obj.start) &&
        obj.id === obj.t.id + "_" + obj.user,
    );
  }
}
for (const [table, dir] of folders) {
  const path = join(root, dir);
  await fs.mkdir(path, { recursive: true });
  for (const file of await fs.readdir(path)) {
    if (!file.endsWith(".json")) continue;
    const obj = JSON.parse(await fs.readFile(join(path, file), "utf8"));
    validate(table, obj);
    check(file === obj.id + ".json");
    table.set(obj.id, obj);
  }
}
// Один процес володіє сховищем. Черга охоплює перевірку, зміну і запис.
let tail = Promise.resolve();
export function serial(fn) {
  const result = tail.then(fn);
  tail = result.catch(() => {});
  return result;
}
export async function put(table, obj) {
  validate(table, obj);
  const path = join(root, folders.get(table), obj.id + ".json");
  await fs.writeFile(path + ".tmp", JSON.stringify(obj, null, 2), {
    flush: true,
  });
  await fs.rename(path + ".tmp", path);
  table.set(obj.id, obj);
  return obj;
}
export async function remove(table, id) {
  await fs.unlink(join(root, folders.get(table), id + ".json"));
  table.delete(id);
}
