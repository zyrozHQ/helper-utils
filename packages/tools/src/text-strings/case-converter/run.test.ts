import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string, name: string) => tool.run(input, { case: name });

describe("Case converter", () => {
  it.each([
    ["customer billing address", "customerBillingAddress", "customer_billing_address"],
    ["parseXMLHttpRequest", "parseXmlHttpRequest", "parse_xml_http_request"],
    ["MAX_RETRY-count", "maxRetryCount", "max_retry_count"],
    ["base64Encode v2", "base64EncodeV2", "base64_encode_v2"],
    ["Don't stop!", "dontStop", "dont_stop"],
    ["élan Vital", "élanVital", "élan_vital"],
    ["தமிழ் மொழி", "தமிழ்மொழி", "தமிழ்_மொழி"],
  ])("splits %j into words", (input, camel, snake) => {
    expect(run(input, "camel")).toMatchObject({ ok: true, output: camel });
    expect(run(input, "snake")).toMatchObject({ ok: true, output: snake });
  });

  it.each([
    ["pascal", "CustomerId"],
    ["constant", "CUSTOMER_ID"],
    ["kebab", "customer-id"],
    ["title", "Customer Id"],
    ["sentence", "Customer id"],
    ["lower", "customerid"],
    ["upper", "CUSTOMERID"],
  ])("writes %s case", (name, output) => {
    expect(run("customerId", name)).toMatchObject({ output });
  });

  it("keeps the punctuation of sentences", () => {
    const text = 'HELLO there. it\'s "a well-known" test! ok?';
    expect(run(text, "title")).toMatchObject({
      output: 'Hello There. It\'s "A Well-Known" Test! Ok?',
    });
    expect(run(text, "sentence")).toMatchObject({
      output: 'Hello there. It\'s "a well-known" test! Ok?',
    });
  });

  it("converts each line on its own and keeps empty lines", () => {
    expect(run("first name\r\n\nlast name", "kebab")).toEqual({
      ok: true,
      output: "first-name\n\nlast-name",
      note: "2 lines",
    });
  });

  it("explains what it can't convert, and shows nothing for empty input", () => {
    expect(run("!!!", "camel")).toEqual({
      ok: false,
      error: "There are no letters or digits here to convert.",
    });
    expect(run("abc", "nope")).toEqual({ ok: false, error: "Choose one of the cases." });
    expect(run(" \n", "camel")).toEqual({ ok: true, output: "" });
  });
});
