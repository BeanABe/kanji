// Mascot của app: chú tanuki trưởng ga. Các phần cử động được đặt class, chuyển động nằm trong css/app.css.
const HEAD = `<g class="nod" style="transform-origin:120px 158px">
<g class="ear" style="transform-origin:66px 74px"><circle cx="58" cy="62" r="22" fill="#4a382d"/><circle cx="60" cy="65" r="11" fill="#d9a98a"/></g><circle cx="182" cy="62" r="22" fill="#4a382d"/><circle cx="180" cy="65" r="11" fill="#d9a98a"/>
<path d="M120 48C168 48 200 74 202 108C203 118 212 122 210 128C207 136 196 134 192 139C178 158 150 166 120 166C90 166 62 158 48 139C44 134 33 136 30 128C28 122 37 118 38 108C40 74 72 48 120 48Z" fill="#a07a5b"/>
<path d="M54 122C66 150 92 160 120 160C148 160 174 150 186 122C168 112 150 118 120 104C90 118 72 112 54 122Z" fill="#f8ead8"/>
<ellipse cx="86" cy="107" rx="28" ry="20" fill="#4a382d" transform="rotate(-20 86 107)"/><ellipse cx="154" cy="107" rx="28" ry="20" fill="#4a382d" transform="rotate(20 154 107)"/>
<g class="blink" style="transform-origin:120px 105px"><circle cx="90" cy="105" r="12.5" fill="#fff"/><circle cx="150" cy="105" r="12.5" fill="#fff"/><circle cx="92" cy="106" r="9" fill="#17212f"/><circle cx="148" cy="106" r="9" fill="#17212f"/><circle cx="95.5" cy="102" r="3.2" fill="#fff"/><circle cx="151.5" cy="102" r="3.2" fill="#fff"/></g>
<ellipse cx="62" cy="131" rx="11" ry="7" fill="#f2a08c"/><ellipse cx="178" cy="131" rx="11" ry="7" fill="#f2a08c"/>
<path d="M104 133Q120 156 136 133Q120 140 104 133Z" fill="#b4372f"/><path d="M104 133Q112 139 120 132Q128 139 136 133" fill="none" stroke="#17212f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M108 120Q120 113 132 120Q129 131 120 131Q111 131 108 120Z" fill="#17212f"/><ellipse cx="116" cy="120.5" rx="3.5" ry="2" fill="#8a97a8"/>
<path d="M66 64C64 30 92 14 120 14C148 14 176 30 174 64C140 50 100 50 66 64Z" fill="#1557d0"/><path d="M64 70C64 62 66 56 67 53C100 40 140 40 173 53C174 56 176 62 176 70C142 56 98 56 64 70Z" fill="#ffc72c"/><path d="M62 72C96 54 144 54 178 72C170 82 148 70 120 70C92 70 70 82 62 72Z" fill="#17212f"/>
<circle cx="120" cy="35" r="13" fill="#fff" stroke="#17212f" stroke-width="3.5"/><text x="120" y="41" text-anchor="middle" font-size="16" fill="#17212f" lang="ja" font-weight="700">字</text>
</g>`;
/** Cả người: tay cầm bút chì, tay vẫy. */
export const tanuki = () => `<svg viewBox="0 0 250 286" role="img" aria-label="Tanuki trưởng ga đang vẫy tay chào" class="bud">
<ellipse cx="122" cy="276" rx="84" ry="9" fill="#0b1f4d" opacity=".25"/>
<g class="wag" style="transform-origin:160px 250px"><path d="M156 254C190 266 236 250 238 206C239 184 220 174 206 186C192 198 196 220 160 222Z" fill="#a07a5b"/><path d="M206 186C220 174 239 184 238 206C237.5 213 236 219 233.5 224C222 220 208 210 200 197C201 193 203 189 206 186Z" fill="#4a382d"/></g>
<g class="breathe" style="transform-origin:122px 272px">
<path d="M120 142C168 142 186 184 186 220C186 256 158 272 120 272C82 272 54 256 54 220C54 184 72 142 120 142Z" fill="#a07a5b"/><path d="M120 168C150 168 162 196 162 222C162 250 144 264 120 264C96 264 78 250 78 222C78 196 90 168 120 168Z" fill="#f8ead8"/>
<ellipse cx="90" cy="268" rx="25" ry="12" fill="#4a382d"/><ellipse cx="150" cy="268" rx="25" ry="12" fill="#4a382d"/>
<g transform="translate(-9 4) rotate(-18 62 196)"><path d="M53 130H71V214L62 232L53 214Z" fill="#ffc72c"/><path d="M62 130H71V214L62 232Z" fill="#e0a500"/><path d="M53 214L62 232L71 214Z" fill="#f8ead8"/><path d="M58.5 225L62 232L65.5 225Z" fill="#17212f"/><rect x="53" y="118" width="18" height="14" rx="4" fill="#f2a08c"/></g>
<path d="M76 172C56 176 42 188 44 202C46 212 60 212 68 204C78 194 88 188 92 184Z" fill="#4a382d"/>
<path d="M84 160Q120 182 156 160L150 178Q120 192 90 178Z" fill="#1557d0"/><path d="M112 178L128 178L133 206L120 214L107 206Z" fill="#1557d0"/><circle cx="120" cy="181" r="7" fill="#ffc72c"/>
</g>
<g class="wave" style="transform-origin:166px 186px"><path d="M160 196C176 196 204 178 214 152C219 138 204 130 196 142C188 156 174 166 158 170Z" fill="#4a382d"/><circle cx="206" cy="145" r="7" fill="#d9a98a"/></g>
${HEAD}
</svg>`;
/** Chỉ khuôn mặt, dùng làm biểu tượng. */
export const face = () => `<svg viewBox="22 8 196 164" aria-hidden="true">${HEAD}</svg>`;
