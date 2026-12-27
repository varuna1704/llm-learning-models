"""Packs karpathy's stories260K checkpoint (llama2.c format, MIT licence) into one small file for the browser.

Usage: python3 scripts/convert_tiny_model.py checkpoint.bin tokenizer.bin public/tiny/stories260k.bin
File: 8 x int32 header (dim, hidden, layers, heads, kv_heads, vocab, seq_len, tokenizer bytes), the tokenizer
as JSON, then every tensor: one float32 scale per row followed by the int8 rows.
"""
import json, struct, sys
import numpy as np

ckpt, tok, out = sys.argv[1:4]
raw = open(ckpt, 'rb').read()
dim, hidden, layers, heads, kv, vocab, seq = struct.unpack('7i', raw[:28])
vocab = abs(vocab)
w = np.frombuffer(raw, dtype='<f4', offset=28)
hd = dim // heads
shapes = [('emb', 1, vocab, dim), ('rms_att', 1, layers, dim), ('wq', layers, dim, dim), ('wk', layers, kv * hd, dim),
          ('wv', layers, kv * hd, dim), ('wo', layers, dim, dim), ('rms_ffn', 1, layers, dim), ('w1', layers, hidden, dim),
          ('w2', layers, dim, hidden), ('w3', layers, hidden, dim), ('rms_final', 1, 1, dim)]
at, blobs = 0, []
for name, n, rows, cols in shapes:
    t = w[at:at + n * rows * cols].reshape(n * rows, cols); at += t.size
    scale = np.maximum(np.abs(t).max(axis=1), 1e-9) / 127
    blobs += [scale.astype('<f4').tobytes(), np.round(t / scale[:, None]).astype('i1').tobytes()]

tb = open(tok, 'rb').read(); p = 4; pieces = []
while p < len(tb):
    score, n = struct.unpack_from('fi', tb, p); p += 8
    pieces.append([tb[p:p + n].decode('utf-8', 'replace'), round(score, 3)]); p += n
assert len(pieces) == vocab, len(pieces)
tj = json.dumps(pieces, ensure_ascii=False, separators=(',', ':')).encode()
tj += b' ' * (-len(tj) % 4)
open(out, 'wb').write(struct.pack('8i', dim, hidden, layers, heads, kv, vocab, seq, len(tj)) + tj + b''.join(b + b'\0' * (-len(b) % 4) for b in blobs))
print(dim, hidden, layers, heads, kv, vocab, seq, 'parameters', at)
