"""Aarav v0: semi-realistic, softly shaded full-body character for the sim engine.
One SVG per expression, 240x612 (the engine's custom-art size). The head is drawn in its own
400x480 space and scaled in, so face detail can be fine without fiddly coordinates.
usage: python3 make_aarav.py <out_dir>  ->  <out_dir>/aarav/{character.json,<expr>.svg} + preview.html"""
import json, os, sys

SK, SK_SH, SK_DP, SK_HI = '#cf9670', '#a96a4a', '#86492f', '#eebf98'
HR, HR_D, HR_HI = '#17131a', '#070508', '#59606f'
LIP, LIP_D, LIP_HI = '#b9715f', '#8c4a3d', '#dca08c'
SHIRT, SHIRT_SH, SHIRT_LN = '#f6f7f9', '#c7ccd6', '#8d93a0'
TEE, TEE_SH = '#b9bcc2', '#8f939b'
PANT, PANT_D = '#2c3446', '#1b2030'
EXPRESSIONS = ['neutral', 'happy', 'worried', 'annoyed', 'surprised', 'sad', 'thinking', 'embarrassed']

# brows (inner dy, outer dy, arch) | eyes (open, lower lid, iris dx, iris dy) | blush | mouth
FACE = {
    'neutral':     dict(brow=[(0, 0, 2)] * 2, eye=(1.0, .12, 0, 0), blush=.12, mouth='neutral'),
    'happy':       dict(brow=[(-4, -3, 6)] * 2, eye=(.92, .5, 0, 0), blush=.3, mouth='happy'),
    'worried':     dict(brow=[(-12, 3, 1)] * 2, eye=(1.05, .05, 0, -1.5), blush=.1, mouth='worried'),
    'annoyed':     dict(brow=[(9, -3, 0)] * 2, eye=(.6, .2, 0, 1.5), blush=.2, mouth='annoyed'),
    'surprised':   dict(brow=[(-14, -12, 8)] * 2, eye=(1.3, 0, 0, 0), blush=.1, mouth='surprised'),
    'sad':         dict(brow=[(-10, 5, 1)] * 2, eye=(.7, .05, 0, 4), blush=.1, mouth='sad'),
    'thinking':    dict(brow=[(2, 2, 2), (-12, -14, 9)], eye=(.9, .1, 7, -4), blush=.1, mouth='thinking'),
    'embarrassed': dict(brow=[(-9, 2, 2)] * 2, eye=(.85, .35, -8, 3), blush=.55, mouth='embarrassed'),
}

