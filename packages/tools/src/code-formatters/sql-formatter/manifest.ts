import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "sql-formatter",
  name: "SQL formatter (all dialects)",
  description: "Lay out SQL so it is easy to read, for PostgreSQL, MySQL, SQL Server and more.",
  category: "code-formatters",
  aliases: ["sql beautifier", "format query", "postgres", "mysql", "sqlite", "t-sql", "bigquery"],
  runtime: "local",
  options: [
    {
      id: "keywords",
      label: "Keywords",
      choices: [
        { value: "upper", label: "UPPER" },
        { value: "lower", label: "lower" },
        { value: "preserve", label: "As typed" },
      ],
      default: "upper",
    },
    {
      id: "dialect",
      label: "Dialect",
      choices: [
        { value: "sql", label: "Standard SQL" },
        { value: "postgresql", label: "PostgreSQL" },
        { value: "mysql", label: "MySQL" },
        { value: "mariadb", label: "MariaDB" },
        { value: "sqlite", label: "SQLite" },
        { value: "transactsql", label: "SQL Server" },
        { value: "plsql", label: "Oracle" },
        { value: "bigquery", label: "BigQuery" },
        { value: "snowflake", label: "Snowflake" },
        { value: "redshift", label: "Redshift" },
        { value: "spark", label: "Spark" },
        { value: "trino", label: "Trino" },
        { value: "db2", label: "Db2" },
      ],
      default: "sql",
    },
  ],
  sample:
    "select c.name, count(*) as orders, sum(o.total) from customers c join orders o on o.customer_id = c.id where o.created_at >= '2026-01-01' and c.active = 1 group by c.name having count(*) > 3 order by orders desc limit 10;",
  help: [
    {
      heading: "Choose your database",
      text: "Databases differ in quotes, operators and keywords. If a query isn't accepted, choose the database it was written for.",
    },
    {
      heading: "Your query isn't run",
      text: "Only its layout changes. The formatter doesn't check that the tables or columns exist.",
    },
  ],
};
