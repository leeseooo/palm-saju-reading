interface PalmLineArtProps {
  compact?: boolean
}

function PalmLineArt({ compact = false }: PalmLineArtProps) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] rounded-2xl border border-ink/10 bg-paper/70 p-5">
      <svg
        viewBox="0 0 360 450"
        role="img"
        aria-label="생명선, 두뇌선, 감정선, 운명선이 표시된 미니멀 손금 라인 아트"
        className="h-full w-full text-ink"
      >
        <path
          d="M171 390 C135 356 111 310 103 254 C96 209 94 162 94 111 C94 88 108 84 116 102 C126 124 131 160 137 183 C138 137 139 91 142 56 C145 34 163 34 166 58 C170 91 168 139 171 178 C176 132 181 82 188 45 C192 23 211 27 211 51 C211 89 204 136 205 179 C216 140 227 98 239 70 C248 49 264 57 260 79 C253 121 240 158 235 196 C251 169 270 143 289 125 C305 110 318 124 307 143 C288 176 265 208 256 246 C247 284 239 322 219 354 C207 374 192 389 171 390 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M119 251 C139 218 158 206 190 210 C223 214 243 226 268 214" fill="none" stroke="#15120e" strokeWidth="2" strokeLinecap="round" />
        <path d="M119 286 C151 270 188 266 229 281" fill="none" stroke="#15120e" strokeWidth="2" strokeLinecap="round" />
        <path d="M153 343 C119 297 118 236 145 202" fill="none" stroke="#15120e" strokeWidth="2" strokeLinecap="round" />
        <path d="M199 352 C197 307 198 260 205 220" fill="none" stroke="#b08a3c" strokeWidth="2.4" strokeLinecap="round" />
        <g className="font-sans text-[14px] fill-ink">
          <text x="258" y="202">감정선</text>
          <text x="235" y="291">두뇌선</text>
          <text x="78" y="331">생명선</text>
          <text x="211" y="343" fill="#8b681f">운명선</text>
        </g>
        {!compact ? (
          <g fill="none" stroke="#b08a3c" strokeWidth="1" opacity="0.75">
            <circle cx="72" cy="72" r="28" />
            <path d="M72 44 A28 28 0 0 1 72 100 A14 14 0 0 0 72 44Z" />
            <circle cx="72" cy="58" r="3" fill="#b08a3c" stroke="none" />
            <circle cx="72" cy="86" r="3" fill="#15120e" stroke="none" />
          </g>
        ) : null}
      </svg>
    </div>
  )
}

export default PalmLineArt
