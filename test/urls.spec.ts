import { expect, test } from "@playwright/test";

import {
  getPreviewUrl,
  getRelayUrl,
  getRequestFilepath,
} from "../src/lib/main";

test.describe("getPreviewUrl", () => {
  test("prefixes the id to the hostname when the base URL has no {id}", () => {
    expect(getPreviewUrl("https://preview.example.com/", "abc")).toBe(
      "https://abc-preview.example.com/"
    );
  });

  test("puts the id in place of {id} in the path", () => {
    expect(getPreviewUrl("https://preview.example.com/{id}/", "abc")).toBe(
      "https://preview.example.com/abc/"
    );
  });

  test("accepts {id} that new URL() has already percent-encoded", () => {
    expect(getPreviewUrl("https://preview.example.com/p/%7Bid%7D/", "abc")).toBe(
      "https://preview.example.com/p/abc/"
    );
  });

  test("adds the trailing slash a path scope needs", () => {
    expect(getPreviewUrl("https://preview.example.com/{id}", "abc")).toBe(
      "https://preview.example.com/abc/"
    );
  });
});

test.describe("getRelayUrl", () => {
  test("keeps the relay at /__csb_relay/ for a preview at the root", () => {
    expect(getRelayUrl("https://abc-preview.example.com/")).toBe(
      "https://abc-preview.example.com/__csb_relay/"
    );
  });

  test("passes the preview path to the relay as its scope", () => {
    expect(getRelayUrl("https://preview.example.com/p/abc/")).toBe(
      "https://preview.example.com/__csb_relay/?scope=%2Fp%2Fabc%2F"
    );
  });
});

test.describe("getRequestFilepath", () => {
  test("uses the full path for a preview at the root", () => {
    expect(
      getRequestFilepath(
        "https://abc-preview.example.com/css/site.css",
        "https://abc-preview.example.com/"
      )
    ).toBe("/css/site.css");
  });

  test("strips the preview path", () => {
    expect(
      getRequestFilepath(
        "https://preview.example.com/p/abc/css/site.css",
        "https://preview.example.com/p/abc/"
      )
    ).toBe("/css/site.css");
  });

  test("maps the preview path itself to /", () => {
    expect(
      getRequestFilepath(
        "https://preview.example.com/p/abc/",
        "https://preview.example.com/p/abc/"
      )
    ).toBe("/");
  });
});
