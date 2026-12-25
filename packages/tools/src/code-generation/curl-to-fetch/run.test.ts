import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string) => tool.run(input, {});
const code = (input: string) => (run(input) as { output: string }).output;

describe("cURL → fetch", () => {
  it("converts a JSON request", () => {
    expect(run(tool.manifest.sample ?? "")).toEqual({
      ok: true,
      output: `const response = await fetch("https://api.example.com/v1/invoices", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer YOUR_TOKEN"
  },
  body: JSON.stringify({
    "customer": "cus_42",
    "total": 120.5,
    "items": [
      "plan",
      "seat"
    ]
  })
});
`,
      note: "POST request",
    });
  });

  it("keeps a simple GET short, and adds a missing https", () => {
    expect(code("curl example.com")).toBe('const response = await fetch("http://example.com");\n');
    expect(run("$ curl -sSL --compressed 'https://a.b/?q=1&r=2'")).toEqual({
      ok: true,
      output: 'const response = await fetch("https://a.b/?q=1&r=2");\n',
      note: "GET request",
    });
  });

  it("sends form data as curl does", () => {
    expect(code("curl https://a.b -d x=1 --data-urlencode 'y=a b&c'")).toBe(
      `const response = await fetch("https://a.b", {
  method: "POST",
  headers: {
    "Content-Type": "application/x-www-form-urlencoded"
  },
  body: "x=1&y=a%20b%26c"
});
`,
    );
    expect(code("curl -G https://a.b?z=0 -d x=1")).toContain('fetch("https://a.b?z=0&x=1")');
    expect(code("curl https://a.b -F name=Asha -F 'file=@photo.png'")).toContain(
      `const form = new FormData();
form.append("name", "Asha");
form.append("file", file); // Read photo.png into \`file\` first.`,
    );
  });

  it("converts users, cookies, agents and other methods", () => {
    const output = code(
      "curl -u me:pass -b 'a=1' -A bot -e https://r.s --json '{}' -XPUT https://a.b",
    );
    expect(output).toContain('method: "PUT"');
    expect(output).toContain('"Authorization": "Basic bWU6cGFzcw=="');
    expect(output).toContain('"Cookie": "a=1"');
    expect(output).toContain('"User-Agent": "bot"');
    expect(output).toContain('"Referer": "https://r.s"');
    expect(output).toContain('"Accept": "application/json"');
    expect(code("curl -I https://a.b")).toContain('method: "HEAD"');
  });

  it("reads every kind of shell quote", () => {
    expect(code(`curl https://a.b -d "a \\"b\\" \\$c" -H X:\\ y`)).toContain(
      'body: "a \\"b\\" $c"',
    );
    expect(code(`curl https://a.b --data-raw $'it\\'s\\n\\u00e9'`)).toContain('body: "it\'s\\né"');
  });

  it("keeps JSON as text when JavaScript would change it", () => {
    const send = (json: string) =>
      code(`curl https://a.b -H 'content-type: application/json' -d '${json}'`);
    expect(send('{"id":12345678901234567890}')).toContain(
      'body: "{\\"id\\":12345678901234567890}"',
    );
    expect(send('{"a":1,"a":2}')).toContain('body: "{');
    expect(send('{"__proto__":1}')).toContain('body: "{');
    expect(send("not json")).toContain('body: "not json"');
  });

  it("names what it leaves out", () => {
    expect(run("curl -k --proxy http://p:1 https://a.b")).toMatchObject({
      note: "GET request. Left out, because fetch has no match: -k, --proxy",
    });
  });

  it.each([
    ["wget https://a.b", "This isn't a cURL command. It should start with curl."],
    ["curl -H 'a: b'", "This command has no address."],
    ["curl 'https://a.b", "A quote is opened but never closed: '"],
    [
      "curl https://a.b -d @body.json",
      "This command sends the file body.json. Paste its content after -d instead of @body.json.",
    ],
    ["curl https://a.b -H", "-H needs a value after it."],
    [
      "curl https://a.b https://c.d",
      "This command has more than one address. Convert one at a time.",
    ],
    ["curl https://a.b | jq .", "Remove everything after | and convert only the cURL command."],
  ])("explains %j", (input, error) => {
    expect(run(input)).toEqual({ ok: false, error });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
