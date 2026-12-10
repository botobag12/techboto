// In-memory fake of the supabase-js query builder, for testing the
// admin library without a live database.
//
// It implements only the chain methods the admin library uses:
// select/insert/update/delete/upsert, eq/neq/is/in/ilike/or,
// lte/gte/lt/gt, order, range, limit, single/maybeSingle, and head
// counts. Awaiting a builder resolves { data, error, count } like
// the real client. Tests assert against `fake.tables` (the stored
// rows) and `fake.calls` (the operations performed).
//
// Run with: npm test

let nextId = 1;

/**
 * @returns {string} A deterministic fake uuid.
 */
export function fakeId() {
  return `00000000-0000-4000-8000-${String(nextId++).padStart(12, "0")}`;
}

/**
 * Unescape an ILIKE pattern: turn \% \_ \\ back into the literal
 * characters, so the fake matches the way PostgREST does.
 * @param {string} pattern - The escaped ILIKE pattern.
 * @returns {string} The literal text the pattern must contain.
 */
function unescapeIlike(pattern) {
  return pattern.replace(/\\(.)/g, "$1");
}

class FakeQuery {
  /**
   * @param {FakeSupabase} fake
   * @param {string} table
   */
  constructor(fake, table) {
    this.fake = fake;
    this.table = table;
    this.operation = "select";
    this.payload = null;
    this.upsertConflict = null;
    this.filters = [];
    this.orderBy = null;
    this.rangeFrom = null;
    this.rangeTo = null;
    this.limitCount = null;
    this.countExact = false;
    this.head = false;
    this.singleRow = false;
    this.maybeSingleRow = false;
  }

  select(_columns, options = {}) {
    this.countExact = options.count === "exact";
    this.head = options.head === true;
    return this;
  }

  eq(column, value) {
    this.filters.push((row) => row[column] === value);
    return this;
  }

  neq(column, value) {
    this.filters.push((row) => row[column] !== value);
    return this;
  }

  is(column, value) {
    this.filters.push((row) =>
      value === null ? row[column] === null || row[column] === undefined : row[column] === value,
    );
    return this;
  }

  lte(column, value) {
    this.filters.push((row) => row[column] !== null && row[column] !== undefined && row[column] <= value);
    return this;
  }

  gte(column, value) {
    this.filters.push((row) => row[column] !== null && row[column] !== undefined && row[column] >= value);
    return this;
  }

  lt(column, value) {
    this.filters.push((row) => row[column] !== null && row[column] !== undefined && row[column] < value);
    return this;
  }

  gt(column, value) {
    this.filters.push((row) => row[column] !== null && row[column] !== undefined && row[column] > value);
    return this;
  }

  in(column, values) {
    this.filters.push((row) => values.includes(row[column]));
    return this;
  }

  ilike(column, pattern) {
    const needle = unescapeIlike(pattern).replace(/^%|%$/g, "").toLowerCase();
    this.filters.push((row) =>
      String(row[column] ?? "")
        .toLowerCase()
        .includes(needle),
    );
    return this;
  }

  or(expression) {
    const parseValue = (raw) =>
      raw === "null" ? null : raw === "true" ? true : raw === "false" ? false : raw;
    const predicates = expression.split(",").map((segment) => {
      const [column, operator, ...rest] = segment.split(".");
      const raw = rest.join(".");
      if (operator === "ilike") {
        const needle = unescapeIlike(raw)
          .replace(/^%|%$/g, "")
          .toLowerCase();
        return (row) =>
          String(row[column] ?? "")
            .toLowerCase()
            .includes(needle);
      }
      const value = parseValue(raw);
      if (operator === "eq" || operator === "is") {
        return (row) =>
          value === null
            ? row[column] === null || row[column] === undefined
            : row[column] === value;
      }
      if (operator === "neq") return (row) => row[column] !== value;
      if (operator === "lte") {
        return (row) =>
          row[column] !== null && row[column] !== undefined && row[column] <= value;
      }
      if (operator === "gte") {
        return (row) =>
          row[column] !== null && row[column] !== undefined && row[column] >= value;
      }
      if (operator === "lt") {
        return (row) =>
          row[column] !== null && row[column] !== undefined && row[column] < value;
      }
      if (operator === "gt") {
        return (row) =>
          row[column] !== null && row[column] !== undefined && row[column] > value;
      }
      return (row) => String(row[column]) === raw;
    });
    this.filters.push((row) => predicates.some((test) => test(row)));
    return this;
  }

  order(column, { ascending = true } = {}) {
    this.orderBy = { column, ascending };
    return this;
  }

  range(from, to) {
    this.rangeFrom = from;
    this.rangeTo = to;
    return this;
  }