MOUTH = {
    'neutral': f'''<path d="M164 352 Q183 347 200 350 Q217 347 236 351 Q220 357 200 357 Q180 357 164 352Z" fill="{LIP_D}" opacity=".75"/>
<path d="M170 357 Q200 363 230 356 Q222 371 200 372 Q178 371 170 357Z" fill="{LIP}" opacity=".85"/>
<path d="M160 351 Q181 359 200 358 Q220 359 241 349" fill="none" stroke="#5e2b22" stroke-width="3.2" stroke-linecap="round"/>
<path d="M184 366 Q200 371 216 365" fill="none" stroke="{LIP_HI}" stroke-width="4" stroke-linecap="round" opacity=".6"/>
<path d="M156 347 Q159 352 162 354 M244 345 Q242 350 239 352" stroke="{SK_SH}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>''',
    'happy': f'''<path d="M156 344 Q200 356 244 342 Q236 384 200 388 Q164 384 156 344Z" fill="#4a1a1d"/>
<path d="M162 347 Q200 358 238 345 L235 358 Q200 368 165 360Z" fill="#fbf8f4"/>
<path d="M178 375 Q200 366 222 375 Q212 385 200 386 Q188 385 178 375Z" fill="#c25a5e"/>
<path d="M156 344 Q200 356 244 342" fill="none" stroke="#5e2b22" stroke-width="3.4" stroke-linecap="round"/>
<path d="M168 384 Q200 396 232 383" fill="none" stroke="{LIP}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path d="M150 338 Q151 348 157 352 M250 336 Q249 346 243 350" stroke="{SK_SH}" stroke-width="3" fill="none" stroke-linecap="round"/>''',
    'worried': f'''<path d="M166 362 Q178 349 194 353 Q208 357 220 351 Q228 349 236 356 Q222 364 200 362 Q182 361 166 362Z" fill="{LIP}"/>
<path d="M164 361 Q178 350 194 354 Q210 358 222 351 Q230 349 238 357" fill="none" stroke="#5e2b22" stroke-width="3.2" stroke-linecap="round"/>''',
    'annoyed': f'''<path d="M166 357 L232 351 Q224 366 200 367 Q176 367 166 357Z" fill="{LIP}"/>
<path d="M164 357 L234 350" fill="none" stroke="#5e2b22" stroke-width="3.6" stroke-linecap="round"/>
<path d="M234 350 Q240 347 242 341" fill="none" stroke="#5e2b22" stroke-width="2.4" stroke-linecap="round"/>''',
    'surprised': f'''<ellipse cx="200" cy="364" rx="17" ry="22" fill="#4a1a1d"/>
<ellipse cx="200" cy="376" rx="10" ry="7" fill="#c25a5e"/>
<ellipse cx="200" cy="364" rx="19" ry="24" fill="none" stroke="{LIP}" stroke-width="6"/>''',
    'sad': f'''<path d="M166 366 Q200 348 234 366 Q222 372 200 370 Q178 372 166 366Z" fill="{LIP}"/>
<path d="M164 367 Q200 349 236 367" fill="none" stroke="#5e2b22" stroke-width="3.2" stroke-linecap="round"/>''',
    'thinking': f'''<path d="M178 360 Q206 362 236 348 Q232 366 208 370 Q188 370 178 360Z" fill="{LIP}"/>
<path d="M176 360 Q206 362 238 347" fill="none" stroke="#5e2b22" stroke-width="3.2" stroke-linecap="round"/>''',
    'embarrassed': f'''<path d="M164 357 Q172 366 182 358 Q192 350 202 358 Q212 366 222 358 Q230 352 236 356 Q220 368 200 368 Q180 368 164 357Z" fill="{LIP}"/>
<path d="M162 356 Q172 366 182 358 Q192 350 202 358 Q212 366 222 358 Q230 351 238 355" fill="none" stroke="#5e2b22" stroke-width="3.2" stroke-linecap="round"/>''',
}

FACE_PATH = 'M120 226 C118 166 152 128 200 128 C248 128 282 166 280 226 C281 286 275 326 259 356 C245 383 224 401 200 403 C176 401 155 383 141 356 C125 326 119 286 120 226Z'


def brow(side, di, do, arch):
    """side -1 = viewer's left. Tapered, slightly bushy brow with hair strokes."""
    xi, xo, base = (185, 128, 230) if side < 0 else (215, 272, 230)
    yi, yo = base + di, base + do + 4
    xm, ym = (xi + xo) / 2, (yi + yo) / 2 - arch - 4
    out = [f'<path d="M{xi} {yi + 9} Q{xi} {yi - 2} {xi - 6 * side * -1} {yi - 3} Q{xm} {ym - 4} {xo} {yo} Q{xm} {ym + 9} {xi} {yi + 11}Z" fill="{HR}"/>']
    for k in range(9):
        t = k / 8
        x = xi + (xo - xi) * t
        y = yi + (yo - yi) * t - arch * 4 * t * (1 - t) + 2
        out.append(f'<path d="M{x:.1f} {y + 5:.1f} l{-side * -1 * 0 + (-6 if side < 0 else 6) * .9:.1f} {-6:.1f}" stroke="{HR_HI}" stroke-width="1" opacity=".35"/>')
    return ''.join(out)


