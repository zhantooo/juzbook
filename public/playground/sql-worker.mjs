/** SQL жаттығуларының worker-і: әр іске қосу таза дерекқордан басталады */
import { MySqlServer, loadSqlEngine, lockDownWorker } from "./mysql.mjs";

const ready = loadSqlEngine().then((SQL) => {
  lockDownWorker();
  return SQL;
});

ready.then(() => self.postMessage({ type: "ready" }), (error) => self.postMessage({ type: "failed", error: String(error) }));

self.onmessage = async ({ data }) => {
  const server = new MySqlServer(await ready);
  let database = data.database ?? null;
  const results = [];
  let error = null;

  // Сұраныстар бір-бірлеп орындалады: қате шықса да, оған дейінгі нәтиже көрінеді
  try {
    if (data.setup) database = server.execute(data.setup, database).database;
    const statements = server.split(data.code);
    for (const statement of statements) {
      const result = server.run(statement, database);
      if (result.use !== undefined) database = result.use;
      results.push(result);
    }
  } catch (caught) {
    error = String(caught?.message ?? caught);
  }

  let probe = null;
  if (data.probe) {
    try {
      probe = server.execute(data.probe, database).results;
    } catch (caught) {
      probe = [{ message: `probe: ${caught?.message ?? caught}` }];
    }
  }

  let tables = [];
  try {
    tables = server.snapshot(database);
  } catch {
    tables = [];
  }

  self.postMessage({ type: "result", id: data.id, results, error, probe, tables, database });
};