  limit(count) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.singleRow = true;
    return this;
  }

  maybeSingle() {
    this.maybeSingleRow = true;
    return this;
  }

  insert(rows) {
    this.operation = "insert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }

  update(values) {
    this.operation = "update";
    this.payload = values;
    return this;
  }

  delete() {
    this.operation = "delete";
    return this;
  }

  upsert(rows, { onConflict } = {}) {
    this.operation = "upsert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    this.upsertConflict = onConflict
      ? onConflict.split(",").map((key) => key.trim())
      : [];
    return this;
  }

  matches(row) {
    return this.filters.every((test) => test(row));
  }

  execute() {
    const store = this.fake.tables[this.table] ?? [];
    this.fake.calls.push({ table: this.table, operation: this.operation });

    if (this.operation === "insert") {
      const inserted = this.payload.map((row) => ({
        ...row,
        id: row.id ?? fakeId(),
        created_at: row.created_at ?? new Date().toISOString(),
        updated_at: row.updated_at ?? new Date().toISOString(),
      }));
      store.push(...inserted);
      this.fake.tables[this.table] = store;
      return this.finish(inserted);
    }

    if (this.operation === "upsert") {
      const upserted = [];
      for (const row of this.payload) {
        const existing = store.find((item) =>
          this.upsertConflict.every((key) => item[key] === row[key]),
        );
        if (existing) {
          Object.assign(existing, row, {
            updated_at: new Date().toISOString(),
          });
          upserted.push(existing);
        } else {
          const inserted = {
            ...row,
            id: row.id ?? fakeId(),
            created_at: row.created_at ?? new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          store.push(inserted);
          upserted.push(inserted);
        }
      }
      this.fake.tables[this.table] = store;
      return this.finish(upserted);
    }

    if (this.operation === "update") {
      const updated = [];
      for (const row of store) {
        if (this.matches(row)) {
          Object.assign(row, this.payload, {
            updated_at: new Date().toISOString(),
          });
          updated.push(row);
        }
      }
      return this.finish(updated);
    }

    if (this.operation === "delete") {
      const remaining = store.filter((row) => !this.matches(row));
      this.fake.tables[this.table] = remaining;
      return this.finish([]);
    }

    // select
    let rows = store.filter((row) => this.matches(row));
    if (this.orderBy) {
      const { column, ascending } = this.orderBy;
      rows = [...rows].sort((a, b) => {
        if (a[column] === b[column]) return 0;
        if (a[column] === null || a[column] === undefined) return 1;
        if (b[column] === null || b[column] === undefined) return -1;
        return (a[column] < b[column] ? -1 : 1) * (ascending ? 1 : -1);
      });
    }
    const total = rows.length;
    if (this.rangeFrom !== null) {
      rows = rows.slice(this.rangeFrom, this.rangeTo + 1);
    }
    if (this.limitCount !== null) rows = rows.slice(0, this.limitCount);
    if (this.head) return { data: [], error: null, count: total };
    return this.finish(rows, total);
  }

  finish(rows, total = rows.length) {
    // Return deep copies, like the real client (fresh JSON per
    // query): callers that snapshot a row before a later update must
    // not see the update leak into their snapshot.
    const copy = (row) => JSON.parse(JSON.stringify(row));
    const copied = rows.map(copy);
    if (this.singleRow) {
      if (copied.length !== 1) {
        return {
          data: null,
          error: {
            code: "PGRST116",
            message: "JSON object requested, multiple (or no) rows returned",
          },
          count: total,
        };
      }
      return { data: copied[0], error: null, count: total };
    }
    if (this.maybeSingleRow) {
      if (copied.length > 1) {
        return {
          data: null,
          error: {
            code: "PGRST116",
            message: "JSON object requested, multiple (or no) rows returned",
          },
          count: total,
        };
      }
      return { data: copied[0] ?? null, error: null, count: total };
    }
    return { data: copied, error: null, count: this.countExact ? total : null };
  }

  then(resolve, reject) {
    try {
      resolve(this.execute());
    } catch (error) {
      reject(error);
    }
  }
}

export class FakeSupabase {
  /**
   * @param {Record<string, object[]>} [seed] - Initial rows per table.
   */
  constructor(seed = {}) {
    this.tables = Object.fromEntries(
      Object.entries(seed).map(([table, rows]) => [
        table,
        rows.map((row) => ({ ...row })),
      ]),
    );
    this.calls = [];
  }

  /**
   * @param {string} table
   * @returns {FakeQuery}
   */
  from(table) {
    if (!this.tables[table]) this.tables[table] = [];
    return new FakeQuery(this, table);
  }
}