def eye(P, side, open_, lower, idx, idy):
    cx, cy = (161, 264) if side < 0 else (239, 264)
    s = side  # mirror so the outer corner is on the outside
    def X(dx): return cx + dx * (-1 if s < 0 else 1)
    top = 11 * open_
    almond = (f'M{X(-21)} {cy + 2} C{X(-11)} {cy - top} {X(10)} {cy - top - 1} {X(22)} {cy - 1} '
              f'C{X(12)} {cy + 9} {X(-10)} {cy + 10} {X(-21)} {cy + 2}Z')
    cid = f'{P}e{"L" if s < 0 else "R"}'
    ix, iy = cx + idx, cy + 1 + idy
    r = 9.6 if open_ < 1.2 else 8
    o = [f'<clipPath id="{cid}"><path d="{almond}"/></clipPath>',
         f'<path d="{almond}" fill="#f3eee9"/>',
         f'<g clip-path="url(#{cid})">',
         f'<circle cx="{ix}" cy="{iy}" r="{r}" fill="url(#{P}iris)"/>',
         f'<circle cx="{ix}" cy="{iy}" r="{r}" fill="none" stroke="#1d0f09" stroke-width="2"/>',
         f'<circle cx="{ix}" cy="{iy}" r="{r * .44}" fill="#0b0504"/>',
         f'<circle cx="{ix + 3}" cy="{iy - 3.5}" r="2.6" fill="#fff"/>',
         f'<circle cx="{ix - 4}" cy="{iy + 5}" r="1.5" fill="#fff" opacity=".7"/>',
         f'<path d="M{cx - 30} {cy - 24} L{cx + 30} {cy - 24} L{cx + 30} {cy - 2} Q{cx} {cy - top + 9} {cx - 30} {cy - 2}Z" fill="#3a1a10" opacity=".22" filter="url(#{P}b2)"/>']
    if lower:
        ly = cy + 12 - 16 * lower
        o.append(f'<path d="M{cx - 30} {cy + 20} L{cx - 30} {cy + 4} Q{cx} {ly} {cx + 30} {cy + 2} L{cx + 30} {cy + 20}Z" fill="{SK}"/>')
    o.append('</g>')
    # upper lid line, thicker at the outer corner, with lashes
    o.append(f'<path d="M{X(-21)} {cy + 2} C{X(-11)} {cy - top - 1} {X(10)} {cy - top - 2} {X(22)} {cy - 1}" '
             f'fill="none" stroke="#1c0f0a" stroke-width="3.6" stroke-linecap="round"/>')
    o.append(f'<path d="M{X(-16)} {cy + 7} C{X(-6)} {cy + 11} {X(8)} {cy + 11} {X(19)} {cy + 3}" fill="none" stroke="#5a3324" stroke-width="1.4" opacity=".5"/>')
    # lid crease + soft socket shadow + under-eye
    o.append(f'<path d="M{X(-17)} {cy - top - 4} C{X(-5)} {cy - top - 11} {X(10)} {cy - top - 10} {X(21)} {cy - top - 1}" fill="none" stroke="{SK_DP}" stroke-width="1.8" opacity=".5"/>')
    o.append(f'<path d="M{X(-24)} {cy - top - 8} C{X(-6)} {cy - top - 18} {X(14)} {cy - top - 16} {X(28)} {cy - 4}" fill="none" stroke="{SK_SH}" stroke-width="8" opacity=".35" filter="url(#{P}b4)"/>')
    o.append(f'<path d="M{X(-18)} {cy + 15} Q{cx} {cy + 24} {X(20)} {cy + 12}" fill="none" stroke="{SK_SH}" stroke-width="3" opacity=".3" filter="url(#{P}b2)"/>')
    if lower:
        o.append(f'<path d="M{X(-18)} {cy + 14 - 16 * lower} Q{cx} {cy + 6 - 16 * lower} {X(20)} {cy + 12 - 16 * lower}" fill="none" stroke="{SK_SH}" stroke-width="2" opacity=".6"/>')
    return ''.join(o)


