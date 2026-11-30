import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, parsePhotos } from "../../lib/photos.ts";

const me = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const photo = (owner = me, n = 0, size = 1000) => ({
  path: `${owner}/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa${n}.jpg`,
  size,
});
const parse = (value) => parsePhotos(JSON.stringify(value), me);

test("no photos gives an empty list", () => {
  assert.deepEqual(parsePhotos(null, me), []);
  assert.deepEqual(parsePhotos("", me), []);
});

test("accepts the user's own uploads", () => {
  assert.deepEqual(parse([photo()]), [photo()]);
});

test("rejects another user's folder and path tricks", () => {
  assert.equal(parse([photo(other)]), null);
  assert.equal(parse([{ path: `${me}/../${other}/x.jpg`, size: 1 }]), null);
  assert.equal(parse([{ ...photo(), path: photo().path.replace(".jpg", ".svg") }]), null);
});

test("rejects bad shapes, duplicates, sizes and too many files", () => {
  assert.equal(parsePhotos("{not json", me), null);
  assert.equal(parse({}), null);
  assert.equal(parse([null]), null);
  assert.equal(parse([photo(), photo()]), null);
  assert.equal(parse([photo(me, 0, MAX_PHOTO_BYTES + 1)]), null);
  assert.equal(parse([photo(me, 0, -1)]), null);
  assert.equal(parse(Array.from({ length: MAX_PHOTOS + 1 }, (_, i) => photo(me, i))), null);
});
