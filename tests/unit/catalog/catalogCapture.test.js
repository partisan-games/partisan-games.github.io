import { test } from 'node:test'
import assert from 'node:assert/strict'
import { videoFormat } from '../../../catalog/capture.js'

test('the catalog records MP4, which X takes, wherever the browser can', () => {
  assert.deepEqual(videoFormat(type => type.startsWith('video/')), { mimeType: 'video/mp4;codecs=avc1.42E01E', extension: 'mp4' })
  assert.equal(videoFormat(type => type === 'video/mp4').extension, 'mp4')
  assert.deepEqual(videoFormat(type => type === 'video/webm'), { mimeType: 'video/webm', extension: 'webm' })
})