def head(P, ex):
    f = FACE[ex]
    op, lo, idx, idy = f['eye']
    (b1, b2) = f['brow']
    sweat = ('<path d="M300 196 q-12 22 0 30 q12 -8 0 -30z" fill="#cfeaf7" stroke="#86bcd6" stroke-width="2"/>'
             if ex == 'embarrassed' else '')
    return f'''
<g id="{P}head">
<!-- hair behind the head -->
<path d="M112 250 C96 200 100 140 140 106 C180 80 236 78 276 104 C314 132 312 200 292 250 L280 236 L122 236Z" fill="{HR_D}"/>
<!-- ears -->
<path d="M124 262 C102 250 94 284 106 308 C112 322 124 324 130 312Z" fill="{SK}"/>
<path d="M120 274 C110 272 106 290 114 302" fill="none" stroke="{SK_DP}" stroke-width="3" opacity=".6"/>
<path d="M276 262 C298 250 306 284 294 308 C288 322 276 324 270 312Z" fill="{SK}"/>
<path d="M280 274 C290 272 294 290 286 302" fill="none" stroke="{SK_DP}" stroke-width="3" opacity=".6"/>
<!-- face base and soft painted shading -->
<path d="{FACE_PATH}" fill="{SK}"/>
<g clip-path="url(#{P}face)">
 <path d="M100 150 C118 250 120 330 170 410 L90 420Z" fill="{SK_SH}" opacity=".75" filter="url(#{P}b8)"/>
 <path d="M300 150 C286 250 282 330 236 410 L310 420Z" fill="{SK_SH}" opacity=".5" filter="url(#{P}b8)"/>
 <path d="M110 170 Q200 205 290 170 L290 120 L110 120Z" fill="{SK_DP}" opacity=".45" filter="url(#{P}b8)"/>
 <ellipse cx="200" cy="198" rx="58" ry="16" fill="{SK_HI}" opacity=".55" filter="url(#{P}b8)"/>
 <ellipse cx="148" cy="306" rx="22" ry="14" fill="{SK_HI}" opacity=".35" filter="url(#{P}b8)"/>
 <ellipse cx="254" cy="306" rx="20" ry="13" fill="{SK_HI}" opacity=".3" filter="url(#{P}b8)"/>
 <ellipse cx="200" cy="392" rx="30" ry="10" fill="{SK_HI}" opacity=".35" filter="url(#{P}b4)"/>
 <path d="M150 380 Q200 420 250 380" fill="none" stroke="{SK_DP}" stroke-width="10" opacity=".25" filter="url(#{P}b4)"/>
 <ellipse cx="148" cy="318" rx="22" ry="11" fill="#d9645e" opacity="{f["blush"]}" filter="url(#{P}b8)"/>
 <ellipse cx="252" cy="318" rx="22" ry="11" fill="#d9645e" opacity="{f["blush"]}" filter="url(#{P}b8)"/>
</g>
{brow(-1, *b1)}{brow(1, *b2)}
{eye(P, -1, op, lo, idx, idy)}{eye(P, 1, op, lo, idx, idy)}
<!-- nose -->
<path d="M186 246 C184 270 182 292 180 312" fill="none" stroke="{SK_SH}" stroke-width="7" opacity=".55" filter="url(#{P}b4)"/>
<path d="M208 250 C210 272 214 296 218 310" fill="none" stroke="{SK_HI}" stroke-width="6" opacity=".55" filter="url(#{P}b4)"/>
<ellipse cx="204" cy="314" rx="11" ry="9" fill="{SK_HI}" opacity=".7" filter="url(#{P}b2)"/>
<path d="M176 318 C170 326 176 333 185 331 M224 318 C230 326 224 333 215 331" fill="none" stroke="{SK_DP}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
<path d="M186 333 Q200 338 214 333" fill="none" stroke="{SK_DP}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<path d="M178 336 Q200 346 222 336" fill="none" stroke="{SK_SH}" stroke-width="8" opacity=".45" filter="url(#{P}b4)"/>
<g transform="translate(200 356) scale(.82 .8) translate(-200 -356)">{MOUTH[f["mouth"]]}</g>
{sweat}
<!-- hair: thick wavy top swept up and right, a lock falling on the forehead -->
<path d="M122 246 C106 204 108 156 132 124 C134 98 160 72 196 70 C216 62 246 62 266 72 C292 72 314 94 306 122 C318 146 306 186 292 214 C288 228 284 238 280 248 C276 230 268 212 256 198 C236 192 222 180 214 166 C196 182 172 192 152 198 C142 210 134 226 130 248Z" fill="url(#{P}hair)"/>
<path d="M132 132 C150 96 196 80 230 92 C206 96 186 110 178 128 C164 124 148 126 132 132Z" fill="{HR}"/>
<path d="M198 82 C238 68 288 82 300 118 C280 100 254 96 238 102 C228 94 214 88 198 82Z" fill="#221d26"/>
<path d="M282 94 C302 86 318 98 314 116 C306 106 296 102 288 104Z" fill="{HR}"/>
<path d="M116 170 C112 140 126 116 150 104 C138 124 132 146 132 168Z" fill="{HR}"/>
<path d="M240 112 C272 122 294 152 292 204 C284 174 268 152 248 140Z" fill="{HR_D}"/>
<path d="M178 148 C158 160 148 182 154 208 C160 192 172 180 190 172 C186 164 182 156 178 148Z" fill="{HR}"/>
<path d="M150 160 C164 150 178 146 188 150" fill="none" stroke="{HR_D}" stroke-width="5" stroke-linecap="round"/>
<path d="M144 118 C172 92 222 86 262 102 C288 114 300 140 298 168" fill="none" stroke="{HR_HI}" stroke-width="6" opacity=".5" stroke-linecap="round" filter="url(#{P}b2)"/>
<path d="M146 134 C176 108 214 102 250 114 M160 152 C188 132 226 126 262 138 M126 176 C136 150 152 134 176 124 M232 84 C258 88 282 106 292 134 M264 150 C280 168 288 188 290 214 M122 208 C118 188 122 168 132 150 M178 98 C198 86 224 84 246 90 M160 176 C164 166 172 160 182 158 M196 116 C222 108 248 112 270 126"
 fill="none" stroke="{HR_HI}" stroke-width="2" opacity=".5" stroke-linecap="round"/>
<path d="M140 100 C150 90 164 84 178 82 M288 100 C296 96 304 98 308 106" fill="none" stroke="#2c2733" stroke-width="3" stroke-linecap="round"/>
<path d="M121 238 Q119 258 122 270 Q126 264 128 248 L130 236Z M279 238 Q281 258 278 270 Q274 264 272 248 L270 236Z" fill="{HR}" opacity=".85"/>
<!-- wavy volume on top -->
<path d="M150 100 C154 78 178 66 204 68 C194 74 188 82 188 92 C178 88 162 90 150 100Z" fill="#221d26"/>
<path d="M268 72 C294 68 316 84 316 108 C306 96 292 88 278 90Z" fill="#221d26"/>
<path d="M118 196 C108 172 112 148 126 132 C124 152 128 170 136 184Z" fill="#221d26"/>
<path d="M298 188 C310 166 312 140 302 122 C300 142 296 160 288 176Z" fill="{HR}"/>
<path d="M276 76 C290 70 302 80 306 94 M120 160 C118 148 122 138 130 130"
 fill="none" stroke="{HR_HI}" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>
</g>'''


