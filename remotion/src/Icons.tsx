import React from 'react';
// Bespoke locally-designed 3D icons: layered extrusion, bevel gradients, specular sweep, contact shadow.
const Defs=({id,a,b}:{id:string;a:string;b:string})=><defs>
<linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".28" stopColor={a}/><stop offset=".72" stopColor={b}/><stop offset="1" stopColor="#062b33"/></linearGradient>
<linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8ffff"/><stop offset=".5" stopColor={a}/><stop offset="1" stopColor="#04222b"/></linearGradient>
<radialGradient id={`${id}-glow`}><stop offset="0" stopColor={a} stopOpacity=".85"/><stop offset="1" stopColor={a} stopOpacity="0"/></radialGradient>
<filter id={`${id}-blur`}><feGaussianBlur stdDeviation="10"/></filter></defs>;
const Wrap=({children,glow}:{children:React.ReactNode;glow:string})=><svg viewBox="0 0 400 400" width="100%" height="100%"><ellipse cx="200" cy="352" rx="128" ry="24" fill="#000" opacity=".45"/><circle cx="200" cy="195" r="178" fill={glow} opacity=".35"/><circle cx="200" cy="195" r="168" fill="none" stroke="#ffffff" strokeOpacity=".28" strokeWidth="2"/><circle cx="200" cy="195" r="150" fill="none" stroke={glow} strokeOpacity=".55" strokeWidth="3" strokeDasharray="8 14"/>{children}</svg>;
export const Shield3D=({a='#1ad1c5',b='#0b6f78'}:{a?:string;b?:string})=><Wrap glow={a}><Defs id="sh" a={a} b={b}/>
{[26,20,14,8].map(d=><path key={d} transform={`translate(${d} ${d})`} d="M200 48 L312 92 V190 C312 268 264 322 200 352 C136 322 88 268 88 190 V92 Z" fill="#03242d" opacity=".85"/>)}
<path d="M200 48 L312 92 V190 C312 268 264 322 200 352 C136 322 88 268 88 190 V92 Z" fill="url(#sh-face)" stroke="url(#sh-edge)" strokeWidth="7"/>
<path d="M200 76 L282 108 V188 C282 248 248 292 200 318 C152 292 118 248 118 188 V108 Z" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="5"/>
<path d="M150 198 L188 238 L258 148" fill="none" stroke="#fff" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/><path d="M150 198 L188 238 L258 148" fill="none" stroke="#06333d" strokeOpacity=".28" strokeWidth="8" strokeLinecap="round" transform="translate(0 8)"/>
<path d="M112 92 L200 58 L190 330 C140 300 112 252 112 190 Z" fill="#fff" opacity=".20"/></Wrap>;
export const Lock3D=({a='#f6c453',b='#9a5b12'}:{a?:string;b?:string})=><Wrap glow={a}><Defs id="lk" a={a} b={b}/>
<path d="M132 178 V126 C132 76 168 48 200 48 C232 48 268 76 268 126 V178" fill="none" stroke="#3a2405" strokeWidth="48" transform="translate(14 14)"/>
<path d="M132 178 V126 C132 76 168 48 200 48 C232 48 268 76 268 126 V178" fill="none" stroke="url(#lk-edge)" strokeWidth="42" strokeLinecap="round"/>
{[24,16,8].map(d=><rect key={d} x={82+d} y={168+d} width="236" height="168" rx="42" fill="#2c1c04"/>)}
<rect x="82" y="168" width="236" height="168" rx="42" fill="url(#lk-face)" stroke="#fff2c4" strokeWidth="6"/>
<circle cx="200" cy="238" r="34" fill="#2c1c04"/><rect x="188" y="238" width="24" height="58" rx="12" fill="#2c1c04"/>
<path d="M104 190 H296" stroke="#fff" strokeOpacity=".65" strokeWidth="8" strokeLinecap="round"/><circle cx="200" cy="238" r="48" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4"/></Wrap>;
export const Finger3D=({a='#8b7cff',b='#3d2a9e'}:{a?:string;b?:string})=><Wrap glow={a}><Defs id="fp" a={a} b={b}/>
{[0,1,2,3,4,5].map(i=>{const r=132-i*19;return <path key={i} d={`M ${200-r} 318 V ${205} A ${r} ${r} 0 0 1 ${200+r} 205 V ${318-i*8}`} fill="none" stroke={i%2?'#ffffff':`url(#fp-face)`} strokeWidth={13-i} strokeLinecap="round" opacity={1-i*.07} transform={`translate(${i*2} ${i*3})`}/>})}
<path d="M200 150 V318" stroke="#fff" strokeWidth="14" strokeLinecap="round"/><circle cx="200" cy="205" r="24" fill="#fff"/><circle cx="200" cy="205" r="12" fill={b}/>
<path d="M92 318 H308" stroke={a} strokeWidth="10" strokeLinecap="round"/><path d="M120 92 L176 330" stroke="#fff" strokeOpacity=".22" strokeWidth="34"/></Wrap>;
export const Eye3D=({a='#ff5d73',b='#7c1230'}:{a?:string;b?:string})=><Wrap glow={a}><Defs id="ey" a={a} b={b}/>
{[24,16,8].map(d=><path key={d} transform={`translate(${d} ${d})`} d="M42 200 C105 104 160 66 200 66 C240 66 295 104 358 200 C295 296 240 334 200 334 C160 334 105 296 42 200Z" fill="#2b0712"/>)}
<path d="M42 200 C105 104 160 66 200 66 C240 66 295 104 358 200 C295 296 240 334 200 334 C160 334 105 296 42 200Z" fill="url(#ey-face)" stroke="#ffd7de" strokeWidth="7"/>
<circle cx="200" cy="200" r="86" fill="#fff"/><circle cx="200" cy="200" r="64" fill="url(#ey-face)"/><circle cx="200" cy="200" r="30" fill="#16040a"/><circle cx="178" cy="174" r="15" fill="#fff"/>
<path d="M76 168 C130 104 176 88 226 88" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="10" strokeLinecap="round"/></Wrap>;
