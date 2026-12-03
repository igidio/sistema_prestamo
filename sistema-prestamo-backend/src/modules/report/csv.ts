const escape = (value: string | number) =>
  `"${String(value).replace(/"/g, '""')}"`;

export const to_csv = (headers: string[], rows: (string | number)[][]) => {
  const lines = [headers, ...rows].map((row) => row.map(escape).join(","));

  return `\uFEFF${lines.join("\r\n")}`;
};

export const csv_date = (value: string | Date) => {
  const date =
    value instanceof Date ? value : new Date(`${value.slice(0, 10)}T12:00:00`);

  return new Intl.DateTimeFormat("es-BO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/La_Paz",
  }).format(date);
};

export const csv_money = (value: number) => value.toFixed(2);

export const file_date = () =>
  new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "America/La_Paz",
  }).format(new Date());