def defs(P):
    blur = ''.join(f'<filter id="{P}b{n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{n}"/></filter>' for n in (2, 4, 8))
    return f'''<defs>{blur}
<clipPath id="{P}face"><path d="{FACE_PATH}"/></clipPath>
<radialGradient id="{P}iris" cx=".5" cy=".38" r=".62"><stop offset="0" stop-color="#9a6438"/><stop offset=".55" stop-color="#5c3418"/><stop offset="1" stop-color="#25120a"/></radialGradient>
<linearGradient id="{P}hair" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#2a2630"/><stop offset=".45" stop-color="{HR}"/><stop offset="1" stop-color="{HR_D}"/></linearGradient>
<linearGradient id="{P}neck" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{SK_SH}"/><stop offset=".55" stop-color="{SK}"/><stop offset="1" stop-color="{SK_SH}"/></linearGradient>
<linearGradient id="{P}pant" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{PANT_D}"/><stop offset=".45" stop-color="{PANT}"/><stop offset="1" stop-color="{PANT_D}"/></linearGradient>
<linearGradient id="{P}arm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{SK_SH}"/><stop offset=".6" stop-color="{SK}"/><stop offset="1" stop-color="{SK_SH}"/></linearGradient>
</defs>'''


def body(P):
    L = SHIRT_LN
    return f'''
<ellipse cx="120" cy="604" rx="58" ry="6" fill="#000" opacity=".2"/>
<!-- trousers -->
<path d="M84 330 L156 330 L158 360 L152 584 L124 584 L121 380 L119 380 L116 584 L88 584 L82 360Z" fill="url(#{P}pant)"/>
<path d="M100 380 L100 580 M140 380 L140 580" stroke="{PANT_D}" stroke-width="1.4" opacity=".8"/>
<path d="M120 336 L120 382" stroke="{PANT_D}" stroke-width="1.6"/>
<path d="M94 470 Q102 476 112 470 M128 476 Q138 482 148 476" stroke="#3d4760" stroke-width="1.4" fill="none" opacity=".8"/>
<path d="M88 566 Q102 572 116 566 M124 566 Q138 572 152 566" stroke="#3d4760" stroke-width="1.6" fill="none"/>
<!-- shoes -->
<path d="M87 580 L117 580 L118 594 Q117 601 108 601 L80 601 Q74 598 76 591 Q79 583 87 580Z" fill="#5b3a26"/>
<path d="M75 594 L118 594 L118 601 L80 602 Q74 600 75 594Z" fill="#efe9de"/>
<path d="M90 584 L108 584" stroke="#8a6248" stroke-width="1.5"/>
<path d="M123 580 L153 580 Q161 583 164 591 Q166 598 160 601 L132 601 Q122 601 122 594Z" fill="#5b3a26"/>
<path d="M122 594 L165 594 Q166 600 160 602 L122 601Z" fill="#efe9de"/>
<path d="M132 584 L150 584" stroke="#8a6248" stroke-width="1.5"/>
<!-- neck -->
<path d="M106 118 L104 160 Q120 172 136 160 L134 118Z" fill="url(#{P}neck)"/>
<path d="M104 128 Q120 150 136 128 L136 146 Q120 160 104 146Z" fill="{SK_DP}" opacity=".45" filter="url(#{P}b2)"/>
<!-- grey tee -->
<path d="M92 160 Q120 170 148 160 L152 336 L88 336Z" fill="{TEE}"/>
<path d="M103 158 Q120 176 137 158" fill="none" stroke="{TEE_SH}" stroke-width="4"/>
<path d="M104 200 Q110 260 106 330 M134 210 Q130 270 136 332" stroke="{TEE_SH}" stroke-width="3" opacity=".5" fill="none" filter="url(#{P}b2)"/>
<!-- open white shirt -->
<path d="M100 154 L70 166 Q60 172 60 190 L64 260 L66 344 Q82 350 102 346 L104 250 L106 196Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M140 154 L170 166 Q180 172 180 190 L176 260 L174 344 Q158 350 138 346 L136 250 L134 196Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M68 200 Q80 250 74 340 M92 220 Q96 280 90 344 M172 200 Q160 250 166 340" stroke="{SHIRT_SH}" stroke-width="5" opacity=".7" fill="none" filter="url(#{P}b2)"/>
<path d="M96 200 L98 344 M144 200 L142 344" stroke="{L}" stroke-width="1"/>
<circle cx="100" cy="236" r="2.3" fill="#e2e4e8" stroke="{L}" stroke-width=".8"/><circle cx="100" cy="280" r="2.3" fill="#e2e4e8" stroke="{L}" stroke-width=".8"/><circle cx="100" cy="324" r="2.3" fill="#e2e4e8" stroke="{L}" stroke-width=".8"/>
<path d="M150 236 L168 234 L169 262 L151 264Z" fill="none" stroke="{L}" stroke-width="1"/>
<!-- collar -->
<path d="M102 146 Q96 152 88 168 L100 198 L106 172 L106 154Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M138 146 Q144 152 152 168 L140 198 L134 172 L134 154Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M90 170 L100 194 M150 170 L140 194" stroke="{SHIRT_SH}" stroke-width="3" opacity=".8" filter="url(#{P}b2)"/>
<!-- sleeves and hands -->
<path d="M70 166 Q56 172 54 200 L48 300 L68 304 L74 240 L78 196Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M58 210 Q56 250 54 290" stroke="{SHIRT_SH}" stroke-width="5" opacity=".7" fill="none" filter="url(#{P}b2)"/>
<path d="M47 292 L69 296 L68 312 L46 308Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M48 308 L46 340 Q47 354 56 358 Q66 358 68 346 L67 311Z" fill="url(#{P}arm)"/>
<path d="M52 344 Q54 352 60 354 M57 346 Q60 352 65 351" stroke="{SK_DP}" stroke-width="1.2" fill="none"/>
<path d="M170 166 Q184 172 186 200 L192 300 L172 304 L166 240 L162 196Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M182 210 Q184 250 186 290" stroke="{SHIRT_SH}" stroke-width="5" opacity=".7" fill="none" filter="url(#{P}b2)"/>
<path d="M193 292 L171 296 L172 312 L194 308Z" fill="{SHIRT}" stroke="{L}" stroke-width="1.2"/>
<path d="M192 308 L194 340 Q193 354 184 358 Q174 358 172 346 L173 311Z" fill="url(#{P}arm)"/>
<path d="M188 344 Q186 352 180 354 M183 346 Q180 352 175 351" stroke="{SK_DP}" stroke-width="1.2" fill="none"/>
'''


