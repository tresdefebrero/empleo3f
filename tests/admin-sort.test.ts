import assert from "node:assert/strict";
import test from "node:test";
import { proposalSortColumns } from "@/constants/admin/sort";
import {
  compareTableValues,
  tableSort,
  tableUrl,
} from "../src/lib/admin/admin-sort";

test("ordena recuentos numéricamente y conserva los filtros al ordenar o paginar", () => {
  const counts = [12, 2, 10, 0];
  assert.deepEqual(
    [...counts].sort((a, b) => compareTableValues(a, b, "asc")),
    [0, 2, 10, 12],
  );
  assert.deepEqual(
    [...counts].sort((a, b) => compareTableValues(a, b, "desc")),
    [12, 10, 2, 0],
  );
  const sort = tableSort(
    { orden: "fecha", dir: "desc" },
    proposalSortColumns,
    "fecha",
    "desc",
  );
  const href = tableUrl(
    "/admin/propuestas",
    { estado: "approved", q: "atención & CV" },
    sort,
    2,
  );
  const query = new URL(href, "http://localhost").searchParams;
  assert.equal(query.get("q"), "atención & CV");
  assert.equal(query.get("pagina"), "2");
  assert(
    !tableUrl("/admin/propuestas", { estado: "approved" }, sort).includes(
      "pagina",
    ),
  );
  assert.deepEqual(
    tableSort(
      { orden: "__proto__", dir: "desc" },
      proposalSortColumns,
      "fecha",
      "desc",
    ),
    sort,
  );
});