def svg(ex):
    P = f'aa{ex[:3]}'
    s = .24  # head space 400 wide -> 96px; chin (local y 403) lands at y 141, on the neck
    tx, ty = 120 - 200 * s, 141 - 403 * s
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 612" width="240" height="612">{defs(P)}{body(P)}'
            f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s})">{head(P, ex)}</g></svg>')


def main(out):
    d = os.path.join(out, 'aarav'); os.makedirs(d, exist_ok=True)
    for ex in EXPRESSIONS:
        open(os.path.join(d, f'{ex}.svg'), 'w').write(svg(ex))
    json.dump({'speaker': 'AARAV', 'name': 'Aarav', 'color': '#4a5a78',
               'bio': 'Classmate. Calm, careful, reads the fine print before anyone else does.',
               'poke': 'Ek minute. Terms padhe?',
               'art': {ex: f'{ex}.svg' for ex in EXPRESSIONS}},
              open(os.path.join(d, 'character.json'), 'w'), ensure_ascii=False, indent=1)
    cells = ''.join(f'<figure><div class="hd">{svg(ex)}</div><figcaption>{ex}</figcaption></figure>' for ex in EXPRESSIONS)
    open(os.path.join(out, 'preview.html'), 'w').write(f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Aarav v0</title>
<style>body{{margin:0;font:14px system-ui;background:#efe9df;color:#2b2420;padding:24px}}h1{{font-size:20px;margin:0 0 4px}}p{{margin:0 0 16px;color:#6b5f55}}
.row{{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}}.full{{background:linear-gradient(#dfe9ef,#d9b46a);border-radius:12px;padding:12px}}.full svg{{height:600px;width:auto;display:block}}
.big{{background:linear-gradient(#dfe9ef,#d9b46a);border-radius:12px;width:420px;height:600px;overflow:hidden}}.big svg{{width:1260px;height:auto;margin:-170px 0 0 -420px;display:block}}
.grid{{display:grid;grid-template-columns:repeat(4,168px);gap:10px}}figure{{margin:0;background:#fff;border-radius:10px;padding:6px;text-align:center}}
.hd{{width:156px;height:156px;overflow:hidden;margin:auto;border-radius:8px;background:#f4efe7}}.hd svg{{width:380px;height:auto;margin:-64px 0 0 -112px;display:block}}figcaption{{font-size:12px;color:#6b5f55;padding-top:4px}}</style></head>
<body><h1>Aarav, v0</h1><p>Full body, a close-up at 3x, and the 8 expressions. Pure SVG, 240x612 per expression, drop-in for engine/characters/aarav/.</p>
<div class="row"><div class="full">{svg("neutral")}</div><div class="big">{svg("neutral")}</div><div class="grid">{cells}</div></div></body></html>''')


if __name__ == '__main__':
    main(sys.argv[1])
