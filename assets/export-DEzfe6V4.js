import{J as Ue,X as sr,H as mn,l as xe,G as xn,R as ee,Z as vn,o as Le,u as Xt,Y as ar,_ as lr,h as St,P as cr,j as ur,i as hr,D as fr,k as bn,m as Mt,n as dr,$ as pr,c as gr,b as mr,Q as ne,S as xr,B as vr,O as br,M as yr,a as wr,W as Sr,C as Mr,A as _r}from"./transitions-CY3d_sbH.js";import{w as xt,c as vt,e as ot,B as tt,A as le,a as Zt,g as kr,b as Cr}from"./AdvancedBloomFilter-D1WKCWPO.js";import{b as He}from"./palette-auto-aJm5Nwal.js";import{I as ut,L as dt,N as pt,K as Tr,a3 as Fr,aa as Ar,d as Ct,h as ve,D as Jt,n as Ne,R as re,b as lt,C as ft,M as Ir,w as ze,e as zr,u as Or,ab as be,ac as Wr,E as Dt,T as ye,q as Oe,a as Br,r as j,s as V}from"./Geometry-C8QntJRT.js";import{a as We,F as oe,c as Wt,t as Ve,d as $e,G as N}from"./Graphics-B6Inwgth.js";import{C as qe}from"./CanvasPool-CU4fb_IJ.js";import{c as Gr}from"./canvasUtils-CDWE0HKH.js";import{G as Er}from"./colorToUniform-mlrUK0Zm.js";import{B as Dr,V as Rr}from"./ViewSystem-CVQTu3aD.js";import{g as Ur}from"./getPo2TextureFromSource-Bf0glWk5.js";import{R as Lr}from"./RenderTexture-DXmuoxpf.js";import{v as Hr}from"./defaultFilter.vert-Dw338EcB.js";var Nr=`
in vec2 vTextureCoord;
in vec4 vColor;

out vec4 finalColor;

uniform float uNoise;
uniform float uSeed;
uniform sampler2D uTexture;

float rand(vec2 co)
{
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

void main()
{
    vec4 color = texture(uTexture, vTextureCoord);
    float randomValue = rand(gl_FragCoord.xy * uSeed);
    float diff = (randomValue - 0.5) *  uNoise;

    // Un-premultiply alpha before applying the color matrix. See issue #3539.
    if (color.a > 0.0) {
        color.rgb /= color.a;
    }

    color.r += diff;
    color.g += diff;
    color.b += diff;

    // Premultiply alpha again.
    color.rgb *= color.a;

    finalColor = color;
}
`,Ke=`

struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

struct NoiseUniforms {
  uNoise:f32,
  uSeed:f32,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler : sampler;

@group(1) @binding(0) var<uniform> noiseUniforms : NoiseUniforms;

struct VSOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>
  };

fn filterVertexPosition(aPosition:vec2<f32>) -> vec4<f32>
{
    var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;

    position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0*gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord( aPosition:vec2<f32> ) -> vec2<f32>
{
    return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

fn globalTextureCoord( aPosition:vec2<f32> ) -> vec2<f32>
{
  return  (aPosition.xy / gfu.uGlobalFrame.zw) + (gfu.uGlobalFrame.xy / gfu.uGlobalFrame.zw);  
}

fn getSize() -> vec2<f32>
{
  return gfu.uGlobalFrame.zw;
}
  
@vertex
fn mainVertex(
  @location(0) aPosition : vec2<f32>, 
) -> VSOutput {
  return VSOutput(
   filterVertexPosition(aPosition),
   filterTextureCoord(aPosition)
  );
}

fn rand(co:vec2<f32>) -> f32
{
  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}



@fragment
fn mainFragment(
  @location(0) uv: vec2<f32>,
  @builtin(position) position: vec4<f32>
) -> @location(0) vec4<f32> {

    var pixelPosition =  globalTextureCoord(position.xy);// / (getSize());//-  gfu.uOutputFrame.xy);
  
    
    var sample = textureSample(uTexture, uSampler, uv);
    var randomValue =  rand(pixelPosition.xy * noiseUniforms.uSeed);
    var diff = (randomValue - 0.5) * noiseUniforms.uNoise;
  
    // Un-premultiply alpha before applying the color matrix. See issue #3539.
    if (sample.a > 0.0) {
      sample.r /= sample.a;
      sample.g /= sample.a;
      sample.b /= sample.a;
    }

    sample.r += diff;
    sample.g += diff;
    sample.b += diff;

    // Premultiply alpha again.
    sample.r *= sample.a;
    sample.g *= sample.a;
    sample.b *= sample.a;
    
    return sample;
}`;const yn=class wn extends ut{constructor(t={}){t={...wn.defaultOptions,...t};const e=dt.from({vertex:{source:Ke,entryPoint:"mainVertex"},fragment:{source:Ke,entryPoint:"mainFragment"}}),n=pt.from({vertex:Hr,fragment:Nr,name:"noise-filter"}),{noise:r,seed:s,...o}=t;super({...o,gpuProgram:e,glProgram:n,resources:{noiseUniforms:new Tr({uNoise:{value:1,type:"f32"},uSeed:{value:1,type:"f32"}})}}),this.noise=r,this.seed=s??Math.random()}get noise(){return this.resources.noiseUniforms.uniforms.uNoise}set noise(t){this.resources.noiseUniforms.uniforms.uNoise=t}get seed(){return this.resources.noiseUniforms.uniforms.uSeed}set seed(t){this.resources.noiseUniforms.uniforms.uSeed=t}};yn.defaultOptions={noise:.5};let Vr=yn;class $r extends Fr{constructor(t,e){const{text:n,resolution:r,style:s,anchor:o,width:c,height:l,roundPixels:a,...u}=t;super({...u}),this.batched=!0,this._resolution=null,this._autoResolution=!0,this._didTextUpdate=!0,this._styleClass=e,this.text=n??"",this.style=s,this.resolution=r??null,this.allowChildren=!1,this._anchor=new Ar({_onUpdate:()=>{this.onViewUpdate()}}),o&&(this.anchor=o),this.roundPixels=a??!1,c!==void 0&&(this.width=c),l!==void 0&&(this.height=l)}get anchor(){return this._anchor}set anchor(t){typeof t=="number"?this._anchor.set(t):this._anchor.copyFrom(t)}set text(t){t=t.toString(),this._text!==t&&(this._text=t,this.onViewUpdate())}get text(){return this._text}set resolution(t){this._autoResolution=t===null,this._resolution=t,this.onViewUpdate()}get resolution(){return this._resolution}get style(){return this._style}set style(t){t||(t={}),this._style?.off("update",this.onViewUpdate,this),t instanceof this._styleClass?this._style=t:this._style=new this._styleClass(t),this._style.on("update",this.onViewUpdate,this),this.onViewUpdate()}get width(){return Math.abs(this.scale.x)*this.bounds.width}set width(t){this._setWidth(t,this.bounds.width)}get height(){return Math.abs(this.scale.y)*this.bounds.height}set height(t){this._setHeight(t,this.bounds.height)}getSize(t){return t||(t={}),t.width=Math.abs(this.scale.x)*this.bounds.width,t.height=Math.abs(this.scale.y)*this.bounds.height,t}setSize(t,e){typeof t=="object"?(e=t.height??t.width,t=t.width):e??(e=t),t!==void 0&&this._setWidth(t,this.bounds.width),e!==void 0&&this._setHeight(e,this.bounds.height)}containsPoint(t){const e=this.bounds.width,n=this.bounds.height,r=-e*this.anchor.x;let s=0;return t.x>=r&&t.x<=r+e&&(s=-n*this.anchor.y,t.y>=s&&t.y<=s+n)}onViewUpdate(){this.didViewUpdate||(this._didTextUpdate=!0),super.onViewUpdate()}destroy(t=!1){this._style?.off("update",this.onViewUpdate,this),super.destroy(t),this.owner=null,this._bounds=null,this._anchor=null,(typeof t=="boolean"?t:t?.style)&&this._style.destroy(t),this._style=null,this._text=null}get styleKey(){return`${this._text}:${this._style.styleKey}:${this._resolution}`}}function qr(i,t){let e=i[0]??{};return(typeof e=="string"||i[1])&&(Ct(ve,`use new ${t}({ text: "hi!", style }) instead`),e={text:e,style:i[1]}),e}let Tt=null,mt=null;function Kr(i,t){Tt||(Tt=Jt.get().createCanvas(256,128),mt=Tt.getContext("2d",{willReadFrequently:!0}),mt.globalCompositeOperation="copy",mt.globalAlpha=1),(Tt.width<i||Tt.height<t)&&(Tt.width=Ne(i),Tt.height=Ne(t))}function Ye(i,t,e){for(let n=0,r=4*e*t;n<t;++n,r+=4)if(i[r+3]!==0)return!1;return!0}function Xe(i,t,e,n,r){const s=4*t;for(let o=n,c=n*s+4*e;o<=r;++o,c+=s)if(i[c+3]!==0)return!1;return!0}function Yr(...i){let t=i[0];t.canvas||(t={canvas:i[0],resolution:i[1]});const{canvas:e}=t,n=Math.min(t.resolution??1,1),r=t.width??e.width,s=t.height??e.height;let o=t.output;if(Kr(r,s),!mt)throw new TypeError("Failed to get canvas 2D context");mt.drawImage(e,0,0,r,s,0,0,r*n,s*n);const l=mt.getImageData(0,0,r,s).data;let a=0,u=0,f=r-1,d=s-1;for(;u<s&&Ye(l,r,u);)++u;if(u===s)return re.EMPTY;for(;Ye(l,r,d);)--d;for(;Xe(l,r,a,u,d);)++a;for(;Xe(l,r,f,u,d);)--f;return++f,++d,mt.globalCompositeOperation="source-over",mt.strokeRect(a,u,f-a,d-u),mt.globalCompositeOperation="copy",o??(o=new re),o.set(a/n,u/n,(f-a)/n,(d-u)/n),o}class Xr{constructor(t=0,e=0,n=!1){this.first=null,this.items=Object.create(null),this.last=null,this.max=t,this.resetTtl=n,this.size=0,this.ttl=e}clear(){return this.first=null,this.items=Object.create(null),this.last=null,this.size=0,this}delete(t){if(this.has(t)){const e=this.items[t];delete this.items[t],this.size--,e.prev!==null&&(e.prev.next=e.next),e.next!==null&&(e.next.prev=e.prev),this.first===e&&(this.first=e.next),this.last===e&&(this.last=e.prev)}return this}entries(t=this.keys()){const e=new Array(t.length);for(let n=0;n<t.length;n++){const r=t[n];e[n]=[r,this.get(r)]}return e}evict(t=!1){if(t||this.size>0){const e=this.first;delete this.items[e.key],--this.size===0?(this.first=null,this.last=null):(this.first=e.next,this.first.prev=null)}return this}expiresAt(t){let e;return this.has(t)&&(e=this.items[t].expiry),e}get(t){const e=this.items[t];if(e!==void 0){if(this.ttl>0&&e.expiry<=Date.now()){this.delete(t);return}return this.moveToEnd(e),e.value}}has(t){return t in this.items}moveToEnd(t){this.last!==t&&(t.prev!==null&&(t.prev.next=t.next),t.next!==null&&(t.next.prev=t.prev),this.first===t&&(this.first=t.next),t.prev=this.last,t.next=null,this.last!==null&&(this.last.next=t),this.last=t,this.first===null&&(this.first=t))}keys(){const t=new Array(this.size);let e=this.first,n=0;for(;e!==null;)t[n++]=e.key,e=e.next;return t}setWithEvicted(t,e,n=this.resetTtl){let r=null;if(this.has(t))this.set(t,e,!0,n);else{this.max>0&&this.size===this.max&&(r={...this.first},this.evict(!0));let s=this.items[t]={expiry:this.ttl>0?Date.now()+this.ttl:this.ttl,key:t,prev:this.last,next:null,value:e};++this.size===1?this.first=s:this.last.next=s,this.last=s}return r}set(t,e,n=!1,r=this.resetTtl){let s=this.items[t];return n||s!==void 0?(s.value=e,n===!1&&r&&(s.expiry=this.ttl>0?Date.now()+this.ttl:this.ttl),this.moveToEnd(s)):(this.max>0&&this.size===this.max&&this.evict(!0),s=this.items[t]={expiry:this.ttl>0?Date.now()+this.ttl:this.ttl,key:t,prev:this.last,next:null,value:e},++this.size===1?this.first=s:this.last.next=s,this.last=s),this}values(t=this.keys()){const e=new Array(t.length);for(let n=0;n<t.length;n++)e[n]=this.get(t[n]);return e}}function jr(i=1e3,t=0,e=!1){if(isNaN(i)||i<0)throw new TypeError("Invalid max value");if(isNaN(t)||t<0)throw new TypeError("Invalid ttl value");if(typeof e!="boolean")throw new TypeError("Invalid resetTtl value");return new Xr(i,t,e)}function Sn(i){return!!i.tagStyles&&Object.keys(i.tagStyles).length>0}function Mn(i){return i.includes("<")}function Qr(i,t){return i.clone().assign(t)}function Zr(i,t){const e=[],n=t.tagStyles;if(!Sn(t)||!Mn(i))return e.push({text:i,style:t}),e;const r=[t],s=[];let o="",c=0;for(;c<i.length;){const l=i[c];if(l==="<"){const a=i.indexOf(">",c);if(a===-1){o+=l,c++;continue}const u=i.indexOf("<",c+1);if(u!==-1&&u<a){o+=l,c++;continue}const f=i.slice(c+1,a);if(f.startsWith("/")){const d=f.slice(1).trim();if(s.length>0&&s[s.length-1]===d){o.length>0&&(e.push({text:o,style:r[r.length-1]}),o=""),r.pop(),s.pop(),c=a+1;continue}else{o+=i.slice(c,a+1),c=a+1;continue}}else{const d=f.trim();if(n[d]){o.length>0&&(e.push({text:o,style:r[r.length-1]}),o="");const g=r[r.length-1],v=Qr(g,n[d]);r.push(v),s.push(d),c=a+1;continue}else{o+=i.slice(c,a+1),c=a+1;continue}}}else o+=l,c++}return o.length>0&&e.push({text:o,style:r[r.length-1]}),e}const Jr=[10,13],Pr=new Set(Jr),to=[9,32,8192,8193,8194,8195,8196,8197,8198,8200,8201,8202,8287,12288],eo=new Set(to),no=[9,32];new Set(no);const ro=[45,8208,8211,8212,173],oo=new Set(ro),io=/(\r\n|\r|\n)/,so=/(?:\r\n|\r|\n)/;function ie(i){return typeof i!="string"?!1:Pr.has(i.charCodeAt(0))}function ct(i,t){return typeof i!="string"?!1:eo.has(i.charCodeAt(0))}function ao(i){return typeof i!="string"?!1:oo.has(i.charCodeAt(0))}function _n(i){return i==="normal"||i==="pre-line"}function kn(i){return i==="normal"}function gt(i){if(typeof i!="string")return"";let t=i.length-1;for(;t>=0&&ct(i[t]);)t--;return t<i.length-1?i.slice(0,t+1):i}function Cn(i){const t=[],e=[];if(typeof i!="string")return t;for(let n=0;n<i.length;n++){const r=i[n],s=i[n+1];if(ct(r)||ie(r)){e.length>0&&(t.push(e.join("")),e.length=0),r==="\r"&&s===`
`?(t.push(`\r
`),n++):t.push(r);continue}e.push(r),ao(r)&&s&&!ct(s)&&!ie(s)&&(t.push(e.join("")),e.length=0)}return e.length>0&&t.push(e.join("")),t}function Tn(i,t,e,n){const r=e(i),s=[];for(let o=0;o<r.length;o++){let c=r[o],l=c,a=1;for(;r[o+a];){const u=r[o+a];if(!n(l,u,i,o,t))c+=u,l=u,a++;else break}o+=a-1,s.push(c)}return s}const lo=/\r\n|\r|\n/g;function co(i,t,e,n,r,s,o,c,l){const a=Zr(i,t);if(kn(t.whiteSpace))for(let W=0;W<a.length;W++){const B=a[W];a[W]={text:B.text.replace(lo," "),style:B.style}}const f=[];let d=[];for(const W of a){const B=W.text.split(io);for(let F=0;F<B.length;F++){const G=B[F];G===`\r
`||G==="\r"||G===`
`?(f.push(d),d=[]):G.length>0&&d.push({text:G,style:W.style})}}(d.length>0||f.length===0)&&f.push(d);const g=e?uo(f,t,n,s,c,l):f,v=[],y=[],p=[],m=[],h=[];let S=0;const b=t._fontString,x=o(b);x.fontSize===0&&(x.fontSize=t.fontSize,x.ascent=t.fontSize);let C="",M=!!t.dropShadow,w=t._stroke?.width||0;for(const W of g){let B=0,F=x.ascent,G=x.descent,z="";for(const R of W){const U=R.style._fontString,$=o(U);U!==C&&(n.font=U,C=U);const q=r(R.text,R.style.letterSpacing,n);B+=q,F=Math.max(F,$.ascent),G=Math.max(G,$.descent),z+=R.text;const Q=R.style._stroke?.width||0;Q>w&&(w=Q),!M&&R.style.dropShadow&&(M=!0)}W.length===0&&(F=x.ascent,G=x.descent),v.push(B),y.push(F),p.push(G),h.push(z);const E=t.lineHeight||F+G;m.push(E+t.leading),S=Math.max(S,B)}const _=w,k=S+_+(t.dropShadow?t.dropShadow.distance:0);let T=0;for(let W=0;W<m.length;W++)T+=m[W];T=Math.max(T,m[0]+_);const A=T+(t.dropShadow?t.dropShadow.distance:0),I=t.lineHeight||x.fontSize;return{width:k,height:A,lines:h,lineWidths:v,lineHeight:I+t.leading,maxLineWidth:S,fontProperties:x,runsByLine:g,lineAscents:y,lineDescents:p,lineHeights:m,hasDropShadow:M}}function uo(i,t,e,n,r,s){const{letterSpacing:o,whiteSpace:c,wordWrapWidth:l,breakWords:a}=t,u=_n(c),f=l+o,d={};let g="";const v=(p,m)=>{const h=`${p}|${m.styleKey}`;let S=d[h];if(S===void 0){const b=m._fontString;b!==g&&(e.font=b,g=b),S=n(p,m.letterSpacing,e)+m.letterSpacing,d[h]=S}return S},y=[];for(const p of i){const m=ho(p),h=y.length,S=T=>{let A=0,I=T;do{const{token:W,style:B}=m[I];A+=v(W,B),I++}while(I<m.length&&m[I].continuesFromPrevious);return A},b=T=>{const A=[];let I=T;do A.push({token:m[I].token,style:m[I].style}),I++;while(I<m.length&&m[I].continuesFromPrevious);return A};let x=[],C=0,M=!u,w=null;const _=()=>{w&&w.text.length>0&&x.push(w),w=null},k=()=>{if(_(),x.length>0){const T=x[x.length-1];T.text=gt(T.text),T.text.length===0&&x.pop()}y.push(x),x=[],C=0,M=!1};for(let T=0;T<m.length;T++){const{token:A,style:I,continuesFromPrevious:W}=m[T],B=v(A,I);if(u){const z=ct(A),E=w?.text[w.text.length-1]??x[x.length-1]?.text.slice(-1)??"",R=E?ct(E):!1;if(z&&R)continue}const F=!W,G=F?S(T):B;if(G>f&&F)if(C>0&&k(),a){const z=b(T);for(let E=0;E<z.length;E++){const R=z[E].token,U=z[E].style,$=Tn(R,a,s,r);for(const q of $){const Q=v(q,U);Q+C>f&&k(),!w||w.style!==U?(_(),w={text:q,style:U}):w.text+=q,C+=Q}}T+=z.length-1}else{const z=b(T);_(),y.push(z.map(E=>({text:E.token,style:E.style}))),M=!1,T+=z.length-1}else if(G+C>f&&F){if(ct(A)){M=!1;continue}k(),w={text:A,style:I},C=B}else if(W&&!a)!w||w.style!==I?(_(),w={text:A,style:I}):w.text+=A,C+=B;else{const z=ct(A);if(C===0&&z&&!M)continue;!w||w.style!==I?(_(),w={text:A,style:I}):w.text+=A,C+=B}}if(_(),x.length>0){const T=x[x.length-1];T.text=gt(T.text),T.text.length===0&&x.pop()}(x.length>0||y.length===h)&&y.push(x)}return y}function ho(i){const t=[];let e=!1;for(const n of i){const r=Cn(n.text);let s=!0;for(const o of r){const c=ct(o)||ie(o),l=s&&e&&!c;t.push({token:o,style:n.style,continuesFromPrevious:l}),e=!c,s=!1}}return t}const fo={willReadFrequently:!0};function je(i,t,e,n,r){let s=e[i];return typeof s!="number"&&(s=r(i,t,n)+t,e[i]=s),s}function po(i,t,e,n,r,s,o){const c=e.getContext("2d",fo);c.font=t._fontString;let l=0,a="";const u=[],f=Object.create(null),{letterSpacing:d,whiteSpace:g}=t,v=_n(g),y=kn(g);let p=!v;const m=t.wordWrapWidth+d,h=Cn(i);for(let b=0;b<h.length;b++){let x=h[b];if(ie(x)){if(!y){u.push(gt(a)),p=!v,a="",l=0;continue}x=" "}if(v){const M=ct(x),w=ct(a[a.length-1]);if(M&&w)continue}const C=je(x,d,f,c,n);if(C>m)if(a!==""&&(u.push(gt(a)),a="",l=0),r(x,t.breakWords)){const M=Tn(x,t.breakWords,o,s);for(const w of M){const _=je(w,d,f,c,n);_+l>m&&(u.push(gt(a)),p=!1,a="",l=0),a+=w,l+=_}}else a.length>0&&(u.push(gt(a)),a="",l=0),u.push(gt(x)),p=!1,a="",l=0;else C+l>m&&(p=!1,u.push(gt(a)),a="",l=0),(a.length>0||!ct(x)||p)&&(a+=x,l+=C)}const S=gt(a);return S.length>0&&u.push(S),u.join(`
`)}const Qe={willReadFrequently:!0},bt=class D{static get experimentalLetterSpacingSupported(){let t=D._experimentalLetterSpacingSupported;if(t===void 0){const e=Jt.get().getCanvasRenderingContext2D().prototype;t=D._experimentalLetterSpacingSupported="letterSpacing"in e||"textLetterSpacing"in e}return t}constructor(t,e,n,r,s,o,c,l,a,u){this.text=t,this.style=e,this.width=n,this.height=r,this.lines=s,this.lineWidths=o,this.lineHeight=c,this.maxLineWidth=l,this.fontProperties=a,u&&(this.runsByLine=u.runsByLine,this.lineAscents=u.lineAscents,this.lineDescents=u.lineDescents,this.lineHeights=u.lineHeights,this.hasDropShadow=u.hasDropShadow)}static measureText(t=" ",e,n=D._canvas,r=e.wordWrap){const s=`${t}-${e.styleKey}-wordWrap-${r}`;if(D._measurementCache.has(s))return D._measurementCache.get(s);if(Sn(e)&&Mn(t)){const b=co(t,e,r,D._context,D._measureText,D._measureTextAdvance,D.measureFont,D.canBreakChars,D.wordWrapSplit),x=new D(t,e,b.width,b.height,b.lines,b.lineWidths,b.lineHeight,b.maxLineWidth,b.fontProperties,{runsByLine:b.runsByLine,lineAscents:b.lineAscents,lineDescents:b.lineDescents,lineHeights:b.lineHeights,hasDropShadow:b.hasDropShadow});return D._measurementCache.set(s,x),x}const c=e._fontString,l=D.measureFont(c);l.fontSize===0&&(l.fontSize=e.fontSize,l.ascent=e.fontSize,l.descent=0);const a=D._context;a.font=c;const f=(r?D._wordWrap(t,e,n):t).split(so),d=new Array(f.length);let g=0;for(let b=0;b<f.length;b++){const x=D._measureText(f[b],e.letterSpacing,a);d[b]=x,g=Math.max(g,x)}const v=e._stroke?.width??0,y=e.lineHeight||l.fontSize,p=D._adjustWidthForStyle(g,e),m=Math.max(y,l.fontSize+v)+(f.length-1)*(y+e.leading),h=D._adjustHeightForStyle(m,e),S=new D(t,e,p,h,f,d,y+e.leading,g,l);return D._measurementCache.set(s,S),S}static _adjustWidthForStyle(t,e){const n=e._stroke?.width||0;let r=t+n;return e.dropShadow&&(r+=e.dropShadow.distance),r}static _adjustHeightForStyle(t,e){let n=t;return e.dropShadow&&(n+=e.dropShadow.distance),n}static _measureText(t,e,n){const{metricWidth:r,metrics:s,letterSpacingVal:o}=D._measureTextCore(t,e,n),c=-(s.actualBoundingBoxLeft??0);let a=(s.actualBoundingBoxRight??0)-c;return s.width>0&&(a+=o),Math.max(r,a)}static _measureTextAdvance(t,e,n){return D._measureTextCore(t,e,n).metricWidth}static _measureTextCore(t,e,n){let r=!1;D.experimentalLetterSpacingSupported&&(D.experimentalLetterSpacing?(n.letterSpacing=`${e}px`,n.textLetterSpacing=`${e}px`,r=!0):(n.letterSpacing="0px",n.textLetterSpacing="0px"));const s=n.measureText(t);let o=s.width,c=0;return o>0&&(r?c=-e:c=(D.graphemeSegmenter(t).length-1)*e,o+=c),{metricWidth:o,metrics:s,letterSpacingVal:c}}static _wordWrap(t,e,n=D._canvas){return po(t,e,n,D._measureTextAdvance,D.canBreakWords,D.canBreakChars,D.wordWrapSplit)}static isBreakingSpace(t,e){return ct(t)}static canBreakWords(t,e){return e}static canBreakChars(t,e,n,r,s){return!0}static wordWrapSplit(t){return D.graphemeSegmenter(t)}static measureFont(t){if(D._fonts[t])return D._fonts[t];const e=D._context;e.font=t;const n=e.measureText(D.METRICS_STRING+D.BASELINE_SYMBOL),r=n.actualBoundingBoxAscent??0,s=n.actualBoundingBoxDescent??0,o={ascent:r,descent:s,fontSize:r+s};return D._fonts[t]=o,o}static clearMetrics(t=""){t?delete D._fonts[t]:D._fonts={}}static get _canvas(){if(!D.__canvas){let t;try{const e=new OffscreenCanvas(0,0);if(e.getContext("2d",Qe)?.measureText)return D.__canvas=e,e;t=Jt.get().createCanvas()}catch{t=Jt.get().createCanvas()}t.width=t.height=10,D.__canvas=t}return D.__canvas}static get _context(){return D.__context||(D.__context=D._canvas.getContext("2d",Qe)),D.__context}};bt.METRICS_STRING="|ÉqÅ";bt.BASELINE_SYMBOL="M";bt.BASELINE_MULTIPLIER=1.4;bt.HEIGHT_MULTIPLIER=2;bt.graphemeSegmenter=(()=>{if(typeof Intl?.Segmenter=="function"){const i=new Intl.Segmenter;return t=>{const e=i.segment(t),n=[];let r=0;for(const s of e)n[r++]=s.segment;return n}}return i=>[...i]})();bt.experimentalLetterSpacing=!1;bt._fonts={};bt._measurementCache=jr(1e3);let kt=bt;const go=["serif","sans-serif","monospace","cursive","fantasy","system-ui"];function we(i){const t=typeof i.fontSize=="number"?`${i.fontSize}px`:i.fontSize;let e=i.fontFamily;Array.isArray(i.fontFamily)||(e=i.fontFamily.split(","));for(let n=e.length-1;n>=0;n--){let r=e[n].trim();!/([\"\'])[^\'\"]+\1/.test(r)&&!go.includes(r)&&(r=`"${r}"`),e[n]=r}return`${i.fontStyle} ${i.fontVariant} ${i.fontWeight} ${t} ${e.join(",")}`}const Ze=1e5;function jt(i,t,e,n=0,r=0,s=0){if(i.texture===lt.WHITE&&!i.fill)return ft.shared.setValue(i.color).setAlpha(i.alpha??1).toHexa();if(i.fill){if(i.fill instanceof We){const o=i.fill,c=t.createPattern(o.texture.source.resource,"repeat");return Gr.applyPatternTransform(c,o.transform,!1),c}else if(i.fill instanceof oe){const o=i.fill,c=o.type==="linear",l=o.textureSpace==="local";let a=1,u=1;l&&e&&(a=e.width+n,u=e.height+n);let f,d=!1;if(c){const{start:g,end:v}=o;f=t.createLinearGradient(g.x*a+r,g.y*u+s,v.x*a+r,v.y*u+s),d=Math.abs(v.x-g.x)<Math.abs((v.y-g.y)*.1)}else{const{center:g,innerRadius:v,outerCenter:y,outerRadius:p}=o;f=t.createRadialGradient(g.x*a+r,g.y*u+s,v*a,y.x*a+r,y.y*u+s,p*a)}if(d&&l&&e){const g=e.lineHeight/u;for(let v=0;v<e.lines.length;v++){const y=(v*e.lineHeight+n/2)/u;o.colorStops.forEach(p=>{let m=y+p.offset*g;m=Math.max(0,Math.min(1,m)),f.addColorStop(Math.floor(m*Ze)/Ze,ft.shared.setValue(p.color).toHex())})}}else o.colorStops.forEach(g=>{f.addColorStop(g.offset,ft.shared.setValue(g.color).toHex())});return f}}else{const o=t.createPattern(i.texture.source.resource,"repeat"),c=i.matrix.copyTo(Ir.shared);return c.scale(i.texture.source.pixelWidth,i.texture.source.pixelHeight),o.setTransform(c),o}return ze("FillStyle not recognised",i),"red"}const Je=new re;function Bt(i){let t=0;for(let e=0;e<i.length;e++)i.charCodeAt(e)===32&&t++;return t}class mo{getCanvasAndContext(t){const{text:e,style:n,resolution:r=1}=t,s=n._getFinalPadding(),o=kt.measureText(e||" ",n),c=Math.ceil(Math.ceil(Math.max(1,o.width)+s*2)*r),l=Math.ceil(Math.ceil(Math.max(1,o.height)+s*2)*r),a=qe.getOptimalCanvasAndContext(c,l);this._renderTextToCanvas(n,s,r,a,o);const u=n.trim?Yr({canvas:a.canvas,width:c,height:l,resolution:1,output:Je}):Je.set(0,0,c,l);return{canvasAndContext:a,frame:u}}returnCanvasAndContext(t){qe.returnCanvasAndContext(t)}_renderTextToCanvas(t,e,n,r,s){if(s.runsByLine&&s.runsByLine.length>0){this._renderTaggedTextToCanvas(s,t,e,n,r);return}const{canvas:o,context:c}=r,l=we(t),a=s.lines,u=s.lineHeight,f=s.lineWidths,d=s.maxLineWidth,g=s.fontProperties,v=o.height;if(c.resetTransform(),c.scale(n,n),c.textBaseline=t.textBaseline,t._stroke?.width){const x=t._stroke;c.lineWidth=x.width,c.miterLimit=x.miterLimit,c.lineJoin=x.join,c.lineCap=x.cap}c.font=l;let y,p;const m=t.dropShadow?2:1,S=(t._stroke?.width??0)/2;let b=(u-g.fontSize)/2;u-g.fontSize<0&&(b=0);for(let x=0;x<m;++x){const C=t.dropShadow&&x===0,M=C?Math.ceil(Math.max(1,v,v/n)+e*2):0,w=M*n;if(C)this._setupDropShadow(c,t,n,w);else{const _=t._gradientBounds,k=t._gradientOffset;if(_){const T={width:_.width,height:_.height,lineHeight:_.height,lines:s.lines};this._setFillAndStrokeStyles(c,t,T,e,S,k?.x??0,k?.y??0)}else k?this._setFillAndStrokeStyles(c,t,s,e,S,k.x,k.y):this._setFillAndStrokeStyles(c,t,s,e,S);c.shadowColor="rgba(0,0,0,0)"}for(let _=0;_<a.length;_++){y=S,p=S+_*u+g.ascent+b,y+=this._getAlignmentOffset(f[_],d,t.align);let k=0;if(t.align==="justify"&&t.wordWrap&&_<a.length-1){const T=Bt(a[_]);T>0&&(k=(d-f[_])/T)}t._stroke?.width&&this._drawLetterSpacing(a[_],t,r,y+e,p+e-M,!0,k),t._fill!==void 0&&this._drawLetterSpacing(a[_],t,r,y+e,p+e-M,!1,k)}}}_renderTaggedTextToCanvas(t,e,n,r,s){const{canvas:o,context:c}=s,{runsByLine:l,lineWidths:a,maxLineWidth:u,lineAscents:f,lineHeights:d,hasDropShadow:g}=t,v=o.height;c.resetTransform(),c.scale(r,r),c.textBaseline=e.textBaseline;const y=g?2:1;let p=e._stroke?.width??0;for(const S of l)for(const b of S){const x=b.style._stroke?.width??0;x>p&&(p=x)}const m=p/2,h=[];for(let S=0;S<l.length;S++){const b=l[S],x=[];for(const C of b){const M=we(C.style);c.font=M,x.push({width:kt._measureText(C.text,C.style.letterSpacing,c),font:M})}h.push(x)}for(let S=0;S<y;++S){const b=g&&S===0,x=b?Math.ceil(Math.max(1,v,v/r)+n*2):0,C=x*r;b||(c.shadowColor="rgba(0,0,0,0)");let M=m;for(let w=0;w<l.length;w++){const _=l[w],k=a[w],T=f[w],A=d[w],I=h[w];let W=m;W+=this._getAlignmentOffset(k,u,e.align);let B=0;if(e.align==="justify"&&e.wordWrap&&w<l.length-1){let z=0;for(const E of _)z+=Bt(E.text);z>0&&(B=(u-k)/z)}const F=M+T;let G=W+n;for(let z=0;z<_.length;z++){const E=_[z],{width:R,font:U}=I[z];if(c.font=U,c.textBaseline=E.style.textBaseline,E.style._stroke?.width){const q=E.style._stroke;if(c.lineWidth=q.width,c.miterLimit=q.miterLimit,c.lineJoin=q.join,c.lineCap=q.cap,b)if(E.style.dropShadow)this._setupDropShadow(c,E.style,r,C);else{const Q=Bt(E.text);G+=R+Q*B;continue}else{const Q=kt.measureFont(U),rt=E.style.lineHeight||Q.fontSize,L={width:R,height:rt,lineHeight:rt,lines:[E.text]};c.strokeStyle=jt(q,c,L,n*2,G-n,M)}this._drawLetterSpacing(E.text,E.style,s,G,F+n-x,!0,B)}const $=Bt(E.text);G+=R+$*B}G=W+n;for(let z=0;z<_.length;z++){const E=_[z],{width:R,font:U}=I[z];if(c.font=U,c.textBaseline=E.style.textBaseline,E.style._fill!==void 0){if(b)if(E.style.dropShadow)this._setupDropShadow(c,E.style,r,C);else{const q=Bt(E.text);G+=R+q*B;continue}else{const q=kt.measureFont(U),Q=E.style.lineHeight||q.fontSize,rt={width:R,height:Q,lineHeight:Q,lines:[E.text]};c.fillStyle=jt(E.style._fill,c,rt,n*2,G-n,M)}this._drawLetterSpacing(E.text,E.style,s,G,F+n-x,!1,B)}const $=Bt(E.text);G+=R+$*B}M+=A}}}_setFillAndStrokeStyles(t,e,n,r,s,o=0,c=0){if(t.fillStyle=e._fill?jt(e._fill,t,n,r*2,o,c):null,e._stroke?.width){const l=s+r*2;t.strokeStyle=jt(e._stroke,t,n,l,o,c)}}_setupDropShadow(t,e,n,r){t.fillStyle="black",t.strokeStyle="black";const s=e.dropShadow,o=s.color,c=s.alpha;t.shadowColor=ft.shared.setValue(o).setAlpha(c).toRgbaString();const l=s.blur*n,a=s.distance*n;t.shadowBlur=l,t.shadowOffsetX=Math.cos(s.angle)*a,t.shadowOffsetY=Math.sin(s.angle)*a+r}_getAlignmentOffset(t,e,n){return n==="right"?e-t:n==="center"?(e-t)/2:0}_drawLetterSpacing(t,e,n,r,s,o=!1,c=0){const{context:l}=n,a=e.letterSpacing;let u=!1;if(kt.experimentalLetterSpacingSupported&&(kt.experimentalLetterSpacing?(l.letterSpacing=`${a}px`,l.textLetterSpacing=`${a}px`,u=!0):(l.letterSpacing="0px",l.textLetterSpacing="0px")),(a===0||u)&&c===0){o?l.strokeText(t,r,s):l.fillText(t,r,s);return}if(c!==0&&(a===0||u)){const y=t.split(" ");let p=r;const m=l.measureText(" ").width;for(let h=0;h<y.length;h++)o?l.strokeText(y[h],p,s):l.fillText(y[h],p,s),p+=l.measureText(y[h]).width+m+c;return}let f=r;const d=kt.graphemeSegmenter(t);let g=l.measureText(t).width,v=0;for(let y=0;y<d.length;++y){const p=d[y];o?l.strokeText(p,f,s):l.fillText(p,f,s);let m="";for(let h=y+1;h<d.length;++h)m+=d[h];v=l.measureText(m).width,f+=g-v+a,p===" "&&(f+=c),g=v}}}const Et=new mo,Be=class It extends zr{constructor(t={}){super(),this.uid=Or("textStyle"),this._tick=0,this._cachedFontString=null,xo(t),t instanceof It&&(t=t._toObject());const r={...It.defaultTextStyle,...t};for(const s in r){const o=s;this[o]=r[s]}this._tagStyles=t.tagStyles??void 0,this.update(),this._tick=0}get align(){return this._align}set align(t){this._align!==t&&(this._align=t,this.update())}get breakWords(){return this._breakWords}set breakWords(t){this._breakWords!==t&&(this._breakWords=t,this.update())}get dropShadow(){return this._dropShadow}set dropShadow(t){this._dropShadow!==t&&(t!==null&&typeof t=="object"?this._dropShadow=this._createProxy({...It.defaultDropShadow,...t}):this._dropShadow=t?this._createProxy({...It.defaultDropShadow}):null,this.update())}get fontFamily(){return this._fontFamily}set fontFamily(t){this._fontFamily!==t&&(this._fontFamily=t,this.update())}get fontSize(){return this._fontSize}set fontSize(t){this._fontSize!==t&&(typeof t=="string"?this._fontSize=parseInt(t,10):this._fontSize=t,this.update())}get fontStyle(){return this._fontStyle}set fontStyle(t){this._fontStyle!==t&&(this._fontStyle=t.toLowerCase(),this.update())}get fontVariant(){return this._fontVariant}set fontVariant(t){this._fontVariant!==t&&(this._fontVariant=t,this.update())}get fontWeight(){return this._fontWeight}set fontWeight(t){this._fontWeight!==t&&(this._fontWeight=t,this.update())}get leading(){return this._leading}set leading(t){this._leading!==t&&(this._leading=t,this.update())}get letterSpacing(){return this._letterSpacing}set letterSpacing(t){this._letterSpacing!==t&&(this._letterSpacing=t,this.update())}get lineHeight(){return this._lineHeight}set lineHeight(t){this._lineHeight!==t&&(this._lineHeight=t,this.update())}get padding(){return this._padding}set padding(t){this._padding!==t&&(this._padding=t,this.update())}get filters(){return this._filters}set filters(t){this._filters!==t&&(this._filters=Object.freeze(t),this.update())}get trim(){return this._trim}set trim(t){this._trim!==t&&(this._trim=t,this.update())}get textBaseline(){return this._textBaseline}set textBaseline(t){this._textBaseline!==t&&(this._textBaseline=t,this.update())}get whiteSpace(){return this._whiteSpace}set whiteSpace(t){this._whiteSpace!==t&&(this._whiteSpace=t,this.update())}get wordWrap(){return this._wordWrap}set wordWrap(t){this._wordWrap!==t&&(this._wordWrap=t,this.update())}get wordWrapWidth(){return this._wordWrapWidth}set wordWrapWidth(t){this._wordWrapWidth!==t&&(this._wordWrapWidth=t,this.update())}get fill(){return this._originalFill}set fill(t){t!==this._originalFill&&(this._originalFill=t,this._isFillStyle(t)&&(this._originalFill=this._createProxy({...Wt.defaultFillStyle,...t},()=>{this._fill=Ve({...this._originalFill},Wt.defaultFillStyle)})),this._fill=Ve(t===0?"black":t,Wt.defaultFillStyle),this.update())}get stroke(){return this._originalStroke}set stroke(t){t!==this._originalStroke&&(this._originalStroke=t,this._isFillStyle(t)&&(this._originalStroke=this._createProxy({...Wt.defaultStrokeStyle,...t},()=>{this._stroke=$e({...this._originalStroke},Wt.defaultStrokeStyle)})),this._stroke=$e(t,Wt.defaultStrokeStyle),this.update())}get tagStyles(){return this._tagStyles}set tagStyles(t){this._tagStyles!==t&&(this._tagStyles=t??void 0,this.update())}update(){this._tick++,this._cachedFontString=null,this.emit("update",this)}reset(){const t=It.defaultTextStyle;for(const e in t)this[e]=t[e]}assign(t){for(const e in t){const n=e;this[n]=t[e]}return this}get styleKey(){return`${this.uid}-${this._tick}`}get _fontString(){return this._cachedFontString===null&&(this._cachedFontString=we(this)),this._cachedFontString}_toObject(){return{align:this.align,breakWords:this.breakWords,dropShadow:this._dropShadow?{...this._dropShadow}:null,fill:this._fill?{...this._fill}:void 0,fontFamily:this.fontFamily,fontSize:this.fontSize,fontStyle:this.fontStyle,fontVariant:this.fontVariant,fontWeight:this.fontWeight,leading:this.leading,letterSpacing:this.letterSpacing,lineHeight:this.lineHeight,padding:this.padding,stroke:this._stroke?{...this._stroke}:void 0,textBaseline:this.textBaseline,trim:this.trim,whiteSpace:this.whiteSpace,wordWrap:this.wordWrap,wordWrapWidth:this.wordWrapWidth,filters:this._filters?[...this._filters]:void 0,tagStyles:this._tagStyles?{...this._tagStyles}:void 0}}clone(){return new It(this._toObject())}_getFinalPadding(){let t=0;if(this._filters)for(let e=0;e<this._filters.length;e++)t+=this._filters[e].padding;return Math.max(this._padding,t)}destroy(t=!1){if(this.removeAllListeners(),typeof t=="boolean"?t:t?.texture){const n=typeof t=="boolean"?t:t?.textureSource;this._fill?.texture&&this._fill.texture.destroy(n),this._originalFill?.texture&&this._originalFill.texture.destroy(n),this._stroke?.texture&&this._stroke.texture.destroy(n),this._originalStroke?.texture&&this._originalStroke.texture.destroy(n)}this._fill=null,this._stroke=null,this.dropShadow=null,this._originalStroke=null,this._originalFill=null}_createProxy(t,e){return new Proxy(t,{set:(n,r,s)=>(n[r]===s||(n[r]=s,e?.(r,s),this.update()),!0)})}_isFillStyle(t){return(t??null)!==null&&!(ft.isColorLike(t)||t instanceof oe||t instanceof We)}};Be.defaultDropShadow={alpha:1,angle:Math.PI/6,blur:0,color:"black",distance:5};Be.defaultTextStyle={align:"left",breakWords:!1,dropShadow:null,fill:"black",fontFamily:"Arial",fontSize:26,fontStyle:"normal",fontVariant:"normal",fontWeight:"normal",leading:0,letterSpacing:0,lineHeight:0,padding:0,stroke:null,textBaseline:"alphabetic",trim:!1,whiteSpace:"pre",wordWrap:!1,wordWrapWidth:100};let se=Be;function xo(i){const t=i;if(typeof t.dropShadow=="boolean"&&t.dropShadow){const e=se.defaultDropShadow;i.dropShadow={alpha:t.dropShadowAlpha??e.alpha,angle:t.dropShadowAngle??e.angle,blur:t.dropShadowBlur??e.blur,color:t.dropShadowColor??e.color,distance:t.dropShadowDistance??e.distance}}if(t.strokeThickness!==void 0){Ct(ve,"strokeThickness is now a part of stroke");const e=t.stroke;let n={};if(ft.isColorLike(e))n.color=e;else if(e instanceof oe||e instanceof We)n.fill=e;else if(Object.hasOwnProperty.call(e,"color")||Object.hasOwnProperty.call(e,"fill"))n=e;else throw new Error("Invalid stroke value.");i.stroke={...n,width:t.strokeThickness}}if(Array.isArray(t.fillGradientStops)){if(Ct(ve,"gradient fill is now a fill pattern: `new FillGradient(...)`"),!Array.isArray(t.fill)||t.fill.length===0)throw new Error("Invalid fill value. Expected an array of colors for gradient fill.");t.fill.length!==t.fillGradientStops.length&&ze("The number of fill colors must match the number of fill gradient stops.");const e=new oe({start:{x:0,y:0},end:{x:0,y:1},textureSpace:"local"}),n=t.fillGradientStops.slice(),r=t.fill.map(s=>ft.shared.setValue(s).toNumber());n.forEach((s,o)=>{e.addColorStop(s,r[o])}),i.fill={fill:e}}}let Pe=!1;function vo(i){if(Pe)return;const t=new be({scaleMode:i.scaleMode});i._resourceId!==t._resourceId&&(Pe=!0,ze("Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored"))}function bo(i,t){const{texture:e,bounds:n}=i,r=t._style._getFinalPadding();Wr(n,t._anchor,e);const s=t._anchor._x*r*2,o=t._anchor._y*r*2;n.minX-=r-s,n.minY-=r-o,n.maxX-=r-s,n.maxY-=r-o}class yo extends Dr{}class Fn{constructor(t){this._renderer=t,t.runners.resolutionChange.add(this),t.runners.contextChange.add(this),this._managedTexts=new Er({renderer:t,type:"renderable",onUnload:this.onTextUnload.bind(this),name:"canvasText"})}resolutionChange(){for(const t in this._managedTexts.items){const e=this._managedTexts.items[t];e?._autoResolution&&e.onViewUpdate()}}contextChange(){for(const t in this._managedTexts.items)this._managedTexts.items[t]?.unload()}validateRenderable(t){const e=this._getGpuText(t),n=t.styleKey;return e.currentKey!==n?!0:t._didTextUpdate}addRenderable(t,e){const n=this._getGpuText(t);if(t._didTextUpdate||n.currentKey!==t.styleKey){const r=t._autoResolution?this._renderer.resolution:t.resolution;(n.currentKey!==t.styleKey||t._resolution!==r)&&this._updateGpuText(t),t._didTextUpdate=!1,bo(n,t)}this._renderer.renderPipes.batch.addToBatch(n,e)}updateRenderable(t){const e=this._getGpuText(t);e._batcher.updateElement(e)}_updateGpuText(t){const e=this._getGpuText(t);e.texture&&this._renderer.canvasText.decreaseReferenceCount(e.currentKey),t._resolution=t._autoResolution?this._renderer.resolution:t.resolution,e.texture=this._renderer.canvasText.getManagedTexture(t),e.currentKey=t.styleKey}_getGpuText(t){return t._gpuData[this._renderer.uid]||this.initGpuText(t)}initGpuText(t){const e=new yo;return e.currentKey="--",e.renderable=t,e.transform=t.groupTransform,e.bounds={minX:0,maxX:1,minY:0,maxY:0},e.roundPixels=this._renderer._roundPixels|t._roundPixels,t._gpuData[this._renderer.uid]=e,this._managedTexts.add(t),e}onTextUnload(t){const e=t._gpuData[this._renderer.uid];if(!e)return;const{canvasText:n}=this._renderer;n.getReferenceCount(e.currentKey)>0?n.decreaseReferenceCount(e.currentKey):e.texture&&n.returnTexture(e.texture)}destroy(){this._managedTexts.destroy(),this._renderer=null}}Fn.extension={type:[Dt.WebGLPipes,Dt.WebGPUPipes,Dt.CanvasPipes],name:"text"};class An{constructor(t,e){this._activeTextures={},this._renderer=t,this._retainCanvasContext=e}getTexture(t,e,n,r){typeof t=="string"&&(Ct("8.0.0","CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments"),t={text:t,style:n,resolution:e}),t.style instanceof se||(t.style=new se(t.style)),typeof t.text!="string"&&(t.text=t.text.toString());const{text:s,style:o,textureStyle:c,autoGenerateMipmaps:l}=t,a=t.resolution??this._renderer.resolution,{frame:u,canvasAndContext:f}=Et.getCanvasAndContext({text:s,style:o,resolution:a}),d=Ur(f.canvas,u.width,u.height,a,l,c?.scaleMode);if(o.trim&&(u.pad(o.padding),d.frame.copyFrom(u),d.frame.scale(1/a),d.updateUvs()),o.filters){const g=this._applyFilters(d,o.filters);return this.returnTexture(d),Et.returnCanvasAndContext(f),g}return this._renderer.texture.initSource(d._source),this._retainCanvasContext||Et.returnCanvasAndContext(f),d}returnTexture(t){const e=t.source,n=e.resource;if(this._retainCanvasContext&&n?.getContext){const r=n.getContext("2d");r&&Et.returnCanvasAndContext({canvas:n,context:r})}e.resource=null,e.uploadMethodId="unknown",e.alphaMode="no-premultiply-alpha",ye.returnTexture(t)}renderTextToCanvas(){Ct("8.10.0","CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead")}getManagedTexture(t){t._resolution=t._autoResolution?this._renderer.resolution:t.resolution;const e=t.styleKey;if(this._activeTextures[e])return this._increaseReferenceCount(e),this._activeTextures[e].texture;const n=this.getTexture({text:t.text,style:t.style,resolution:t._resolution,textureStyle:t.textureStyle,autoGenerateMipmaps:t.autoGenerateMipmaps});return this._activeTextures[e]={texture:n,usageCount:1},n}decreaseReferenceCount(t){const e=this._activeTextures[t];e&&(e.usageCount--,e.usageCount===0&&(this.returnTexture(e.texture),this._activeTextures[t]=null))}getReferenceCount(t){return this._activeTextures[t]?.usageCount??0}_increaseReferenceCount(t){this._activeTextures[t].usageCount++}_applyFilters(t,e){const n=this._renderer.renderTarget.renderTarget,r=this._renderer.filter.generateFilteredTexture({texture:t,filters:e});return this._renderer.renderTarget.bind({target:n,clear:!1}),r}destroy(){this._renderer=null;for(const t in this._activeTextures)this._activeTextures[t]&&this.returnTexture(this._activeTextures[t].texture);this._activeTextures=null}}class In extends An{constructor(t){super(t,!0)}}In.extension={type:[Dt.CanvasSystem],name:"canvasText"};class zn extends An{constructor(t){super(t,!1)}}zn.extension={type:[Dt.WebGLSystem,Dt.WebGPUSystem],name:"canvasText"};Oe.add(In);Oe.add(zn);Oe.add(Fn);class Rt extends $r{constructor(...t){const e=qr(t,"Text");super(e,se),this.renderPipeId="text",e.textureStyle&&(this.textureStyle=e.textureStyle instanceof be?e.textureStyle:new be(e.textureStyle),vo(this.textureStyle)),this.autoGenerateMipmaps=e.autoGenerateMipmaps??Br.defaultOptions.autoGenerateMipmaps}updateBounds(){const t=this._bounds,e=this._anchor;let n=0,r=0;if(this._style.trim){const{frame:s,canvasAndContext:o}=Et.getCanvasAndContext({text:this.text,style:this._style,resolution:1});Et.returnCanvasAndContext(o),n=s.width,r=s.height}else{const s=kt.measureText(this._text,this._style);n=s.width,r=s.height}t.minX=-e._x*n,t.maxX=t.minX+n,t.minY=-e._y*r,t.maxY=t.minY+r}}var wo=`precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uSize;
uniform vec3 uColor;
uniform float uReplaceColor;

uniform vec4 uInputSize;

vec2 mapCoord( vec2 coord )
{
    coord *= uInputSize.xy;
    coord += uInputSize.zw;

    return coord;
}

vec2 unmapCoord( vec2 coord )
{
    coord -= uInputSize.zw;
    coord /= uInputSize.xy;

    return coord;
}

vec2 pixelate(vec2 coord, vec2 size)
{
    return floor(coord / size) * size;
}

vec2 getMod(vec2 coord, vec2 size)
{
    return mod(coord, size) / size;
}

float character(float n, vec2 p)
{
    p = floor(p*vec2(4.0, 4.0) + 2.5);

    if (clamp(p.x, 0.0, 4.0) == p.x)
    {
        if (clamp(p.y, 0.0, 4.0) == p.y)
        {
            if (int(mod(n/exp2(p.x + 5.0*p.y), 2.0)) == 1) return 1.0;
        }
    }
    return 0.0;
}

void main()
{
    vec2 coord = mapCoord(vTextureCoord);

    // get the grid position
    vec2 pixCoord = pixelate(coord, vec2(uSize));
    pixCoord = unmapCoord(pixCoord);

    // sample the color at grid position
    vec4 color = texture(uTexture, pixCoord);

    // brightness of the color as it's perceived by the human eye
    float gray = 0.3 * color.r + 0.59 * color.g + 0.11 * color.b;

    // determine the character to use
    float n =  65536.0;             // .
    if (gray > 0.2) n = 65600.0;    // :
    if (gray > 0.3) n = 332772.0;   // *
    if (gray > 0.4) n = 15255086.0; // o
    if (gray > 0.5) n = 23385164.0; // &
    if (gray > 0.6) n = 15252014.0; // 8
    if (gray > 0.7) n = 13199452.0; // @
    if (gray > 0.8) n = 11512810.0; // #

    // get the mod..
    vec2 modd = getMod(coord, vec2(uSize));

    finalColor = (uReplaceColor > 0.5 ? vec4(uColor, 1.) : color) * character( n, vec2(-1.0) + modd * 2.0);
}
`,So=`struct AsciiUniforms {
    uSize: f32,
    uColor: vec3<f32>,
    uReplaceColor: f32,
};

struct GlobalFilterUniforms {
    uInputSize:vec4<f32>,
    uInputPixel:vec4<f32>,
    uInputClamp:vec4<f32>,
    uOutputFrame:vec4<f32>,
    uGlobalFrame:vec4<f32>,
    uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> asciiUniforms : AsciiUniforms;

@fragment
fn mainFragment(
    @location(0) uv: vec2<f32>,
    @builtin(position) position: vec4<f32>
) -> @location(0) vec4<f32> {
    let pixelSize: f32 = asciiUniforms.uSize;
    let coord: vec2<f32> = mapCoord(uv);

    // get the rounded color..
    var pixCoord: vec2<f32> = pixelate(coord, vec2<f32>(pixelSize));
    pixCoord = unmapCoord(pixCoord);

    var color = textureSample(uTexture, uSampler, pixCoord);

    // determine the character to use
    let gray: f32 = 0.3 * color.r + 0.59 * color.g + 0.11 * color.b;
    
    var n: f32 = 65536.0; // .
    if (gray > 0.2) {
        n = 65600.0;    // :
    }
    if (gray > 0.3) {
        n = 332772.0;   // *
    }
    if (gray > 0.4) {
        n = 15255086.0; // o
    }
    if (gray > 0.5) {
        n = 23385164.0; // &
    }
    if (gray > 0.6) {
        n = 15252014.0; // 8
    }
    if (gray > 0.7) {
        n = 13199452.0; // @
    }
    if (gray > 0.8) {
        n = 11512810.0; // #
    }

    // get the mod..
    let modd: vec2<f32> = getMod(coord, vec2<f32>(pixelSize));
    return select(color, vec4<f32>(asciiUniforms.uColor, 1.), asciiUniforms.uReplaceColor > 0.5) * character(n, vec2<f32>(-1.0) + modd * 2.0);
}

fn pixelate(coord: vec2<f32>, size: vec2<f32>) -> vec2<f32>
{
    return floor( coord / size ) * size;
}

fn getMod(coord: vec2<f32>, size: vec2<f32>) -> vec2<f32>
{
    return moduloVec2( coord , size) / size;
}

fn character(n: f32, p: vec2<f32>) -> f32
{
    var q: vec2<f32> = floor(p*vec2<f32>(4.0, 4.0) + 2.5);

    if (clamp(q.x, 0.0, 4.0) == q.x)
    {
        if (clamp(q.y, 0.0, 4.0) == q.y)
        {
        if (i32(modulo(n/exp2(q.x + 5.0*q.y), 2.0)) == 1)
        {
            return 1.0;
        }
        }
    }

    return 0.0;
}

fn modulo(x: f32, y: f32) -> f32
{
  return x - y * floor(x/y);
}

fn moduloVec2(x: vec2<f32>, y: vec2<f32>) -> vec2<f32>
{
  return x - y * floor(x/y);
}

fn mapCoord(coord: vec2<f32> ) -> vec2<f32>
{
    var mappedCoord: vec2<f32> = coord;
    mappedCoord *= gfu.uInputSize.xy;
    mappedCoord += gfu.uOutputFrame.xy;
    return mappedCoord;
}

fn unmapCoord(coord: vec2<f32> ) -> vec2<f32>
{
    var mappedCoord: vec2<f32> = coord;
    mappedCoord -= gfu.uOutputFrame.xy;
    mappedCoord /= gfu.uInputSize.xy;
    return mappedCoord;
}`,Mo=Object.defineProperty,_o=(i,t,e)=>t in i?Mo(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,Se=(i,t,e)=>(_o(i,typeof t!="symbol"?t+"":t,e),e);const On=class Wn extends ut{constructor(...t){let e=t[0]??{};typeof e=="number"&&(Ct("6.0.0","AsciiFilter constructor params are now options object. See params: { size, color, replaceColor }"),e={size:e});const n=e?.color&&e.replaceColor!==!1;e={...Wn.DEFAULT_OPTIONS,...e};const r=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:So,entryPoint:"mainFragment"}}),s=pt.from({vertex:vt,fragment:wo,name:"ascii-filter"});super({gpuProgram:r,glProgram:s,resources:{asciiUniforms:{uSize:{value:e.size,type:"f32"},uColor:{value:new Float32Array(3),type:"vec3<f32>"},uReplaceColor:{value:Number(n),type:"f32"}}}}),Se(this,"uniforms"),Se(this,"_color"),this.uniforms=this.resources.asciiUniforms.uniforms,this._color=new ft,this.color=e.color??16777215}get size(){return this.uniforms.uSize}set size(t){this.uniforms.uSize=t}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,r]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=r}get replaceColor(){return this.uniforms.uReplaceColor>.5}set replaceColor(t){this.uniforms.uReplaceColor=t?1:0}};Se(On,"DEFAULT_OPTIONS",{size:8,color:16777215,replaceColor:!1});let ko=On;var Co=`precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec2 uDimensions;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uStrength;

uniform vec4 uInputSize;
uniform vec4 uInputClamp;

void main()
{
    vec2 coord = vTextureCoord * uInputSize.xy;
    coord -= uCenter * uDimensions.xy;
    float distance = length(coord);

    if (distance < uRadius) {
        float percent = distance / uRadius;
        if (uStrength > 0.0) {
            coord *= mix(1.0, smoothstep(0.0, uRadius / distance, percent), uStrength * 0.75);
        } else {
            coord *= mix(1.0, pow(percent, 1.0 + uStrength * 0.75) * uRadius / distance, 1.0 - percent);
        }
    }

    coord += uCenter * uDimensions.xy;
    coord /= uInputSize.xy;
    vec2 clampedCoord = clamp(coord, uInputClamp.xy, uInputClamp.zw);
    vec4 color = texture(uTexture, clampedCoord);

    if (coord != clampedCoord) {
        color *= max(0.0, 1.0 - length(coord - clampedCoord));
    }

    finalColor = color;
}
`,To=`struct BulgePinchUniforms {
  uDimensions: vec2<f32>,
  uCenter: vec2<f32>,
  uRadius: f32,
  uStrength: f32,
};

struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> bulgePinchUniforms : BulgePinchUniforms;

@fragment
fn mainFragment(
  @builtin(position) position: vec4<f32>,
  @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {
  let dimensions: vec2<f32> = bulgePinchUniforms.uDimensions;
  let center: vec2<f32> = bulgePinchUniforms.uCenter;
  let radius: f32 = bulgePinchUniforms.uRadius;
  let strength: f32 = bulgePinchUniforms.uStrength;
  var coord: vec2<f32> = (uv * gfu.uInputSize.xy) - center * dimensions.xy;

  let distance: f32 = length(coord);

  if (distance < radius) {
      let percent: f32 = distance / radius;
      if (strength > 0.0) {
          coord *= mix(1.0, smoothstep(0.0, radius / distance, percent), strength * 0.75);
      } else {
          coord *= mix(1.0, pow(percent, 1.0 + strength * 0.75) * radius / distance, 1.0 - percent);
      }
  }
    coord += (center * dimensions.xy);
    coord /= gfu.uInputSize.xy;

    let clampedCoord: vec2<f32> = clamp(coord, gfu.uInputClamp.xy, gfu.uInputClamp.zw);
    var color: vec4<f32> = textureSample(uTexture, uSampler, clampedCoord);
    if (coord.x != clampedCoord.x && coord.y != clampedCoord.y) {
        color *= max(0.0, 1.0 - length(coord - clampedCoord));
    }

    return color;
}

fn compareVec2(x: vec2<f32>, y: vec2<f32>) -> bool
{
  if (x.x == y.x && x.y == y.y)
  {
    return true;
  }

  return false;
}`,Fo=Object.defineProperty,Ao=(i,t,e)=>t in i?Fo(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,Bn=(i,t,e)=>(Ao(i,typeof t!="symbol"?t+"":t,e),e);const Gn=class En extends ut{constructor(t){t={...En.DEFAULT_OPTIONS,...t};const e=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:To,entryPoint:"mainFragment"}}),n=pt.from({vertex:vt,fragment:Co,name:"bulge-pinch-filter"});super({gpuProgram:e,glProgram:n,resources:{bulgePinchUniforms:{uDimensions:{value:[0,0],type:"vec2<f32>"},uCenter:{value:{x:0,y:0},type:"vec2<f32>"},uRadius:{value:t.radius,type:"f32"},uStrength:{value:t.strength,type:"f32"}}}}),Bn(this,"uniforms"),this.uniforms=this.resources.bulgePinchUniforms.uniforms,Object.assign(this,t)}apply(t,e,n,r){this.uniforms.uDimensions[0]=e.frame.width,this.uniforms.uDimensions[1]=e.frame.height,t.applyFilter(this,e,n,r)}get center(){return this.uniforms.uCenter}set center(t){typeof t=="number"&&(t={x:t,y:t}),Array.isArray(t)&&(t={x:t[0],y:t[1]}),this.uniforms.uCenter=t}get centerX(){return this.uniforms.uCenter.x}set centerX(t){this.uniforms.uCenter.x=t}get centerY(){return this.uniforms.uCenter.y}set centerY(t){this.uniforms.uCenter.y=t}get radius(){return this.uniforms.uRadius}set radius(t){this.uniforms.uRadius=t}get strength(){return this.uniforms.uStrength}set strength(t){this.uniforms.uStrength=t}};Bn(Gn,"DEFAULT_OPTIONS",{center:{x:.5,y:.5},radius:100,strength:1});let Io=Gn;var zo=`in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec3 uColor;
uniform float uAlpha;

void main(void) {
    vec4 c = texture(uTexture, vTextureCoord);
    finalColor = vec4(mix(c.rgb, uColor * c.a, uAlpha), c.a);
}`,Oo=`struct ColorOverlayUniforms {
    uColor: vec3<f32>,
    uAlpha: f32,
};

@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> colorOverlayUniforms : ColorOverlayUniforms;

@fragment
fn mainFragment(
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {
    let c = textureSample(uTexture, uSampler, uv);
    return vec4<f32>(mix(c.rgb, colorOverlayUniforms.uColor.rgb * c.a, colorOverlayUniforms.uAlpha), c.a);
}
`,Wo=Object.defineProperty,Bo=(i,t,e)=>t in i?Wo(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,Me=(i,t,e)=>(Bo(i,typeof t!="symbol"?t+"":t,e),e);const Dn=class Rn extends ut{constructor(...t){let e=t[0]??{};(typeof e=="number"||Array.isArray(e)||e instanceof Float32Array)&&(Ct("6.0.0","ColorOverlayFilter constructor params are now options object. See params: { color, alpha }"),e={color:e},t[1]!==void 0&&(e.alpha=t[1])),e={...Rn.DEFAULT_OPTIONS,...e};const n=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:Oo,entryPoint:"mainFragment"}}),r=pt.from({vertex:vt,fragment:zo,name:"color-overlay-filter"});super({gpuProgram:n,glProgram:r,resources:{colorOverlayUniforms:{uColor:{value:new Float32Array(3),type:"vec3<f32>"},uAlpha:{value:e.alpha,type:"f32"}}}}),Me(this,"uniforms"),Me(this,"_color"),this.uniforms=this.resources.colorOverlayUniforms.uniforms,this._color=new ft,this.color=e.color??0}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,r]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=r}get alpha(){return this.uniforms.uAlpha}set alpha(t){this.uniforms.uAlpha=t}};Me(Dn,"DEFAULT_OPTIONS",{color:0,alpha:1});let Go=Dn;var Eo=`in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;

void main(void)
{
    float lum = length(texture(uTexture, vTextureCoord.xy).rgb);

    finalColor = vec4(1.0, 1.0, 1.0, 1.0);

    if (lum < 1.00)
    {
        if (mod(gl_FragCoord.x + gl_FragCoord.y, 10.0) == 0.0)
        {
            finalColor = vec4(0.0, 0.0, 0.0, 1.0);
        }
    }

    if (lum < 0.75)
    {
        if (mod(gl_FragCoord.x - gl_FragCoord.y, 10.0) == 0.0)
        {
            finalColor = vec4(0.0, 0.0, 0.0, 1.0);
        }
    }

    if (lum < 0.50)
    {
        if (mod(gl_FragCoord.x + gl_FragCoord.y - 5.0, 10.0) == 0.0)
        {
            finalColor = vec4(0.0, 0.0, 0.0, 1.0);
        }
    }

    if (lum < 0.3)
    {
        if (mod(gl_FragCoord.x - gl_FragCoord.y - 5.0, 10.0) == 0.0)
        {
            finalColor = vec4(0.0, 0.0, 0.0, 1.0);
        }
    }
}
`,Do=`@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;

@fragment
fn mainFragment(
    @location(0) uv: vec2<f32>,
    @builtin(position) position: vec4<f32>
) -> @location(0) vec4<f32> {
    let lum: f32 = length(textureSample(uTexture, uSampler, uv).rgb);

    if (lum < 1.00)
    {
        if (modulo(position.x + position.y, 10.0) == 0.0)
        {
            return vec4<f32>(0.0, 0.0, 0.0, 1.0);
        }
    }

    if (lum < 0.75)
    {
        if (modulo(position.x - position.y, 10.0) == 0.0)
        {
            return vec4<f32>(0.0, 0.0, 0.0, 1.0);
        }
    }

    if (lum < 0.50)
    {
        if (modulo(position.x + position.y - 5.0, 10.0) == 0.0)
        {
            return vec4<f32>(0.0, 0.0, 0.0, 1.0);
        }
    }

    if (lum < 0.3)
    {
        if (modulo(position.x - position.y - 5.0, 10.0) == 0.0)
        {
            return vec4<f32>(0.0, 0.0, 0.0, 1.0);
        }
    }

    return vec4<f32>(1.0);
}

fn modulo(x: f32, y: f32) -> f32
{
  return x - y * floor(x/y);
}`;class Ro extends ut{constructor(){const t=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:Do,entryPoint:"mainFragment"}}),e=pt.from({vertex:vt,fragment:Eo,name:"cross-hatch-filter"});super({gpuProgram:t,glProgram:e,resources:{}})}}var Uo=`precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec2 uStrength;
uniform vec3 uColor;
uniform float uKnockout;
uniform float uAlpha;

uniform vec4 uInputSize;
uniform vec4 uInputClamp;

const float PI = 3.14159265358979323846264;

// Hard-assignment of DIST and ANGLE_STEP_SIZE instead of using uDistance and uQuality to allow them to be use on GLSL loop conditions
const float DIST = __DIST__;
const float ANGLE_STEP_SIZE = min(__ANGLE_STEP_SIZE__, PI * 2.);
const float ANGLE_STEP_NUM = ceil(PI * 2. / ANGLE_STEP_SIZE);
const float MAX_TOTAL_ALPHA = ANGLE_STEP_NUM * DIST * (DIST + 1.) / 2.;

void main(void) {
    vec2 px = vec2(1.) / uInputSize.xy;

    float totalAlpha = 0.;

    vec2 direction;
    vec2 displaced;
    vec4 curColor;

    for (float angle = 0.; angle < PI * 2.; angle += ANGLE_STEP_SIZE) {
      direction = vec2(cos(angle), sin(angle)) * px;

      for (float curDistance = 0.; curDistance < DIST; curDistance++) {
          displaced = clamp(vTextureCoord + direction * (curDistance + 1.), uInputClamp.xy, uInputClamp.zw);
          curColor = texture(uTexture, displaced);
          totalAlpha += (DIST - curDistance) * curColor.a;
      }
    }
    
    curColor = texture(uTexture, vTextureCoord);

    vec4 glowColor = vec4(uColor, uAlpha);
    bool knockout = uKnockout > .5;
    float innerStrength = uStrength[0];
    float outerStrength = uStrength[1];

    float alphaRatio = totalAlpha / MAX_TOTAL_ALPHA;
    float innerGlowAlpha = (1. - alphaRatio) * innerStrength * curColor.a * uAlpha;
    float innerGlowStrength = min(1., innerGlowAlpha);
    
    vec4 innerColor = mix(curColor, glowColor, innerGlowStrength);
    float outerGlowAlpha = alphaRatio * outerStrength * (1. - curColor.a) * uAlpha;
    float outerGlowStrength = min(1. - innerColor.a, outerGlowAlpha);
    vec4 outerGlowColor = outerGlowStrength * glowColor.rgba;

    if (knockout) {
      float resultAlpha = outerGlowAlpha + innerGlowAlpha;
      finalColor = vec4(glowColor.rgb * resultAlpha, resultAlpha);
    }
    else {
      finalColor = innerColor + outerGlowColor;
    }
}
`,Lo=`struct GlowUniforms {
  uDistance: f32,
  uStrength: vec2<f32>,
  uColor: vec3<f32>,
  uAlpha: f32,
  uQuality: f32,
  uKnockout: f32,
};

struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> glowUniforms : GlowUniforms;

@fragment
fn mainFragment(
  @builtin(position) position: vec4<f32>,
  @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {
  let quality = glowUniforms.uQuality;
  let distance = glowUniforms.uDistance;

  let dist: f32 = glowUniforms.uDistance;
  let angleStepSize: f32 = min(1. / quality / distance, PI * 2.0);
  let angleStepNum: f32 = ceil(PI * 2.0 / angleStepSize);

  let px: vec2<f32> = vec2<f32>(1.0 / gfu.uInputSize.xy);

  var totalAlpha: f32 = 0.0;

  var direction: vec2<f32>;
  var displaced: vec2<f32>;
  var curColor: vec4<f32>;

  for (var angle = 0.0; angle < PI * 2.0; angle += angleStepSize) {
    direction = vec2<f32>(cos(angle), sin(angle)) * px;
    for (var curDistance = 0.0; curDistance < dist; curDistance+=1) {
      displaced = vec2<f32>(clamp(uv + direction * (curDistance + 1.0), gfu.uInputClamp.xy, gfu.uInputClamp.zw));
      curColor = textureSample(uTexture, uSampler, displaced);
      totalAlpha += (dist - curDistance) * curColor.a;
    }
  }
    
  curColor = textureSample(uTexture, uSampler, uv);

  let glowColorRGB = glowUniforms.uColor;
  let glowAlpha = glowUniforms.uAlpha;
  let glowColor = vec4<f32>(glowColorRGB, glowAlpha);
  let knockout: bool = glowUniforms.uKnockout > 0.5;
  let innerStrength = glowUniforms.uStrength[0];
  let outerStrength = glowUniforms.uStrength[1];

  let alphaRatio: f32 = (totalAlpha / (angleStepNum * dist * (dist + 1.0) / 2.0));
  let innerGlowAlpha: f32 = (1.0 - alphaRatio) * innerStrength * curColor.a * glowAlpha;
  let innerGlowStrength: f32 = min(1.0, innerGlowAlpha);
  
  let innerColor: vec4<f32> = mix(curColor, glowColor, innerGlowStrength);
  let outerGlowAlpha: f32 = alphaRatio * outerStrength * (1. - curColor.a) * glowAlpha;
  let outerGlowStrength: f32 = min(1.0 - innerColor.a, outerGlowAlpha);
  let outerGlowColor: vec4<f32> = outerGlowStrength * glowColor.rgba;
  
  if (knockout) {
    let resultAlpha: f32 = outerGlowAlpha + innerGlowAlpha;
    return vec4<f32>(glowColor.rgb * resultAlpha, resultAlpha);
  }
  else {
    return innerColor + outerGlowColor;
  }
}

const PI: f32 = 3.14159265358979323846264;`,Ho=Object.defineProperty,No=(i,t,e)=>t in i?Ho(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,_e=(i,t,e)=>(No(i,typeof t!="symbol"?t+"":t,e),e);const Un=class Ln extends ut{constructor(t){t={...Ln.DEFAULT_OPTIONS,...t};const e=t.distance??10,n=t.quality??.1,r=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:Lo,entryPoint:"mainFragment"}}),s=pt.from({vertex:vt,fragment:Uo.replace(/__ANGLE_STEP_SIZE__/gi,`${(1/n/e).toFixed(7)}`).replace(/__DIST__/gi,`${e.toFixed(0)}.0`),name:"glow-filter"});super({gpuProgram:r,glProgram:s,resources:{glowUniforms:{uDistance:{value:e,type:"f32"},uStrength:{value:[t.innerStrength,t.outerStrength],type:"vec2<f32>"},uColor:{value:new Float32Array(3),type:"vec3<f32>"},uAlpha:{value:t.alpha,type:"f32"},uQuality:{value:n,type:"f32"},uKnockout:{value:t?.knockout??!1?1:0,type:"f32"}}},padding:e}),_e(this,"uniforms"),_e(this,"_color"),this.uniforms=this.resources.glowUniforms.uniforms,this._color=new ft,this.color=t.color??16777215}get distance(){return this.uniforms.uDistance}set distance(t){this.uniforms.uDistance=this.padding=t}get innerStrength(){return this.uniforms.uStrength[0]}set innerStrength(t){this.uniforms.uStrength[0]=t}get outerStrength(){return this.uniforms.uStrength[1]}set outerStrength(t){this.uniforms.uStrength[1]=t}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,r]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=r}get alpha(){return this.uniforms.uAlpha}set alpha(t){this.uniforms.uAlpha=t}get quality(){return this.uniforms.uQuality}set quality(t){this.uniforms.uQuality=t}get knockout(){return this.uniforms.uKnockout===1}set knockout(t){this.uniforms.uKnockout=t?1:0}};_e(Un,"DEFAULT_OPTIONS",{distance:10,outerStrength:4,innerStrength:0,color:16777215,alpha:1,quality:.1,knockout:!1});let tn=Un;var Vo=`precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uMirror;
uniform float uBoundary;
uniform vec2 uAmplitude;
uniform vec2 uWavelength;
uniform vec2 uAlpha;
uniform float uTime;
uniform vec2 uDimensions;

uniform vec4 uInputSize;
uniform vec4 uInputClamp;

float rand(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

void main(void)
{
    vec2 pixelCoord = vTextureCoord.xy * uInputSize.xy;
    vec2 coord = pixelCoord / uDimensions;

    if (coord.y < uBoundary) {
        finalColor = texture(uTexture, vTextureCoord);
        return;
    }

    float k = (coord.y - uBoundary) / (1. - uBoundary + 0.0001);
    float areaY = uBoundary * uDimensions.y / uInputSize.y;
    float v = areaY + areaY - vTextureCoord.y;
    float y = uMirror > 0.5 ? v : vTextureCoord.y;

    float _amplitude = ((uAmplitude.y - uAmplitude.x) * k + uAmplitude.x ) / uInputSize.x;
    float _waveLength = ((uWavelength.y - uWavelength.x) * k + uWavelength.x) / uInputSize.y;
    float _alpha = (uAlpha.y - uAlpha.x) * k + uAlpha.x;

    float x = vTextureCoord.x + cos(v * 6.28 / _waveLength - uTime) * _amplitude;
    x = clamp(x, uInputClamp.x, uInputClamp.z);

    vec4 color = texture(uTexture, vec2(x, y));

    finalColor = color * _alpha;
}
`,$o=`struct ReflectionUniforms {
  uMirror: f32,
  uBoundary: f32,
  uAmplitude: vec2<f32>,
  uWavelength: vec2<f32>,
  uAlpha: vec2<f32>,
  uTime: f32,
  uDimensions: vec2<f32>,
};

struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> reflectionUniforms : ReflectionUniforms;

@fragment
fn mainFragment(
  @builtin(position) position: vec4<f32>,
  @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {
  let uDimensions: vec2<f32> = reflectionUniforms.uDimensions;
  let uBoundary: f32 = reflectionUniforms.uBoundary;
  let uMirror: bool = reflectionUniforms.uMirror > 0.5;
  let uAmplitude: vec2<f32> = reflectionUniforms.uAmplitude;
  let uWavelength: vec2<f32> = reflectionUniforms.uWavelength;
  let uAlpha: vec2<f32> = reflectionUniforms.uAlpha;
  let uTime: f32 = reflectionUniforms.uTime;

  let pixelCoord: vec2<f32> = uv * gfu.uInputSize.xy;
  let coord: vec2<f32> = pixelCoord /uDimensions;
  var returnColorOnly: bool = false;

  if (coord.y < uBoundary) {
    returnColorOnly = true;
  }

  let k: f32 = (coord.y - uBoundary) / (1. - uBoundary + 0.0001);
  let areaY: f32 = uBoundary * uDimensions.y / gfu.uInputSize.y;
  let v: f32 = areaY + areaY - uv.y;
  let y: f32 = select(uv.y, v, uMirror);

  let amplitude: f32 = ((uAmplitude.y - uAmplitude.x) * k + uAmplitude.x ) / gfu.uInputSize.x;
  let waveLength: f32 = ((uWavelength.y - uWavelength.x) * k + uWavelength.x) / gfu.uInputSize.y;
  let alpha: f32 = select((uAlpha.y - uAlpha.x) * k + uAlpha.x, 1., returnColorOnly);

  var x: f32 = uv.x + cos(v * 6.28 / waveLength - uTime) * amplitude;
  x = clamp(x, gfu.uInputClamp.x, gfu.uInputClamp.z);
  
  return textureSample(uTexture, uSampler, select(vec2<f32>(x, y), uv, returnColorOnly)) * alpha;
}

fn rand(co: vec2<f32>) -> f32 
{
  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}`,qo=Object.defineProperty,Ko=(i,t,e)=>t in i?qo(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,ke=(i,t,e)=>(Ko(i,typeof t!="symbol"?t+"":t,e),e);const Hn=class Nn extends ut{constructor(t){t={...Nn.DEFAULT_OPTIONS,...t};const e=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:$o,entryPoint:"mainFragment"}}),n=pt.from({vertex:vt,fragment:Vo,name:"reflection-filter"});super({gpuProgram:e,glProgram:n,resources:{reflectionUniforms:{uMirror:{value:t.mirror?1:0,type:"f32"},uBoundary:{value:t.boundary,type:"f32"},uAmplitude:{value:t.amplitude,type:"vec2<f32>"},uWavelength:{value:t.waveLength,type:"vec2<f32>"},uAlpha:{value:t.alpha,type:"vec2<f32>"},uTime:{value:t.time,type:"f32"},uDimensions:{value:new Float32Array(2),type:"vec2<f32>"}}}}),ke(this,"uniforms"),ke(this,"time",0),this.uniforms=this.resources.reflectionUniforms.uniforms,Object.assign(this,t)}apply(t,e,n,r){this.uniforms.uDimensions[0]=e.frame.width,this.uniforms.uDimensions[1]=e.frame.height,this.uniforms.uTime=this.time,t.applyFilter(this,e,n,r)}get mirror(){return this.uniforms.uMirror>.5}set mirror(t){this.uniforms.uMirror=t?1:0}get boundary(){return this.uniforms.uBoundary}set boundary(t){this.uniforms.uBoundary=t}get amplitude(){return Array.from(this.uniforms.uAmplitude)}set amplitude(t){this.uniforms.uAmplitude[0]=t[0],this.uniforms.uAmplitude[1]=t[1]}get amplitudeStart(){return this.uniforms.uAmplitude[0]}set amplitudeStart(t){this.uniforms.uAmplitude[0]=t}get amplitudeEnd(){return this.uniforms.uAmplitude[1]}set amplitudeEnd(t){this.uniforms.uAmplitude[1]=t}get waveLength(){return Array.from(this.uniforms.uWavelength)}set waveLength(t){this.uniforms.uWavelength[0]=t[0],this.uniforms.uWavelength[1]=t[1]}get wavelengthStart(){return this.uniforms.uWavelength[0]}set wavelengthStart(t){this.uniforms.uWavelength[0]=t}get wavelengthEnd(){return this.uniforms.uWavelength[1]}set wavelengthEnd(t){this.uniforms.uWavelength[1]=t}get alpha(){return Array.from(this.uniforms.uAlpha)}set alpha(t){this.uniforms.uAlpha[0]=t[0],this.uniforms.uAlpha[1]=t[1]}get alphaStart(){return this.uniforms.uAlpha[0]}set alphaStart(t){this.uniforms.uAlpha[0]=t}get alphaEnd(){return this.uniforms.uAlpha[1]}set alphaEnd(t){this.uniforms.uAlpha[1]=t}};ke(Hn,"DEFAULT_OPTIONS",{mirror:!0,boundary:.5,amplitude:[0,20],waveLength:[30,100],alpha:[1,1],time:0});let Yo=Hn;var Xo=`
precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec2 uCenter;
uniform float uTime;
uniform float uSpeed;
uniform vec4 uWave;

uniform vec4 uInputSize;
uniform vec4 uInputClamp;

const float PI = 3.14159;

void main()
{
    float uAmplitude = uWave[0];
    float uWavelength = uWave[1];
    float uBrightness = uWave[2];
    float uRadius = uWave[3];

    float halfWavelength = uWavelength * 0.5 / uInputSize.x;
    float maxRadius = uRadius / uInputSize.x;
    float currentRadius = uTime * uSpeed / uInputSize.x;

    float fade = 1.0;

    if (maxRadius > 0.0) {
        if (currentRadius > maxRadius) {
            finalColor = texture(uTexture, vTextureCoord);
            return;
        }
        fade = 1.0 - pow(currentRadius / maxRadius, 2.0);
    }

    vec2 dir = vec2(vTextureCoord - uCenter / uInputSize.xy);
    dir.y *= uInputSize.y / uInputSize.x;
    float dist = length(dir);

    if (dist <= 0.0 || dist < currentRadius - halfWavelength || dist > currentRadius + halfWavelength) {
        finalColor = texture(uTexture, vTextureCoord);
        return;
    }

    vec2 diffUV = normalize(dir);

    float diff = (dist - currentRadius) / halfWavelength;

    float p = 1.0 - pow(abs(diff), 2.0);

    // float powDiff = diff * pow(p, 2.0) * ( amplitude * fade );
    float powDiff = 1.25 * sin(diff * PI) * p * ( uAmplitude * fade );

    vec2 offset = diffUV * powDiff / uInputSize.xy;

    // Do clamp :
    vec2 coord = vTextureCoord + offset;
    vec2 clampedCoord = clamp(coord, uInputClamp.xy, uInputClamp.zw);
    vec4 color = texture(uTexture, clampedCoord);
    if (coord != clampedCoord) {
        color *= max(0.0, 1.0 - length(coord - clampedCoord));
    }

    // No clamp :
    // finalColor = texture(uTexture, vTextureCoord + offset);

    color.rgb *= 1.0 + (uBrightness - 1.0) * p * fade;

    finalColor = color;
}
`,jo=`
struct ShockWaveUniforms {
    uTime: f32,
    uOffset: vec2<f32>,
    uSpeed: f32,
    uWave: vec4<f32>,
};

struct GlobalFilterUniforms {
    uInputSize:vec4<f32>,
    uInputPixel:vec4<f32>,
    uInputClamp:vec4<f32>,
    uOutputFrame:vec4<f32>,
    uGlobalFrame:vec4<f32>,
    uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> shockwaveUniforms : ShockWaveUniforms;

@fragment
fn mainFragment(
    @builtin(position) position: vec4<f32>,
    @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {

    let uTime = shockwaveUniforms.uTime;
    let uOffset = shockwaveUniforms.uOffset;
    let uSpeed = shockwaveUniforms.uSpeed;
    let uAmplitude = shockwaveUniforms.uWave[0];
    let uWavelength = shockwaveUniforms.uWave[1];
    let uBrightness = shockwaveUniforms.uWave[2];
    let uRadius = shockwaveUniforms.uWave[3];
    let halfWavelength: f32 = uWavelength * 0.5 / gfu.uInputSize.x;
    let maxRadius: f32 = uRadius / gfu.uInputSize.x;
    let currentRadius: f32 = uTime * uSpeed / gfu.uInputSize.x;
    var fade: f32 = 1.0;
    var returnColorOnly: bool = false;
    
    if (maxRadius > 0.0) {
        if (currentRadius > maxRadius) {
            returnColorOnly = true;
        }
        fade = 1.0 - pow(currentRadius / maxRadius, 2.0);
    }
    var dir: vec2<f32> = vec2<f32>(uv - uOffset / gfu.uInputSize.xy);
    dir.y *= gfu.uInputSize.y / gfu.uInputSize.x;

    let dist:f32 = length(dir);

    if (dist <= 0.0 || dist < currentRadius - halfWavelength || dist > currentRadius + halfWavelength) {
        returnColorOnly = true;
    }

    let diffUV: vec2<f32> = normalize(dir);
    let diff: f32 = (dist - currentRadius) / halfWavelength;
    let p: f32 = 1.0 - pow(abs(diff), 2.0);
    let powDiff: f32 = 1.25 * sin(diff * PI) * p * ( uAmplitude * fade );
    let offset: vec2<f32> = diffUV * powDiff / gfu.uInputSize.xy;
    // Do clamp :
    let coord: vec2<f32> = uv + offset;
    let clampedCoord: vec2<f32> = clamp(coord, gfu.uInputClamp.xy, gfu.uInputClamp.zw);

    var clampedColor: vec4<f32> = textureSample(uTexture, uSampler, clampedCoord);
    
    if (boolVec2(coord, clampedCoord)) 
    {
        clampedColor *= max(0.0, 1.0 - length(coord - clampedCoord));
    }
    // No clamp :
    var finalColor = clampedColor;

    return select(finalColor, textureSample(uTexture, uSampler, uv), returnColorOnly);
}

fn boolVec2(x: vec2<f32>, y: vec2<f32>) -> bool
{
    if (x.x == y.x && x.y == y.y)
    {
        return true;
    }
    
    return false;
}

const PI: f32 = 3.14159265358979323846264;
`,Qo=Object.defineProperty,Zo=(i,t,e)=>t in i?Qo(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,Ce=(i,t,e)=>(Zo(i,typeof t!="symbol"?t+"":t,e),e);const Vn=class $n extends ut{constructor(...t){let e=t[0]??{};(Array.isArray(e)||"x"in e&&"y"in e)&&(Ct("6.0.0","ShockwaveFilter constructor params are now options object. See params: { center, speed, amplitude, wavelength, brightness, radius, time }"),e={center:e,...t[1]},t[2]!==void 0&&(e.time=t[2])),e={...$n.DEFAULT_OPTIONS,...e};const n=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:jo,entryPoint:"mainFragment"}}),r=pt.from({vertex:vt,fragment:Xo,name:"shockwave-filter"});super({gpuProgram:n,glProgram:r,resources:{shockwaveUniforms:{uTime:{value:e.time,type:"f32"},uCenter:{value:e.center,type:"vec2<f32>"},uSpeed:{value:e.speed,type:"f32"},uWave:{value:new Float32Array(4),type:"vec4<f32>"}}}}),Ce(this,"uniforms"),Ce(this,"time"),this.time=0,this.uniforms=this.resources.shockwaveUniforms.uniforms,Object.assign(this,e)}apply(t,e,n,r){this.uniforms.uTime=this.time,t.applyFilter(this,e,n,r)}get center(){return this.uniforms.uCenter}set center(t){Array.isArray(t)&&(t={x:t[0],y:t[1]}),this.uniforms.uCenter=t}get centerX(){return this.uniforms.uCenter.x}set centerX(t){this.uniforms.uCenter.x=t}get centerY(){return this.uniforms.uCenter.y}set centerY(t){this.uniforms.uCenter.y=t}get speed(){return this.uniforms.uSpeed}set speed(t){this.uniforms.uSpeed=t}get amplitude(){return this.uniforms.uWave[0]}set amplitude(t){this.uniforms.uWave[0]=t}get wavelength(){return this.uniforms.uWave[1]}set wavelength(t){this.uniforms.uWave[1]=t}get brightness(){return this.uniforms.uWave[2]}set brightness(t){this.uniforms.uWave[2]=t}get radius(){return this.uniforms.uWave[3]}set radius(t){this.uniforms.uWave[3]=t}};Ce(Vn,"DEFAULT_OPTIONS",{center:{x:0,y:0},speed:500,amplitude:30,wavelength:160,brightness:1,radius:-1});let Te=Vn;var Jo=`precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec2 uBlur;
uniform vec2 uStart;
uniform vec2 uEnd;
uniform vec2 uDelta;
uniform vec4 uInputSize;

float random(vec3 scale, float seed)
{
    return fract(sin(dot(gl_FragCoord.xyz + seed, scale)) * 43758.5453 + seed);
}

void main(void)
{
    vec4 color = vec4(0.0);
    float total = 0.0;

    float blur = uBlur[0];
    float gradientBlur = uBlur[1];

    float offset = random(vec3(12.9898, 78.233, 151.7182), 0.0);
    vec2 normal = normalize(vec2(uStart.y - uEnd.y, uEnd.x - uStart.x));
    float radius = smoothstep(0.0, 1.0, abs(dot(vTextureCoord * uInputSize.xy - uStart, normal)) / gradientBlur) * blur;

    for (float t = -30.0; t <= 30.0; t++)
    {
        float percent = (t + offset - 0.5) / 30.0;
        float weight = 1.0 - abs(percent);
        vec4 sample = texture(uTexture, vTextureCoord + uDelta / uInputSize.xy * percent * radius);
        sample.rgb *= sample.a;
        color += sample * weight;
        total += weight;
    }

    color /= total;
    color.rgb /= color.a + 0.00001;

    finalColor = color;
}
`,Po=`struct TiltShiftUniforms {
  uBlur: vec2<f32>,
  uStart: vec2<f32>,
  uEnd: vec2<f32>,
  uDelta: vec2<f32>,
};

struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> tiltShiftUniforms : TiltShiftUniforms;

@fragment
fn mainFragment(
  @builtin(position) position: vec4<f32>,
  @location(0) uv : vec2<f32>
) -> @location(0) vec4<f32> {
  let uBlur = tiltShiftUniforms.uBlur[0];
  let uBlurGradient = tiltShiftUniforms.uBlur[1];
  let uStart = tiltShiftUniforms.uStart;
  let uEnd = tiltShiftUniforms.uEnd;
  let uDelta = tiltShiftUniforms.uDelta;

  var color: vec4<f32> = vec4<f32>(0.0);
  var total: f32 = 0.0;

  let offset: f32 = random(position, vec3<f32>(12.9898, 78.233, 151.7182), 0.0);
  let normal: vec2<f32> = normalize(vec2<f32>(uStart.y - uEnd.y, uEnd.x - uStart.x));
  let radius: f32 = smoothstep(0.0, 1.0, abs(dot(uv * gfu.uInputSize.xy - uStart, normal)) / uBlurGradient) * uBlur;

  for (var t: f32 = -30.0; t <= 30.0; t += 1.0)
  {
    var percent: f32 = (t + offset - 0.5) / 30.0;
    var weight: f32 = 1.0 - abs(percent);
    var sample: vec4<f32> = textureSample(uTexture, uSampler, uv + uDelta / gfu.uInputSize.xy * percent * radius);
    sample = vec4<f32>(sample.xyz * sample.a, sample.a); // multiply sample.rgb with sample.a
    color += sample * weight;
    total += weight;
  }

  color /= total;
  color = vec4<f32>(color.xyz / (color.a + 0.00001), color.a); // divide color.rgb by color.a + 0.00001

  return color;
}


fn random(position: vec4<f32>, scale: vec3<f32>, seed: f32) -> f32
{
  return fract(sin(dot(position.xyz + seed, scale)) * 43758.5453 + seed);
}`,ti=Object.defineProperty,ei=(i,t,e)=>t in i?ti(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,Fe=(i,t,e)=>(ei(i,typeof t!="symbol"?t+"":t,e),e);const qn=class Kn extends ut{constructor(t){const{width:e,height:n}=Rr.defaultOptions;t={...Kn.DEFAULT_OPTIONS,start:{x:0,y:n/2},end:{x:e,y:n/2},...t};const r=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:Po,entryPoint:"mainFragment"}}),s=pt.from({vertex:vt,fragment:Jo,name:"tilt-shift-axis-filter"});super({gpuProgram:r,glProgram:s,resources:{tiltShiftUniforms:{uBlur:{value:new Float32Array([t.blur,t.gradientBlur]),type:"vec2<f32>"},uStart:{value:t.start,type:"vec2<f32>"},uEnd:{value:t.end,type:"vec2<f32>"},uDelta:{value:new Float32Array([0,0]),type:"vec2<f32>"}}}}),Fe(this,"uniforms"),Fe(this,"_tiltAxis"),this.uniforms=this.resources.tiltShiftUniforms.uniforms,this._tiltAxis=t.axis}updateDelta(){if(this.uniforms.uDelta[0]=0,this.uniforms.uDelta[1]=0,this._tiltAxis===void 0)return;const t=this.uniforms.uEnd,e=this.uniforms.uStart,n=t.x-e.x,r=t.y-e.y,s=Math.sqrt(n*n+r*r),o=this._tiltAxis==="vertical";this.uniforms.uDelta[0]=o?-r/s:n/s,this.uniforms.uDelta[1]=o?n/s:r/s}};Fe(qn,"DEFAULT_OPTIONS",{blur:100,gradientBlur:600});let he=qn;var ni=Object.defineProperty,ri=(i,t,e)=>t in i?ni(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,oi=(i,t,e)=>(ri(i,t+"",e),e);class ii extends he{constructor(t){t={...he.DEFAULT_OPTIONS,...t},super({...t,axis:"horizontal"}),oi(this,"_tiltShiftYFilter"),this._tiltShiftYFilter=new he({...t,axis:"vertical"}),this.updateDelta(),Object.assign(this,t)}apply(t,e,n,r){const s=ye.getSameSizeTexture(e);t.applyFilter(this,e,s,!0),t.applyFilter(this._tiltShiftYFilter,s,n,r),ye.returnTexture(s)}updateDelta(){super.updateDelta(),this._tiltShiftYFilter.updateDelta()}get blur(){return this.uniforms.uBlur[0]}set blur(t){this.uniforms.uBlur[0]=this._tiltShiftYFilter.uniforms.uBlur[0]=t}get gradientBlur(){return this.uniforms.uBlur[1]}set gradientBlur(t){this.uniforms.uBlur[1]=this._tiltShiftYFilter.uniforms.uBlur[1]=t}get start(){return this.uniforms.uStart}set start(t){this.uniforms.uStart=this._tiltShiftYFilter.uniforms.uStart=t,this.updateDelta()}get startX(){return this.start.x}set startX(t){this.start.x=t,this.updateDelta()}get startY(){return this.start.y}set startY(t){this.start.y=t,this.updateDelta()}get end(){return this.uniforms.uEnd}set end(t){this.uniforms.uEnd=this._tiltShiftYFilter.uniforms.uEnd=t,this.updateDelta()}get endX(){return this.end.x}set endX(t){this.end.x=t,this.updateDelta()}get endY(){return this.end.y}set endY(t){this.end.y=t,this.updateDelta()}}var si=`precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec2 uTwist;
uniform vec2 uOffset;
uniform vec4 uInputSize;

vec2 mapCoord( vec2 coord )
{
    coord *= uInputSize.xy;
    coord += uInputSize.zw;

    return coord;
}

vec2 unmapCoord( vec2 coord )
{
    coord -= uInputSize.zw;
    coord /= uInputSize.xy;

    return coord;
}

vec2 twist(vec2 coord)
{
    coord -= uOffset;

    float dist = length(coord);
    float uRadius = uTwist[0];
    float uAngle = uTwist[1];

    if (dist < uRadius)
    {
        float ratioDist = (uRadius - dist) / uRadius;
        float angleMod = ratioDist * ratioDist * uAngle;
        float s = sin(angleMod);
        float c = cos(angleMod);
        coord = vec2(coord.x * c - coord.y * s, coord.x * s + coord.y * c);
    }

    coord += uOffset;

    return coord;
}

void main(void)
{
    vec2 coord = mapCoord(vTextureCoord);
    coord = twist(coord);
    coord = unmapCoord(coord);
    finalColor = texture(uTexture, coord);
}
`,ai=`struct TwistUniforms {
  uTwist:vec2<f32>,
  uOffset:vec2<f32>,
};

struct GlobalFilterUniforms {
  uInputSize:vec4<f32>,
  uInputPixel:vec4<f32>,
  uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>,
  uGlobalFrame:vec4<f32>,
  uOutputTexture:vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;

@group(0) @binding(1) var uTexture: texture_2d<f32>; 
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> twistUniforms : TwistUniforms;

@fragment
fn mainFragment(
  @location(0) uv: vec2<f32>,
  @builtin(position) position: vec4<f32>
) -> @location(0) vec4<f32> {
  return textureSample(uTexture, uSampler, unmapCoord(twist(mapCoord(uv))));
}

fn mapCoord(coord: vec2<f32> ) -> vec2<f32>
{
  var mappedCoord: vec2<f32> = coord;
  mappedCoord *= gfu.uInputSize.xy;
  mappedCoord += gfu.uOutputFrame.xy;
  return mappedCoord;
}

fn unmapCoord(coord: vec2<f32> ) -> vec2<f32>
{
  var mappedCoord: vec2<f32> = coord;
  mappedCoord -= gfu.uOutputFrame.xy;
  mappedCoord /= gfu.uInputSize.xy;
  return mappedCoord;
}

fn twist(coord: vec2<f32>) -> vec2<f32>
{
  var twistedCoord: vec2<f32> = coord;
  let uRadius = twistUniforms.uTwist[0];
  let uAngle = twistUniforms.uTwist[1];
  let uOffset = twistUniforms.uOffset;

  twistedCoord -= uOffset;
  
  let dist = length(twistedCoord);

  if (dist < uRadius)
  {
    let ratioDist: f32 = (uRadius - dist) / uRadius;
    let angleMod: f32 = ratioDist * ratioDist * uAngle;
    let s: f32 = sin(angleMod);
    let c: f32 = cos(angleMod);
    twistedCoord = vec2<f32>(twistedCoord.x * c - twistedCoord.y * s, twistedCoord.x * s + twistedCoord.y * c);
  }

  twistedCoord += uOffset;
  return twistedCoord;
}
`,li=Object.defineProperty,ci=(i,t,e)=>t in i?li(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e,Yn=(i,t,e)=>(ci(i,typeof t!="symbol"?t+"":t,e),e);const Xn=class jn extends ut{constructor(t){t={...jn.DEFAULT_OPTIONS,...t};const e=dt.from({vertex:{source:xt,entryPoint:"mainVertex"},fragment:{source:ai,entryPoint:"mainFragment"}}),n=pt.from({vertex:vt,fragment:si,name:"twist-filter"});super({gpuProgram:e,glProgram:n,resources:{twistUniforms:{uTwist:{value:[t.radius??0,t.angle??0],type:"vec2<f32>"},uOffset:{value:t.offset,type:"vec2<f32>"}}},...t}),Yn(this,"uniforms"),this.uniforms=this.resources.twistUniforms.uniforms}get radius(){return this.uniforms.uTwist[0]}set radius(t){this.uniforms.uTwist[0]=t}get angle(){return this.uniforms.uTwist[1]}set angle(t){this.uniforms.uTwist[1]=t}get offset(){return this.uniforms.uOffset}set offset(t){this.uniforms.uOffset=t}get offsetX(){return this.offset.x}set offsetX(t){this.offset.x=t}get offsetY(){return this.offset.y}set offsetY(t){this.offset.y=t}};Yn(Xn,"DEFAULT_OPTIONS",{padding:20,radius:200,angle:4,offset:{x:0,y:0}});let ui=Xn;const nt=(i,t=0,e=1)=>Math.max(t,Math.min(e,i));function hi(i,t){const e=nt(t*i.hz,0,i.rms.length-1),n=Math.floor(e),r=Math.min(n+1,i.rms.length-1),s=e-n,o=d=>(i[d][n]||0)*(1-s)+(i[d][r]||0)*s,c=i.spectrum[n].map((d,g)=>d*(1-s)+i.spectrum[r][g]*s);let l=0,a=0;for(let d=i.onsets.length-1;d>=0;d--){const g=i.onsets[d],v=t-g.t;if(!(v<0)){if(v>.8)break;l=Math.max(l,g.strength*Math.exp(-v/.1)),a=Math.max(a,g.bass*Math.exp(-v/.17))}}let u=0,f=0;for(const d of i.drops){const g=t-d.t;g>=0&&g<2&&(u=Math.max(u,Math.exp(-g/.48))),g<0&&g>-.7&&(f=Math.max(f,(1+g/.7)**2))}return{rms:o("rms"),bass:o("bass"),mids:o("mids"),highs:o("highs"),intensity:o("intensity"),onset:l,kick:a,drop:u,prepare:f,spectrum:c}}const qt=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),fi=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];Array.from({length:37},(i,t)=>{const e=12+t;return[String(e),fi[e%12]+(Math.floor(e/12)-1)+(e===29?" (기본)":"")]});const di=i=>440*Math.pow(2,(i-69)/12);function Qn(i,t,e){const n=qt(t/Math.max(.01,e*qt(i.glideTime??1,.02,1)));return Number(i.note)+(i.glide||0)*ot(i.glideEase||"sine.inOut",n)}function Zn(i,t){const e=Math.max(.001,(i.attack??5)/1e3),n=qt(t/e),r=Math.exp(-t*Math.pow(i.decay??.35,1.6)*6);return n*r}const pi=(i,t)=>{const e=1+t*9;return Math.tanh(e*i)/Math.tanh(e)};function gi(i,t,e){const n=new Set(i.trackState?.filter(o=>o?.muted).map(o=>o.index)??[]),r=(i.clips??[]).filter(o=>o.type==="bass808"&&o.enabled&&!n.has(o.track)),s=new Float32Array(Math.ceil(t*e));if(!r.length)return s;for(const o of r){const c=Math.max(0,Math.floor(o.start*e)),l=Math.min(s.length,Math.ceil(o.end*e)),a=o.end-o.start;let u=0,f=Ue(o,o.start),d=0;for(let g=c;g<l;g++){const v=g/e,y=v-o.start;(g-c&127)===0&&(f=Ue(o,v),d=sr(o,v));const p=1+(f.punch??.5)*2.5*Math.exp(-y/.035),m=di(Qn(f,y,a))*p;u+=2*Math.PI*m/e,u>1e6&&(u-=2*Math.PI*Math.floor(u/(2*Math.PI)));let h=Math.sin(u)+(f.tone??.2)*.35*Math.sin(2*u+.3);h=pi(h*(1+(f.drive??.35)),f.drive??.35),s[g]+=h*Zn(f,y)*d*(f.gain??.8)*.7}}return s}const mi=i=>i>.9?.9+.1*Math.tanh((i-.9)/.1):i<-.9?-.9+.1*Math.tanh((i+.9)/.1):i;function Ss(i,t){if(!(t.clips??[]).some(o=>o.type==="bass808"&&o.enabled))return i;const n=i.sampleRate,r=gi(t,i.duration,n),s=new AudioBuffer({numberOfChannels:i.numberOfChannels,length:i.length,sampleRate:n});for(let o=0;o<s.numberOfChannels;o++){const c=i.getChannelData(o),l=s.getChannelData(o);for(let a=0;a<l.length;a++)l[a]=mi(c[a]+(r[a]||0))}return s}function xi(i){const t=[];let e=0;for(const n of i){if(n.clip.type!=="bass808")continue;const r=n.params,s=n.clip.end-n.clip.start,o=n.local,c=Zn(r,o)*n.mix*(r.gain??.8),l=Qn(r,o,s),a=qt(o/Math.max(.01,s)),u=r.sweep==="ltr"?a:r.sweep==="rtl"?1-a:r.sweep==="center"?.5:r.sweep==="still"?r.pos??.5:qt((l-20)/40),f=r.sweep==="center"?(r.width??.12)*(1+a*4):r.width??.12;t.push({pos:u,width:f,amp:c*(r.visual??1)}),e+=c*(r.react??.6)}return{list:t,push:e}}function Ge(i,t){let e=0;for(const n of i)e+=n.amp*Math.exp(-(((t-n.pos)/n.width)**2));return e}const Ee={fidelity:"Reference Fidelity V3",world:"Shared Camera Flow",punch:"Kick Optical Punch",silhouette:"Black Spectrum Rebuild"};function Ae(i,t){let e=0,n=i.length;for(;e<n;){const r=e+n>>>1;i[r].t<=t?e=r+1:n=r}return i[e-1]}function Jn(i,t,e=!1){const n=Ae(i,t),r=n?t-n.t:10,s=(n?.strength??0)*(e&&(n?.confidence??0)<.7?.28:1),o=(c,l,a)=>s*Math.min(r/c,1)*Math.exp(-Math.max(0,r-c-l)/a);return{motion:o(.011,.015,.085),light:o(.009,.012,.053),blur:o(.008,.012,.018),age:r}}const vi={height:["전체 높이",0,3,.05,1],bass:["저역 덩어리",0,3,.05,1],kick:["킥 펀치",0,3,.05,1],detail:["주파수 디테일",0,3,.05,1],release:["릴리스 · ms",30,500,1,119],lobe:["능선 폭",.08,.7,.01,.23],curve:["둥근 정도",.6,1,.01,.86],points:["포인트 수",24,120,1,60]},en={"연결된 둥근 능선 (기본)":{},"헤비 베이스 능선":{bass:1.75,kick:1.35,height:1.12,lobe:.31,release:150},"부드러운 능선":{release:230,curve:.96,points:44,detail:.7,kick:.8},"공격적 능선":{kick:1.9,release:70,detail:1.35,points:72,curve:.8},"와이드 능선":{lobe:.46,points:52,bass:1.2},"미니멀 능선":{height:.6,detail:.55,bass:.8,kick:.8}};function Pn(i={}){const t=i?.preset==="연결된 둥근 능선 (V3 기본)"?"연결된 둥근 능선 (기본)":i?.preset,e=Object.hasOwn(en,t)?t:"연결된 둥근 능선 (기본)",n={preset:e};for(const[r,[,s,o,,c]]of Object.entries(vi)){const l=Number.isFinite(i?.[r])?i[r]:en[e][r]??c;n[r]=Math.max(s,Math.min(o,l))}return n.points=Math.round(n.points),n}const nn=new WeakMap;function bi(i,t,e=119){let n=nn.get(i.spectrum);n||(n=new Map,nn.set(i.spectrum,n));const r=Math.round(e);let s=n.get(r);const o=i.spectrum[0].length,c=i.spectrum.length;if(!s){s=new Float32Array(c*o);const f=Math.exp(-1/(i.hz*r/1e3));for(let d=0;d<c;d++)for(let g=0;g<o;g++)s[d*o+g]=Math.max(i.spectrum[d][g],d?s[(d-1)*o+g]*f:0);n.set(r,s),n.size>6&&n.delete(n.keys().next().value)}const l=nt(t*i.hz,0,c-1),a=Math.floor(l),u=Math.min(a+1,c-1);return f=>s[a*o+f]+(l-a)*(s[u*o+f]-s[a*o+f])}function yi(i,t,e,n,r,s,o=Pn(),c=197639){const l=r.geometry,a=bi(t,e,o.release),u=r.mass*o.height;if(!u)return;const f=o.points,d=750/f,g=c,v=o.lobe;i.roundRect(-378,-378,756,756,7).fill(g);for(let y=0;y<4;y++){const p=(h,S)=>y===0?[h,-373-S]:y===1?[373+S,h]:y===2?[-h,373+S]:[-373-S,-h],m=Array.from({length:f},(h,S)=>{const b=(S+.5)/f,x=y%2===0?b:1-b,C=Math.round(2+Math.abs(Math.sin((x+.045*y)*Math.PI*1.45))*49),M=.5*a(C)+.3*a(Math.max(0,C-3))+.2*a(Math.min(60,C+3)),w=Math.exp(-(((b-(.26+.12*(y%3)))/v)**2)),_=Math.pow(Math.sin(Math.PI*b),.64),k=n.bassSweep?.length?Ge(n.bassSweep,y===0||y===1?b:1-b)*95:0;return 3+u*_*(Math.pow(M,2.1)*(20+87*w)*o.detail+w*(34*n.bass*o.bass+41*s.motion*o.kick)+(n.perimeterAccent||0)*M*5+k)});if(l!=="bars"){i.moveTo(...p(-375,0));let h=p(-375,2);for(let S=0;S<f;S++){const b=l==="ridge"?1:o.curve,x=p(-375+(S+.5)*d,m[S]*b);i.quadraticCurveTo(...h,(h[0]+x[0])/2,(h[1]+x[1])/2),h=x}i.quadraticCurveTo(...h,...p(375,2)).lineTo(...p(375,0)).closePath().fill(g)}if(l!=="ridge")for(let h=0;h<f;h++){const S=p(-375+(h+.5)*d,0),b=p(-375+(h+.5)*d,m[h]);i.moveTo(...S).lineTo(...b),i.stroke({width:(l==="bars"?8:11)*60/f,cap:"round",color:g})}}}function wi(i,t,e,n,r,s){const o=Object.hasOwn(Ee,e.look),c=i.world,l=(b,x)=>o&&(e.look==="fidelity"||e.look===x)?e[b]:0,a=e.reduced?.14:1,u=l("worldGain","world")*a,f=l("impactGain","punch")*a,d=l("optics","punch")*a,g=Jn(s,t-(e.autoSync&&e.syncOffset||0)/1e3,e.autoSync),v=.58+.42*r.intensity,y=t*.67,p=(Math.sin(y)*17+Math.sin(y*.47+.4)*8)*v,m=(Math.cos(y*.77)*13+Math.sin(y*1.31)*6)*v,h=r.drop,S=r.prepare;if(c.position.set(730+p*u+f*(g.motion*5+h*8),535+m*u-g.motion*4*f),c.rotation=u*(Math.sin(y*.91)*.012+Math.sin(y*.39)*.004)+f*g.motion*.006,c.scale.set(1+u*(Math.sin(y*.48)*.008+r.bass*.008-S*.009)+f*(g.motion*.026+h*.017)),i.bloom.brightness=1+d*g.light*.24,i.bloom.bloomScale+=d*g.light*.65,i.smear.enabled=d*g.blur>.012,i.smear.enabled&&(i.smear.strength=Math.max(.01,d*g.blur*3.3)),o){const b=d*(g.light*1.9+h*1.6);i.rgb.red={x:b,y:b*.22},i.rgb.blue={x:-b,y:0},i.light.alpha+=d*g.light*.26,i.background.tint=16777215-(Math.round((1-Math.min(1,g.light*d))*.09*255*e.grade)<<16)}else i.background.tint=16777215;return g}const Ms={...Ee,original:"Original",abyss:"Abyss Flow",crystal:"Crystalline Bloom",impact:"Impact Distortion",hybrid:"Hybrid"},Si={abyss:[1,0,0],crystal:[0,1,0],impact:[0,0,1],hybrid:[.77,.55,.8]},Mi=`
in vec2 aPosition;
out highp vec2 uv;
uniform highp vec4 uOutputFrame, uOutputTexture;
void main(){
    uv = aPosition;
    vec2 pos = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    gl_Position = vec4(pos.x * 2. / uOutputTexture.x - 1.,
        pos.y * 2. * uOutputTexture.z / uOutputTexture.y - uOutputTexture.z, 0., 1.);
}`,_i=`
in highp vec2 uv;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform highp vec4 uOutputFrame, uInputSize, uInputClamp;
uniform vec4 uMix;       // flow, crystal, impact, intensity
uniform vec4 uScore;     // energy-integrated time, bass, treble, section
uniform vec4 uEvent;     // drop age, compression, transient, bass impulse
uniform vec2 uLight;     // lighting gain and attenuation for reduced motion
uniform vec4 uGrade;     // colorize amount
uniform vec3 uDark; uniform vec3 uMid; uniform vec3 uTint;

vec3 plate(vec2 p){
    vec2 st = p * uOutputFrame.zw * uInputSize.zw;
    return texture(uTexture, clamp(st, uInputClamp.xy, uInputClamp.zw)).rgb;
}
float ridge(float d, float width){return exp(-abs(d)/width);}
void main(){
    float flow=uMix.x, ice=uMix.y, impact=uMix.z, gain=uMix.w;
    float t=uScore.x, bass=uScore.y, air=uScore.z, energy=uScore.w;
    vec2 p=(uv-vec2(.252,.53))*vec2(1.7778,1.);
    float r=length(p), age=uEvent.x, wind=uEvent.y;
    vec2 dir=p/max(.012,r);
    float theta=atan(p.y,p.x+.00001);
    // Angular terms are periodic so the spiral has no seam at +/- pi.
    float warp=.095*sin(3.*theta-r*6.+t*.52)+.052*sin(5.*theta+r*9.-t*.34);
    float path=r+warp+.075*sin(2.*theta+t*.29)+.022*sin(p.x*18.+p.y*13.-t*.6);
    float phase=path*2.85+t*.275+wind*.14;
    float dist=abs(fract(phase+.5)-.5);
    float filaments=ridge(dist,.026)+.48*ridge(abs(fract(phase+.423+.034*sin(theta*7.+t*.53))-.5),.01);
    float veil=.5+.5*sin(path*12.+t*1.24);
    float arc=.24+.76*pow(.5+.5*cos(theta*2.-r*6.+t*.43),1.5);
    float front=r-(.10+age*.99);
    float release=exp(-age*1.55);
    float ring=release*(ridge(front,.028)+.42*ridge(front+.083,.018));
    vec2 bend=flow*(vec2(sin(p.y*8.+t*.58),cos(p.x*6.-t*.5))*.009+dir*.017*(veil-.5));
    bend+=impact*dir*(.047*sin(front*59.)*ridge(front,.115)*release-.016*wind);
    vec2 sampleUV=uv+bend*gain*uLight.y;
    vec3 base=plate(uv), image=plate(sampleUV);
    if(impact>.01){
        float lens=(.0015+.014*ring+.003*uEvent.z)*impact*gain*uLight.y;
        image.r=plate(sampleUV+dir*lens).r;
        image.b=plate(sampleUV-dir*lens).b;
        image=mix(image,plate(sampleUV-dir*(.025*release)),.32*release*impact);
    }
    // A backlit aquamarine/midnight grade keeps the cover the white reference.
    float lum=dot(image,vec3(.2126,.7152,.0722));
    // Pull a wider scatter sample for the distant plate; the foreground cover stays sharp.
    vec3 farPlate=(plate(sampleUV+vec2(.027,.018))+plate(sampleUV-vec2(.027,.018))
                 +plate(sampleUV+vec2(.018,-.031))+plate(sampleUV-vec2(.018,-.031)))*.25;
    lum=mix(lum,dot(farPlate,vec3(.2126,.7152,.0722)),.72);
    vec3 grade=mix(uDark,uMid,smoothstep(.07,.82,lum));
    grade=mix(grade,mix(farPlate,image,.33), .16+.15*ice);
    vec3 light=vec3(.026,.34,.57)*flow*arc*(filaments*(.56+energy*.4)+.23*veil);
    light+=flow*arc*(vec3(.09,.57,.85)*ridge(dist,.048)+vec3(.52,.82,.83)*ridge(dist,.008));
    float silk=ridge(abs(fract(phase+.45+.055*cos(theta*4.-r*8.+t))-.5),.030);
    light+=vec3(.14,.21,.57)*silk*flow;
    light+=vec3(.105,.12,.36)*flow*pow(1.-veil,4.)*arc;
    // Scattering from an off-frame aperture; a moving angular occluder breaks up the fan.
    vec2 source=vec2(.70+.07*sin(t*.18),-.32);
    float angle=(uv.x-source.x)/(uv.y-source.y);
    float gate=.5+.5*sin(angle*21.+t*.71+1.6*sin(angle*6.-t*.21));
    float shaft=pow(gate,4.)*(.32+.68*pow(.5+.5*cos(angle*8.+t*.29),2.));
    light+=ice*(vec3(.48,.85,1.12)*shaft*(1.-uv.y*.68)*(.54+bass*.35)
             +vec3(.16,.2,.30)*ridge(uv.y-.14-uv.x*.24-.045*sin(t*.4),.055)*air);
    float prism=pow(.5+.5*cos(angle*34.+t*.48+.65*sin(angle*17.)),34.);
    light+=ice*(vec3(.37,.53,.77)*prism+vec3(.20,.24,.45)*pow(gate,16.))*(1.-uv.y*.7);
    // Low, directional exposure at rest; on release those filaments flare along the radius.
    float rays=pow(.5+.5*sin(theta*37.+2.5*sin(theta*13.)+t*.7),16.);
    float jet=pow(.5+.5*cos(r*19.-t*2.2+theta*4.),5.);
    light+=impact*vec3(.15,.28,.58)*rays*jet*(.33+energy+.8*release);
    // Interrupted wave crests, plus a horizontal optical streak on the attack.
    float segment=.55+.45*cos(theta*9.+r*12.-age*3.);
    light+=impact*(vec3(.46,1.12,1.45)*ring*(.52+.48*segment)
             +vec3(.35,.43,.50)*exp(-age*13.)*ridge(p.y,.05+.025*bass));
    float aperture=.65+.35*clamp(r,0.,1.);
    light+=vec3(.025,.10,.18)*uEvent.w*(.35+ice*.45)*aperture;
    // The lyric column receives low-frequency color without sharp caustic peaks.
    float behindType=smoothstep(.49,.56,uv.x)*(1.-smoothstep(.92,.99,uv.x))
          *smoothstep(.10,.20,uv.y)*(1.-smoothstep(.81,.90,uv.y));
    light*=1.-.73*behindType;
    // Optional recolour of the (originally aquamarine) light toward a user tint.
    light=mix(light,dot(light,vec3(.299,.587,.114))*uTint*2.2,uGrade.x);
    vec3 film=grade+light*uLight.x*1.45;
    film=film/(1.+.45*film);
    finalColor=vec4(mix(base,film,clamp(gain,0.,1.)) + max(gain-1.,0.)*.32*light,1.);
}`;function rn(i){const t=document.createElement("canvas");t.width=t.height=128;const e=t.getContext("2d");if(i==="bokeh"){const n=e.createRadialGradient(64,64,1,64,64,61);for(const[r,s]of[[0,"#9dd9ff40"],[.67,"#bceaff32"],[.79,"#cbdeff65"],[.89,"#a3ceff34"],[1,"#64aeff00"]])n.addColorStop(r,s);e.fillStyle=n,e.fillRect(0,0,128,128)}else{const n=(r,s)=>{e.beginPath(),e.moveTo(...r[0]);for(const o of r.slice(1))e.lineTo(...o);e.closePath(),e.fillStyle=s,e.fill()};n([[62,7],[85,66],[57,114],[47,62]],"#68adcf"),n([[62,7],[64,66],[47,62]],"#f2fdff"),n([[62,7],[85,66],[64,66]],"#bedef4"),n([[64,66],[85,66],[57,114]],"#365a9d"),n([[47,62],[64,66],[57,114]],"#88b4df")}return lt.from(t)}const Ft=i=>{const t=Math.sin(i*67.193+11.47)*34789.21;return t-Math.floor(t)},on=i=>i-Math.floor(i),sn=new WeakMap;function ki(i,t){let e=sn.get(i.intensity);if(!e){e=new Float64Array(i.intensity.length);for(let s=1;s<e.length;s++)e[s]=e[s-1]+(.22+1.3*i.intensity[s-1])/i.hz;sn.set(i.intensity,e)}const n=nt(t*i.hz,0,e.length-1),r=Math.floor(n);return e[r]+(n-r)*((e[r+1]??e[r])-e[r])}function an(i,t,e=0){for(let n=i.length-1;n>=0;n--){const r=i[n];if(r.t<=t&&(r.strength??1)>=e)return{age:t-r.t,index:n}}return{age:99,index:0}}class Ci{constructor(t){this.back=t,this.filter=ut.from({gl:{vertex:Mi,fragment:_i},resolution:.5,resources:{score:{uMix:{value:new Float32Array(4),type:"vec4<f32>"},uScore:{value:new Float32Array(4),type:"vec4<f32>"},uEvent:{value:new Float32Array(4),type:"vec4<f32>"},uLight:{value:new Float32Array(2),type:"vec2<f32>"},uGrade:{value:new Float32Array(4),type:"vec4<f32>"},uDark:{value:new Float32Array([.009,.024,.078]),type:"vec3<f32>"},uMid:{value:new Float32Array([.105,.39,.54]),type:"vec3<f32>"},uTint:{value:new Float32Array([.31,.71,1]),type:"vec3<f32>"}}}}),this.layer=new j,this.textures=[rn("bokeh"),rn("facet")],this.motes=Array.from({length:54},(e,n)=>{const r=new V(this.textures[n%3===0?0:1]);return r.anchor.set(.5),this.layer.addChild(r),{s:r,z:.12+.88*Ft(n+2),x:Ft(n+250),y:Ft(n+485),phase:Ft(n+110)*6.283}}),this.accents=new N,this.layer.addChild(this.accents)}update(t,e,n,r,s){const o=Si[e.look],c=e.cinema??1;if(this.layer.visible=!!o&&c>0,!this.layer.visible)return this.back.filters?.length&&(this.back.filters=null),{tilt:0,push:0,x:0,y:0};this.back.filters?.length||(this.back.filters=[this.filter]);const[l,a,u]=o,f=e.reduced?.14:1,d=ki(n,t)*f,{age:g}=an(e.autoSync&&e.sectionGain===0?[]:n.drops,t),v=an(e.autoSync&&n.creatorScore?r.hatEvents??n.creatorScore.hatEvents:n.onsets,t,.43),y=this.filter.resources.score.uniforms;y.uMix.set([l,a,u,c]),y.uScore.set([d,r.bass*e.bass,r.highs,r.intensity]),y.uEvent.set([Math.min(g,8),r.prepare*f,r.onset*f,r.kick*e.bass*f]),y.uLight.set([e.glow*(e.reduced?.36:1),f]);const p=b=>{const x=parseInt(String(b).slice(1),16);return[(x>>16&255)/255,(x>>8&255)/255,(x&255)/255]};s?(y.uGrade.set([s.colorize??0,0,0,0]),y.uDark.set(p(s.dark)),y.uMid.set(p(s.mid)),y.uTint.set(p(s.tint))):(y.uGrade.set([0,0,0,0]),y.uDark.set([.009,.024,.078]),y.uMid.set([.105,.39,.54]));const m=s&&s.colorize>.5?parseInt(s.tint.slice(1),16):11459327;for(let b=0;b<this.motes.length;b++){const{s:x,z:C,x:M,y:w,phase:_}=this.motes[b],k=b%3!==0,T=nt((.42+r.intensity*.72-b/this.motes.length)*7);if(x.visible=e.particles&&a>0&&T>0,!x.visible)continue;x.x=on(M+d*(.006+.021*C)+Math.sin(d*.25+_)*.023)*2160-120,x.y=on(w-d*(.009+.027*C))*1280-100;const A=k?18+C*C*57:40+C*C*125;x.width=A*(k?.38+.57*Math.abs(Math.cos(d*.62+_)):1),x.height=A,x.rotation=_+d*(k?.38:.07);const I=Math.pow(.5+.5*Math.cos(d*2.8+_),12);x.alpha=nt(c*a*T*(k?.55+.45*I*r.highs:.48+.38*C)*(e.reduced?.42:1)),x.tint=k&&I>.65?16777215:m}if(this.accents.clear(),e.particles&&v.age<.42&&a+u>0)for(let b=0;b<8;b++){const x=v.index*13+b,C=Ft(x+111)*Math.PI*2,M=405+v.age*(150+Ft(x+13)*500),w=490+Math.cos(C)*M,_=540+Math.sin(C)*M,k=(1-v.age/.42)*(3+9*Ft(x+47))*c,T=nt((a+.55*u)*(.27+r.highs*.58)*e.glow*f);this.accents.moveTo(w-k,_).lineTo(w+k,_).moveTo(w,_-k*.48).lineTo(w,_+k*.48).stroke({width:1.5,color:s&&s.colorize>.5?m:13236991,alpha:T})}const h=Math.exp(-g*5.4)*u,S=c*f*e.camera;return{push:S*(.014*r.bass*e.bass+.042*h-.019*r.prepare*u),tilt:S*(.009*l*Math.sin(d*.8)+.021*h*Math.cos(g*13)),x:S*(l*9*Math.sin(d*.51)+h*18*Math.cos(g*15)),y:S*(a*5*Math.cos(d*.41)-h*12)}}destroy(){this.filter.destroy();for(const t of this.textures)t.destroy(!0)}}function Ti(i,t,e,n){const r=Ae(t,i),s=r?i-r.t:1/0,o=r?.strength??0;function c(a,u,f){return o*Math.min(1,s/a)*Math.exp(-Math.max(0,s-a-u)/f)}function l(a){const u=Ae(a,i);return u?(u.strength??1)*Math.exp(-(i-u.t)/.047):0}return{motion:c(.018,.012,.06),light:c(.012,.01,.044),blur:c(.009,.007,.018),depth:c(.025,.012,.079),accent:Math.max(l(n),.75*l(e)),age:s}}const J=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),it=i=>parseInt(String(i||"#ffffff").slice(1),16)||0,zt=(i,t,e)=>{const n=(r,s)=>Math.round(r+(s-r)*e);return n(i>>16&255,t>>16&255)<<16|n(i>>8&255,t>>8&255)<<8|n(i&255,t&255)},at=i=>{const t=Math.sin(i*127.1+311.7)*43758.5453;return t-Math.floor(t)},O=(i,t,e)=>at(i*1.31+t*17.13+e*3.71),$t=(i,t)=>Math.sin(i*1.7+t*13.1)*.5+Math.sin(i*2.9+t*7.3)*.3+Math.sin(i*5.3+t*3.7)*.2,Fi=["spark_01","spark_02","spark_03","spark_04","spark_05","spark_06","spark_07","trace_01","trace_02","trace_03","trace_04","trace_05","trace_06","trace_07","smoke_01","smoke_02","smoke_03","smoke_04","smoke_05","smoke_06","smoke_07","smoke_08","smoke_09","smoke_10","flame_01","flame_02","flame_03","flame_04","flame_05","flame_06","fire_01","fire_02","flare_01","light_01","light_02","light_03","magic_01","magic_02","magic_03","magic_04","magic_05","star_01","star_02","star_03","star_04","star_05","star_06","star_07","star_08","star_09","twirl_01","twirl_02","twirl_03","circle_01","circle_02","circle_03","circle_04","circle_05","dirt_01","dirt_02","dirt_03","muzzle_01","muzzle_02","muzzle_03","muzzle_04","muzzle_05","scorch_01","scorch_02","scorch_03","scratch_01","slash_01","slash_02","slash_03","slash_04","window_01","window_02","window_03","window_04"],tr=new Map;let Ai=null;function Ii(i){return Ai??=Promise.all(Fi.map(t=>new Promise(e=>{const n=new Image;n.onload=()=>{tr.set(t,lt.from(n)),e()},n.onerror=()=>e(),n.src=i+"fx/"+t+".webp"})))}const De=i=>tr.get(i)??lt.WHITE;function yt(i,t,{blend:e="add",bloom:n=!1}={}){const r=i.node(t,()=>{const s=new j;return s.list=[],s.used=0,n&&(s.bloom=new le({threshold:.25,bloomScale:1,brightness:1,blur:6,quality:4})),s});return r.used=0,r.take=s=>{let o=r.list[r.used];return o||(o=new V,o.anchor.set(.5),r.list.push(o),r.addChild(o)),o.visible=!0,o.texture=De(s),o.blendMode=e,o.rotation=0,o.alpha=1,o.tint=16777215,r.used++,o},r.done=()=>{for(let s=r.used;s<r.list.length;s++)r.list[s].visible=!1},r}const Ut=(i,t)=>{const e=it(i.colorHot??"#ffffff"),n=it(i.color),r=it(i.color2);return t<.25?zt(e,n,t/.25):zt(n,r,J((t-.25)/.75))};function er(i,t,e,n,r,s,o){if(r<.001)return[i+e*o,t+n*o+.5*s*o*o,e,n+s*o];const c=Math.exp(-r*o),l=(1-c)/r;return[i+e*l,t+n*l+s/r*(o-l),e*c,n*c+s/r*(1-c)]}function nr(i,t,e,n,r,s,o,c){const l=yt(i,t,{bloom:e.glow>0}),a=e.seed*101,u=e.life*(1+e.lifeVar),f=e.center==="cover"?c.x:e.x,d=e.center==="cover"?c.y:e.y,g=1600,v=(y,p,m,h,S)=>{const b=r-p;if(b<0)return;const x=e.life*(1+(O(a,y,1)*2-1)*e.lifeVar);if(b>x)return;const C=e.speed*(1+(O(a,y,2)*2-1)*e.speedVar);let[M,w,_,k]=er(m,h,Math.cos(S)*C,Math.sin(S)*C,e.drag,e.gravity,b);e.floor>0&&w>e.floor&&(w=e.floor-(w-e.floor)*e.bounce,k=-k*e.bounce);const T=b/x,A=Math.hypot(_,k),I=l.take(e.texture||"trace_01");I.rotation=Math.atan2(k,_)+Math.PI/2,I.position.set(M,w);const W=e.size*(3.5+O(a,y,4)*3)*(1-T*.4),B=Math.max(W*4,A*.11*e.length+W*3);I.width=W*8,I.height=B/.66;const F=1-e.flicker*.6*(at(y*7.7+Math.floor(r*30)*1.3)>.5?1:0),G=J((1-Math.pow(T,2.5))*F*n*e.intensity);if(I.tint=Ut(e,T),I.alpha=G,e.glow>0&&G>.05){const z=l.take("light_01");z.position.set(M,w),z.width=z.height=W*(5+e.glow*3),z.tint=Ut(e,Math.min(1,T+.15)),z.alpha=J(G*.45)}};if(e.mode==="burst"||e.mode==="ring"){const y=Kt(o,e,r,s),p=[];if(y){p.push([r-y.age,y.index]);const m=Kt(o,e,r-y.age-.001,s);m&&m.age<u&&p.push([r-y.age-.001-m.age,m.index])}for(const[m,h]of p){const S=Math.min(g,Math.round(e.count));for(let b=0;b<S;b++){const x=b+h*997;if(e.mode==="ring"){const C=O(a,x,5)*Math.PI*2,M=e.radius;v(x,m+O(a,x,6)*.04,f+Math.cos(C)*M,d+Math.sin(C)*M,C+(O(a,x,7)-.5)*e.spread*Math.PI/180)}else v(x,m+O(a,x,6)*.03,f,d,(e.angle+(O(a,x,7)-.5)*e.spread)*Math.PI/180)}}}else{const y=e.rate*(1+(s.bass??0)*e.react),p=Math.floor((r-u)*y),m=Math.floor(r*y);for(let h=Math.max(Math.floor(o.start*y),p);h<=m&&l.used<g;h++){const S=h/y;if(!(S<o.start))if(e.mode==="rain"){const b=O(a,h,8)*2120-100;v(h,S,b,-40,(e.angle+(O(a,h,7)-.5)*e.spread)*Math.PI/180)}else v(h,S,f+(O(a,h,9)-.5)*e.emitW,d,(e.angle+(O(a,h,7)-.5)*e.spread)*Math.PI/180)}}return l.done(),l.filters=e.glow>0?[l.bloom]:null,l.bloom&&(l.bloom.bloomScale=e.glow),l}function ln(i,t,e,n,r,s){const o=yt(i,t,{bloom:e.glow>0}),c=e.seed*53,l=Math.min(700,Math.round(e.amount));for(let a=0;a<l;a++){const u=(3+O(c,a,1)*4)/e.speed,f=(r/u+O(c,a,2))%1,d=Math.floor(r/u+O(c,a,2)),g=e.area==="cover"?490+(O(c,a+d*31,3)-.5)*820:O(c,a+d*31,3)*2100-90,v=e.area==="cover"?560+O(c,a,4)*380:1120,y=(e.area==="full"?1250:e.area==="cover"?820:900)*e.height,p=g+$t(r*.6*e.turb+a,1)*60*e.turb+e.wind*f*400,m=v-f*y+$t(r*.8*e.turb+a,2)*24*e.turb,h=o.take(O(c,a,5)>.5?"trace_02":"light_01"),S=h.texture===De("light_01"),b=e.size*(S?16:2.6)*(.5+O(c,a,6))*(1-f*.6);h.width=S?b:b*8,h.height=S?b:b*(3+4*O(c,a,7))/.66,h.rotation=Math.atan2(-y/u,$t(r*.6*e.turb+a+.01,1)*60*e.turb+e.wind*400/u)+Math.PI/2,h.position.set(p,m);const x=.55+.45*Math.sin(r*(8+O(c,a,8)*16)+a);h.tint=Ut({colorHot:e.colorHot,color:e.color,color2:e.color2},f),h.alpha=J(Math.sin(Math.PI*f)*x*n*e.intensity*(1+(s.bass??0)*e.react*.5))}return o.done(),o.filters=e.glow>0?[o.bloom]:null,o.bloom&&(o.bloom.bloomScale=e.glow),o}function zi(i,t,e,n,r){const s=yt(i,t,{blend:e.blend}),o=e.seed*71,c=Math.min(120,Math.round(e.amount)),l=it(e.color);for(let a=0;a<c;a++){const u=(8+O(o,a,1)*8)/e.speed,f=(r/u+O(o,a,2))%1,d=Math.floor(r/u+O(o,a,2));let g,v,y=e.wind*120,p=-40*e.rise;if(e.area==="bottom")g=O(o,a+d*13,3)*2200-140,v=1140-O(o,a,4)*200;else if(e.area==="cover"){const S=O(o,a+d*13,3)*Math.PI*2;g=490+Math.cos(S)*420,v=540+Math.sin(S)*420,y+=Math.cos(S)*40,p+=Math.sin(S)*40}else g=O(o,a+d*13,3)*2200-140,v=O(o,a+d*7,4)*1180-50;const m=s.take("smoke_"+String(1+Math.floor(O(o,a,5)*10)).padStart(2,"0"));m.position.set(g+y*f*u*.1+$t(r*.2+a,1)*40,v+p*f*u*.1),m.rotation=O(o,a,6)*6.28+r*(O(o,a,7)-.5)*.3;const h=e.size*(380+O(o,a,8)*420)*(.7+f*.6);m.width=m.height=h,m.tint=l,m.alpha=J(Math.sin(Math.PI*f)*e.opacity*n*(.5+.5*O(o,a,9)))}return s.done(),s}function Oi(i,t,e,n,r,s){const o=yt(i,t,{bloom:e.glow>0}),c=e.seed*29,l=Math.min(260,Math.round(e.amount)),a={colorHot:e.colorHot,color:e.color,color2:e.color2};for(let u=0;u<l;u++){const f=(.7+O(c,u,1)*.8)/e.speed,d=(r/f+O(c,u,2))%1,g=Math.floor(r/f+O(c,u,2)),v=e.x+(O(c,u+g*17,3)-.5)*e.width,y=e.y,p=e.height*(.6+O(c,u,4)*.6)*(1+(s.bass??0)*e.react*.4),m=o.take("flame_0"+(1+Math.floor(O(c,u,5)*6)));m.position.set(v+$t(r*2+u,1)*20*d+e.wind*d*120,y-d*p);const h=e.size*(110+O(c,u,6)*120)*(1-d*.65);m.width=h,m.height=h*1.6,m.rotation=(O(c,u,7)-.5)*.4+e.wind*.2,m.tint=Ut(a,d),m.alpha=J(Math.sin(Math.PI*Math.pow(d,.7))*n*e.intensity)}return o.done(),o.filters=e.glow>0?[o.bloom]:null,o.bloom&&(o.bloom.bloomScale=e.glow),o}function cn(i,t,e,n,r,s,o){let c=[[t,e],[n,r]],a=Math.hypot(n-t,r-e)*.22*s;for(let u=0;u<o;u++){const f=[c[0]];for(let d=0;d<c.length-1;d++){const[g,v]=c[d],[y,p]=c[d+1],m=-(p-v),h=y-g,S=Math.hypot(m,h)||1,b=(at(i+u*31+d*7.3)-.5)*2*a;f.push([(g+y)/2+m/S*b,(v+p)/2+h/S*b],[y,p])}c=f,a*=.55}return c}function Wi(i,t,e,n,r,s,o,c){const l=i.node(t,()=>{const x=new j;x.glow=new N,x.core=new N,x.flash=new N,x.blur=new tt({strength:10,quality:3}),x.glow.filters=[x.blur];for(const C of[x.glow,x.core,x.flash])C.blendMode="add";return x.addChild(x.flash,x.glow,x.core),x});l.glow.clear(),l.core.clear(),l.flash.clear();const a=Kt(o,e,r,s);if(!a||a.age>e.decay*1.5)return l;const u=a.age,f=Math.floor(u/.06),d=Math.exp(-u/e.decay*2.2)*(at(a.index*3.1+f)>.25?1:.35)*n*e.intensity,g=a.index*977+e.seed*13+(e.flicker>0?Math.floor(u/.06)*e.flicker:0),v=e.from==="top"?200+at(g+1)*1520:e.x1,y=e.from==="top"?-20:e.y1,p=e.to==="cover"?c.x+(at(g+2)-.5)*500:e.to==="bottom"?200+at(g+3)*1520:e.x2,m=e.to==="cover"?c.y+(at(g+4)-.5)*400:e.to==="bottom"?1100:e.y2,h=cn(g,v,y,p,m,e.jag,7),S=it(e.color),b=(x,C,M)=>{l.core.moveTo(...x[0]);for(const w of x)l.core.lineTo(...w);l.core.stroke({width:C,color:16777215,alpha:M,join:"round",cap:"round"}),l.glow.moveTo(...x[0]);for(const w of x)l.glow.lineTo(...w);l.glow.stroke({width:C*5,color:S,alpha:M*.75,join:"round",cap:"round"})};b(h,e.thickness,J(d));for(let x=0;x<e.branches;x++){const C=Math.floor(at(g+x*5.1)*(h.length*.7))+2,M=h[Math.min(h.length-1,C)],w=Math.atan2(m-y,p-v)+(at(g+x*9.7)-.5)*1.6,_=Math.hypot(p-v,m-y)*(.15+.25*at(g+x*2.3));b(cn(g+x*101,M[0],M[1],M[0]+Math.cos(w)*_,M[1]+Math.sin(w)*_,e.jag*1.2,5),e.thickness*.55,J(d*.8))}return e.flash>0&&l.flash.rect(-10,-10,1940,1100).fill({color:S,alpha:J(d*e.flash*.5)}),l.blur.strength=6+e.glow*8,l}function Bi(i,t,e,n,r,s){const o=yt(i,t),c={x:e.x,y:e.y},l={x:960,y:540},a=n*e.intensity*(1+(s.bass??0)*e.react*.6)*(1-e.flicker*.25*(.5+.5*Math.sin(r*23.1))),u=it(e.color),f=(g,v,y,p,m,h,S,b=0)=>{const x=o.take(g);x.position.set(v,y),x.width=p,x.height=m,x.alpha=J(h),x.tint=S,x.rotation=b};return f("light_01",c.x,c.y,900*e.size,900*e.size,a*.55,u),f("star_07",c.x,c.y,520*e.size,520*e.size,a,16777215,r*.05),f("flare_01",c.x,c.y,2600*e.streak*e.size,180*e.size,a*.9,zt(u,10473727,.5)),[[.35,140,"circle_05",.35],[.6,70,"circle_02",.25],[1.15,230,"light_02",.22],[1.45,110,"circle_05",.3],[1.8,320,"circle_03",.14],[2.05,60,"circle_05",.3]].slice(0,e.ghosts).forEach(([g,v,y,p],m)=>{const h=c.x+(l.x-c.x)*g,S=c.y+(l.y-c.y)*g;f(y,h,S,v*e.size,v*e.size,a*p,zt(u,[16743129,8060159,16773754,10124031,8060848,16751226][m],.55))}),o.done(),o}function Gi(i,t,e,n,r,s,o){const c=yt(i,t),l=e.seed*41,a=Math.min(300,Math.round(e.amount)),u=it(e.color),f=it(e.color2);for(let d=0;d<a;d++){const g=(1.2+O(l,d,1)*2.5)/e.speed,v=(r/g+O(l,d,2))%1,y=Math.floor(r/g+O(l,d,2)),p=Math.pow(Math.max(0,Math.sin(Math.PI*v)),3);if(p<.02)continue;const m=e.area==="cover"?o.x+(O(l,d+y*19,3)-.5)*760:O(l,d+y*19,3)*1920,h=e.area==="cover"?o.y+(O(l,d+y*19,4)-.5)*760:e.area==="top"?O(l,d+y*19,4)*480:O(l,d+y*19,4)*1080,S=c.take("star_0"+(1+Math.floor(O(l,d,5)*9))),b=e.size*(40+O(l,d,6)*110)*(.5+p*.6)*(1+(s.bass??0)*e.react*.4);S.position.set(m,h),S.width=S.height=b,S.rotation=O(l,d,7)*.8+r*e.spin*(O(l,d,8)-.5),S.tint=zt(u,f,O(l,d,9)),S.alpha=J(p*n*e.intensity)}return c.done(),c}function Ei(i,t,e,n,r,s,o){const c=yt(i,t),l=1+(s.bass??0)*e.react*.25+(s.kickEnv??0)*e.react*.2,a=it(e.color),u=it(e.color2);return[["twirl_01",1.32,1,.7],["magic_03",1.5,-.6,.45],["twirl_03",1.62,.45,.4],["magic_05",1.25,-1.2,.35]].slice(0,e.layers).forEach(([d,g,v,y],p)=>{const m=c.take(d);m.position.set(o.x,o.y),m.width=m.height=750*g*e.size*l,m.rotation=r*e.speed*v+p,m.tint=zt(a,u,p/Math.max(1,e.layers-1)),m.alpha=J(y*n*e.intensity)}),c.done(),c}function Di(i,t,e,n,r,s,o,c){const l=yt(i,t),a=Kt(o,e,r,s);if(!a||a.age>e.decay*2)return l.done(),l;const u=a.age,f=a.index*331+e.seed,d=Math.exp(-u/e.decay*2.5)*n*e.intensity*a.strength,g=e.center==="screen"?{x:960,y:540}:e.center==="custom"?{x:e.cx,y:e.cy}:c,v=it(e.color);if(e.flash>0){const p=l.take("muzzle_0"+(1+a.index%5));p.position.set(g.x,g.y),p.width=p.height=700*e.size*(1+u*1.2),p.rotation=at(f)*6.28,p.tint=v,p.alpha=J(d*e.flash)}const y=l.take("light_01");y.position.set(g.x,g.y),y.width=y.height=1400*e.size,y.tint=v,y.alpha=J(d*.5);for(let p=0;p<e.debris;p++){const m=O(f,p,1)*6.28,h=(400+O(f,p,2)*900)*e.power,[S,b]=er(g.x,g.y,Math.cos(m)*h,Math.sin(m)*h,2.5,900,u),x=l.take("dirt_0"+(1+Math.floor(O(f,p,3)*3)));x.position.set(S,b),x.width=x.height=e.size*(24+O(f,p,4)*40),x.rotation=u*(O(f,p,5)-.5)*12,x.tint=zt(v,16777215,.3),x.alpha=J(Math.exp(-u/(e.decay*1.6))*n)}for(let p=0;p<e.puffs;p++){const m=O(f,p,6)*6.28,h=120+u*260*(.6+O(f,p,7)*.8),S=l.take("smoke_0"+(1+Math.floor(O(f,p,8)*9)));S.blendMode="normal",S.position.set(g.x+Math.cos(m)*(h+120),g.y+Math.sin(m)*(h+120)),S.width=S.height=e.size*(130+u*320),S.rotation=m,S.tint=it(e.smokeColor),S.alpha=J(Math.exp(-u/(e.decay*1.4))*.32*n)}return l.done(),l}function Ri(i,t,e,n,r){const s=i.node(t,()=>{const l=new j;return l.s=new V,l.s.anchor.set(.5),l.s.blendMode="screen",l.blur=new tt({strength:8,quality:3}),l.s.filters=[l.blur],l.addChild(l.s),l}),o=s.s;o.texture=De(e.shape);const c=Math.sin(r*e.speed*.3)*e.travel;return o.position.set(e.x+c,e.y),o.rotation=e.angle*Math.PI/180,o.width=1400*e.size*e.stretch,o.height=1400*e.size,o.skew.set(e.skew,0),o.tint=it(e.color),o.alpha=J(e.intensity*n*(.85+.15*Math.sin(r*.9))),s.blur.strength=e.softness,s}function Ui(i,t,e,n,r,s,o){const c=yt(i,t,{bloom:e.glow>0}),l=e.seed*97,a=Math.min(600,Math.round(e.amount)),u=1+(s.bass??0)*e.react*.35;for(let f=0;f<a;f++){const d=Math.pow(O(l,f,1),1-e.depth*.6),g=(3.2+O(l,f,2)*3.4)/(e.speed*(.6+d*.7)),v=r/g+O(l,f,3),y=v%1,p=Math.floor(v);let m,h,S;if(e.area==="cover"){const U=O(l,f+p*23,4);m=o.x+(U-.5)*780,h=o.y+390-O(l,f+p*7,5)*60,S=900*e.height}else e.area==="custom"?(m=e.x+(O(l,f+p*23,4)-.5)*e.width,h=e.y,S=1e3*e.height):e.area==="full"?(m=O(l,f+p*23,4)*2040-60,h=1140-O(l,f+p*7,5)*700,S=1250*e.height):(m=O(l,f+p*23,4)*2040-60,h=1130,S=1250*e.height);S*=.55+d*.6;const b=1-Math.pow(1-y,1.6),x=h-b*S,C=(.35+O(l,f,6)*.6)*e.swayFreq,M=(25+O(l,f,7)*70)*e.sway*(1.2-d*.4),w=O(l,f,8)*6.28,_=m+Math.sin(y*g*C*2+w)*M+e.wind*y*g*60,k=-(1.6*Math.pow(1-y,.6))*S/g,T=Math.cos(y*g*C*2+w)*M*C*2+e.wind*60,A=Math.hypot(T,k),I=J(y/.08),W=1-Math.pow(y,3),B=.62+.38*Math.sin(r*(7+O(l,f,9)*13)+f*2.1),F=J(I*W*B*n*e.intensity*(.5+d*.7)*u);if(F<.01)continue;const G=Ut(e,J(y*.85+(1-d)*.25)),z=e.size*(1.6+d*2.8)*(1-y*.35),E=z*2.5+A*.06*e.length*(.6+d*.6),R=c.take("trace_01");if(R.position.set(_,x),R.rotation=Math.atan2(k,T)+Math.PI/2,R.width=z*8,R.height=E/.66,R.tint=G,R.alpha=F,e.glow>0){const U=c.take("light_01");U.position.set(_,x),U.width=U.height=z*(4+e.glow*3.5),U.tint=G,U.alpha=J(F*.38)}if(O(l,f,10)<e.twinkle&&d>.5){const U=Math.pow(Math.max(0,Math.sin(r*(2.2+O(l,f,11)*2)+f)),14);if(U>.03){const $=c.take("star_06");$.position.set(_,x),$.width=$.height=z*(14+d*10)*U,$.rotation=r*.6+f,$.tint=Ut(e,.05),$.alpha=J(F*U)}}}return c.done(),c.filters=e.glow>0?[c.bloom]:null,c.bloom&&(c.bloom.bloomScale=e.glow*.8),c}const P=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),ht=i=>parseInt(String(i||"#ffffff").slice(1),16)||0,_t=i=>{const t=Math.sin(i*127.1+311.7)*43758.5453;return t-Math.floor(t)},un=(i,t,e)=>{const n=(r,s)=>Math.round(r+(s-r)*e);return n(i>>16&255,t>>16&255)<<16|n(i>>8&255,t>>8&255)<<8|n(i&255,t&255)};function Li(i){let t=Math.floor(i)*2654435761>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}function Kt(i,t,e,n){const r=Math.max(1,Math.round(t.every||1));if(t.trigger==="beat"||t.trigger==="bar"){const u=60/(n.bpm||120)*(t.trigger==="bar"?4:1),f=n.beatOffset||0,d=Math.floor((e-f)/u+1e-6);if(d<0)return null;const g=Math.floor(d/r)*r,v=f+g*u;return v<i.start-1e-6?null:{age:e-v,strength:1,index:g}}const s=n[t.trigger]??[];let o=0,c=s.length;for(;o<c;){const u=o+c>>1;s[u].t<=e?o=u+1:c=u}let l=o-1;if(l<0)return null;l-=l%r;const a=s[l];return!a||a.t<i.start-1e-6?null:{age:e-a.t,strength:P((a.strength??1)*1.1,.45,1),index:l}}const Hi=(i,t,e="expo")=>{if(i<0||i>t*1.6)return 0;const n=i/t;return e==="linear"?P(1-n):e==="smooth"?P(1-n)**2*(3-2*P(1-n)):Math.exp(-4*n)};function Ni(i,t,e,n,r){const{clip:s,params:o}=t;i.scene;const c=r.scale,l=s.id,a=Kt(s,o,e,n);if(!a)return;const{age:u}=a,f=Hi(u,o.decay,o.curve)*o.intensity*a.strength;if(f<=.001&&!["dropSparks"].includes(s.type))return;const d=r.coverCenter,g=o.center==="screen"?{x:960,y:540}:o.center==="custom"?{x:o.cx,y:o.cy}:d,v=p=>i.filter(l,p),y=p=>i.node(l,p);switch(s.type){case"dropRing":{const p=y(()=>{const h=new N;return h.blendMode="add",h.filters=[new tt({strength:3,quality:2})],h}),m=20+u*o.speed;if(p.clear().circle(g.x,g.y,m).stroke({width:o.width*(.6+.4*f),color:ht(o.color),alpha:P(f)}),r.top.push(p),o.distort>0){const h=v(()=>new Te);h.center={x:g.x*c,y:g.y*c},h.amplitude=o.distort*P(f,0,2),h.wavelength=160*c,h.speed=o.speed*c,h.brightness=1+.15*P(f),h.radius=-1,h.time=u,r.all.push(h)}break}case"dropRays":{const p=y(()=>{const C=new N;return C.blendMode="add",C.filters=[new tt({strength:6,quality:2})],C});p.clear();const m=Math.round(o.rays),h=1400*o.length*(.45+.55*(1-Math.exp(-u*6))),S=o.spin*u,b=ht(o.color),x=ht(o.color2);for(let C=0;C<m;C++){const M=C/m*Math.PI*2+S+_t(C+a.index)*.15,w=Math.PI/m*(.35+.4*_t(C*3+1)),_=h*(.6+.4*_t(C*7+a.index));p.moveTo(g.x,g.y).lineTo(g.x+Math.cos(M-w)*_,g.y+Math.sin(M-w)*_).lineTo(g.x+Math.cos(M+w)*_,g.y+Math.sin(M+w)*_).closePath().fill({color:un(b,x,_t(C)),alpha:P(f*.5)})}p.circle(g.x,g.y,90+60*f).fill({color:b,alpha:P(f*.6)}),r.top.push(p);break}case"dropFlash":{const p=y(()=>new N);p.clear().rect(-10,-10,1940,1100).fill({color:ht(o.color),alpha:P(f)}),p.blendMode=o.blend==="normal"?"normal":o.blend,r.top.push(p);break}case"dropZoom":{const p=1+o.zoom*f;if(r.content.scale.x*=p,r.content.scale.y*=p,o.blur>0){const m=v(()=>new vn);m.center={x:g.x*c,y:g.y*c},m.strength=P(o.blur*f,0,1),m.innerRadius=60*c,r.all.push(m)}break}case"dropSparks":{r.top.push(nr(i,l,{mode:"burst",trigger:o.trigger,every:o.every,center:"custom",x:g.x,y:g.y,emitW:0,angle:-90,spread:360,count:o.count,radius:0,speed:o.power,speedVar:.6,gravity:o.gravity,drag:1.4,life:o.decay*1.2,lifeVar:.5,floor:0,bounce:0,length:1.2,size:o.size,texture:"trace_01",colorHot:"#fffbe8",color:o.color,color2:o.color2,intensity:o.intensity*1.2,glow:1,flicker:.3,react:0,seed:7},1,e,n,s,g));break}case"dropSparksOld":{const p=y(()=>{const x=new N;return x.blendMode="add",x});p.clear();const m=o.decay*1.6;if(u>m)break;const h=ht(o.color),S=ht(o.color2),b=a.index*101+7;for(let x=0;x<Math.round(o.count);x++){const C=F=>_t(b+x*13.7+F*3.1),M=C(1)*Math.PI*2,w=o.power*(.25+.75*C(2)),_=1.8,k=w*(1-Math.exp(-_*u))/_,T=g.x+Math.cos(M)*k,A=g.y+Math.sin(M)*k+.5*o.gravity*u*u,I=P(1-u/(m*(.5+.5*C(3))));if(I<=0)continue;const W=(1.4+2.6*C(4))*o.size*(1-u/m*.5),B=un(h,S,C(5));p.circle(T,A,W*3).fill({color:B,alpha:I*.15*o.intensity}),p.circle(T,A,W).fill({color:B,alpha:P(I*o.intensity)})}r.top.push(p);break}case"dropStreak":{const p=y(()=>{const h=new V(i.bandTex);return h.anchor.set(.5),h.blendMode="add",h});p.tint=ht(o.color),p.position.set(g.x,g.y),p.width=1920*1.6*o.length*(.7+.3*(1-f)),p.height=14*o.thickness*(.5+f),p.alpha=P(f),r.top.push(p);const m=i.node(l+"/core",()=>{const h=new V(i.bandTex);return h.anchor.set(.5),h.blendMode="add",h});m.position.set(g.x,g.y),m.width=1920*o.length,m.height=3*o.thickness,m.alpha=P(f),m.tint=16777215,r.top.push(m);break}case"dropPrism":{const p=v(()=>new ee),m=o.split*f*c;p.red={x:m,y:0},p.green={x:0,y:m*.5},p.blue={x:-m,y:-m*.3},r.all.push(p);const h=i.node(l+"/ring",()=>{const b=new N;return b.blendMode="add",b.filters=[new tt({strength:4,quality:2})],b});h.clear();const S=30+u*o.speed;for(const[b,x]of[[16724821,-o.width*.5],[3407752,0],[3377407,o.width*.5]])h.circle(g.x,g.y,S+x).stroke({width:o.width*.5,color:b,alpha:P(f*.8)});r.top.push(h);break}case"dropGlitch":{const p=v(()=>new xn({slices:12,fillMode:2,average:!1})),m=Math.floor(e*30),h=m+"/"+o.slices;if(p.slices!==o.slices&&(p.slices=o.slices),p.__key!==h){const b=Math.random;Math.random=Li(m*977+a.index*31+3);try{p.refresh()}finally{Math.random=b}p.__key=h}p.offset=o.offset*f*c;const S=o.rgb*f*c;p.red={x:S,y:0},p.green={x:0,y:0},p.blue={x:-S,y:0},p.seed=_t(m),f>.02&&r.all.push(p);break}case"dropShake":{const p=e*o.freq,m=h=>Math.sin(p*1.7+h*13.1)*.5+Math.sin(p*2.9+h*7.3)*.3+Math.sin(p*5.3+h*3.7)*.2;r.content.x+=o.amount*f*m(1),r.content.y+=o.amount*f*m(2),r.content.rotation+=o.rotate*f*Math.PI/180*m(3);break}case"dropVignette":{const p="evig/"+o.color+"/"+o.size.toFixed(2),m=y(()=>new V);m.texture=i.generated(p,()=>{const h=document.createElement("canvas");h.width=480,h.height=270;const S=h.getContext("2d"),b=S.createRadialGradient(240,135,480*.5*o.size*.6,240,135,480*.75);return b.addColorStop(0,o.color+"00"),b.addColorStop(1,o.color+"ff"),S.fillStyle=b,S.fillRect(0,0,480,270),i.textureFromCanvas(h)}),m.width=1920,m.height=1080,m.alpha=P(f),r.top.push(m);break}case"dropRipple":{for(let p=0;p<Math.round(o.waves);p++){const m=i.filter(l+"/w"+p,()=>new Te),h=u-p*.14;h<0||(m.center={x:g.x*c,y:g.y*c},m.amplitude=o.amplitude*f,m.wavelength=140*c,m.speed=o.speed*c,m.brightness=1,m.radius=-1,m.time=h,r.all.push(m))}break}case"dropLeak":{const p=y(()=>{const h=new j;h.a=new V(i.softDot),h.b=new V(i.softDot);for(const S of[h.a,h.b])S.anchor.set(.5),S.blendMode="screen",h.addChild(S);return h}),m=1-Math.exp(-u*4);p.a.tint=ht(o.color),p.b.tint=ht(o.color2),p.a.position.set(g.x+300*m,g.y-200*m),p.b.position.set(g.x-260*m,g.y+160*m),p.a.width=p.a.height=1400*o.size*(.6+.4*m),p.b.width=p.b.height=1100*o.size*(.6+.4*m),p.alpha=P(f),r.top.push(p);break}case"dropBars":{const p=y(()=>{const h=new N;return h.blendMode="add",h.filters=[new tt({strength:5,quality:2})],h});p.clear();const m=Math.round(o.bars);for(let h=0;h<m;h++){const S=(h/m+u/o.decay*.8+_t(h+a.index)*.1)%1*1200-60;p.rect(-10,S,1940,o.thickness*(.4+.6*_t(h*5))).fill({color:ht(o.color),alpha:P(f*.55)})}r.top.push(p);break}case"dropSpin":{const p=Math.exp(-u*5/o.decay)*Math.cos(u*14);r.content.rotation+=o.angle*Math.PI/180*p*o.intensity;const m=1+o.zoom*f;r.content.scale.x*=m,r.content.scale.y*=m;break}case"dropBloom":{const p=v(()=>new le({quality:4}));p.threshold=o.threshold,p.bloomScale=o.scale*f,p.brightness=1+.2*f,p.blur=8,f>.01&&r.all.push(p);break}case"dropInvert":{const p=v(()=>{const m=new xe;return m.negative(!1),m});p.alpha=P(f),f>.01&&r.all.push(p);break}case"dropHue":{const p=v(()=>new mn);p.hue=o.hue*f,p.saturation=o.saturation*f,f>.01&&r.all.push(p);break}}}const Y=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),X=(i,t,e)=>i+(t-i)*e,Z=i=>parseInt(String(i||"#ffffff").slice(1),16)||0,fe=(i,t,e)=>{const n=i>>16&255,r=i>>8&255,s=i&255,o=t>>16&255,c=t>>8&255,l=t&255;return Math.round(X(n,o,e))<<16|Math.round(X(r,c,e))<<8|Math.round(X(s,l,e))},Gt=i=>{const t=Math.sin(i*127.1+311.7)*43758.5453;return t-Math.floor(t)};function Vi(i){let t=Math.floor(i)*2654435761>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}const de=(i,t)=>Math.sin(i*1.7+t*13.1)*.5+Math.sin(i*2.9+t*7.3)*.3+Math.sin(i*5.3+t*3.7)*.2;function Qt(i,t,e){const n=document.createElement("canvas");return n.width=i,n.height=t,e(n.getContext("2d"),i,t),lt.from(n)}function Vt(i,t){const e=i.filters;if(!t.length){e&&e.length&&(i.filters=null);return}e&&e.length===t.length&&e.every((n,r)=>n===t[r])||(i.filters=t)}function hn(i){const t=Math.min(Math.abs(i.scale.x),Math.abs(i.scale.y));if(t<.999)return 1;const e=Math.cos(-i.rotation),n=Math.sin(-i.rotation);let r=1;for(const[s,o]of[[0,0],[1920,0],[0,1080],[1920,1080]]){const c=s-i.x,l=o-i.y,a=(c*e-l*n)/t,u=(c*n+l*e)/t,f=a+i.pivot.x-960,d=u+i.pivot.y-540;r=Math.max(r,Math.abs(f)/960,Math.abs(d)/540)}return r>1.0001&&(i.scale.x*=r*1.002,i.scale.y*=r*1.002),r}class $i{constructor(t){this.scene=t,this.pool=new Map,this.filters=new Map,this.textures=new Map,this.gen=new Map,this.mid=new j,this.top=new j,this.back=new j,this.bandTex=Qt(256,8,(e,n,r)=>{const s=e.createLinearGradient(0,0,n,0);s.addColorStop(0,"rgba(255,255,255,0)"),s.addColorStop(.42,"rgba(255,255,255,.15)"),s.addColorStop(.5,"rgba(255,255,255,1)"),s.addColorStop(.58,"rgba(255,255,255,.15)"),s.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=s,e.fillRect(0,0,n,r)}),this.softDot=Qt(64,64,(e,n)=>{const r=e.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(255,255,255,1)"),r.addColorStop(.35,"rgba(255,255,255,.55)"),r.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=r,e.fillRect(0,0,n,n)})}texture(t,e){if(!t)return null;if(this.textures.has(t))return this.textures.get(t);const n=t==="builtin:logo"?this.scene.logoImage:e?.[t];if(!n)return null;const r=lt.from(n);return this.textures.set(t,r),r}node(t,e){let n=this.pool.get(t);return n||(n=e(),n.__fx=!0,this.pool.set(t,n)),n.__used=this.frame,n}filter(t,e){let n=this.filters.get(t);return n||(n=e(),this.filters.set(t,n)),n.__used=this.frame,n}generated(t,e){let n=this.gen.get(t);if(!n&&(n=e(),this.gen.set(t,n),this.gen.size>40)){const[r,s]=this.gen.entries().next().value;s.destroy(!0),this.gen.delete(r)}return n}lookFx(t,e){const n={...t};for(const r of e)if(r.def.kind==="look"){const s=r.params.param,o=n[s]??1;n[s]=o*(1+(r.params.value-1)*r.mix)}for(const r of e)if(r.def.kind==="globals")for(const s of["glow","camera","bass","mass","text"])Number.isFinite(r.params[s])&&(n[s]=X(n[s]??1,r.params[s],r.mix));return n}swapState(t,e,n){const r=(t.clips??[]).filter(d=>d.type==="albumSwap"&&d.enabled&&d.params.image&&!n.muted.has(d.track)).sort((d,g)=>d.start-g.start),s=d=>{let g=null;for(const v of r)v.start<=d&&(v.params.hold||d<=v.end)&&(g=v);return g},o=s(e);if(!o)return null;let c=null,l=0,a=o.start-1e-4;for(c=s(a);c===o&&l++<4;)c=null;let u=1;const f=e-o.start;return o.in.dur>0&&f<o.in.dur&&(u=ot(o.in.ease,f/o.in.dur)),!o.params.hold&&o.out.dur>0&&o.end-e<o.out.dur&&(u=Math.min(u,1-ot(o.out.ease,1-(o.end-e)/o.out.dur))),o.params.transition==="cut"&&(u=u>0?1:0),{clip:o,prev:c,p:Y(u)}}apply(t,e,n,r,s){this.features=s;const o=this.scene;this.frame=(this.frame||0)+1;const c=o.app.screen.width/1920,l=n.assetImages,a={all:[],background:[],cover:[],lyrics:[]},u=[],f=[],d=[];o.content.position.set(960,540),o.content.pivot.set(960,540),o.content.scale.set(1),o.content.rotation=0,o.backWrap.position.set(960,540),o.backWrap.pivot.set(960,540),o.backWrap.scale.set(1),o.backWrap.rotation=0,o.panel.position.set(1408,540),o.panel.pivot.set(1408,540),o.panel.scale.set(1),o.panel.rotation=0,o.panel.alpha=1;const g={all:o.content,background:o.backWrap,cover:o.artGroup,lyrics:o.panel};let v=e.fx.lyrics===!1?1:0,y=1.06,p=0,m=140;for(const M of r)M.clip.type==="lyricsOff"&&M.mix>=v&&(v=M.mix,y=M.params.coverScale,p=M.params.offsetY,m=M.params.slide);e.fx.lyrics===!1&&!r.some(M=>M.clip.type==="lyricsOff")&&(y=1.06),v>0?(o.panel.alpha=1-v,o.panel.x+=m*v,o.panel.visible=v<.999,o.artGroup.x+=470*v/(o.world.scale.x||1),o.artGroup.y+=p*v,o.artGroup.scale.x*=X(1,y,v),o.artGroup.scale.y*=X(1,y,v),o.light.x+=300*v):o.panel.visible=e.fx.lyrics!==!1;const h=this.swapState(e,t,{muted:new Set(e.trackState?.filter(M=>M?.muted).map(M=>M.index)??[])});o.coverB.visible=!1,o.coverB.filters&&(o.coverB.filters=null),o.backgroundB.visible=!1,o.cover.x=0,o.cover.y=0,o.cover.alpha=1,o.cover.scale.x=Math.abs(o.cover.scale.x);let S=0;if(h){const M=this.texture(h.clip.params.image,l),w=h.prev?this.texture(h.prev.params.image,l):null;if(M){const _=h.p,k=h.clip.params.transition;o.cover.texture=te(w??o.texture),o.cover.width=o.cover.height=750,o.background.texture=o.bake(h.clip.params.swapBackground&&h.prev?.params.swapBackground!==!1&&w?w:o.texture),o.coverB.texture=te(M),o.coverB.width=o.coverB.height=750,o.coverB.visible=!0,o.coverB.x=0,o.coverB.alpha=1;const T=_>=.5?1:0;if(k==="crossfade"||k==="zoom"){if(o.coverB.alpha=_,k==="zoom"){const W=1+.22*Math.sin(Math.PI*_);o.artGroup.scale.x*=W,o.artGroup.scale.y*=W}}else if(k==="flash")o.coverB.alpha=T,S=1-Math.abs(2*_-1);else if(k==="slide")o.cover.x=-820*_,o.coverB.x=820*(1-_);else if(k==="spin"){const W=Math.abs(Math.cos(Math.PI*_));o.coverB.alpha=T,o.cover.alpha=1-T,o.coverHolder.scale.x=Math.max(.02,W)}else if(k==="glitch"){o.coverB.alpha=T;const W=1-Math.abs(2*_-1);o.rgb.red={x:o.rgb.red.x+40*W,y:8*W},o.rgb.blue={x:o.rgb.blue.x-40*W,y:-6*W},o.coverHolder.x=(Gt(Math.floor(t*30))-.5)*60*W}else if(k?.startsWith("gl:")){const W=k.slice(3),B=this.filter("swap/"+W,()=>Le(W));B&&_>0&&_<1?(Xt(B,{progress:_,mode:0,from:w??o.texture}),o.coverB.filters=[B],o.coverB.alpha=1):o.coverB.alpha=_>=1?1:0}else o.coverB.alpha=_>0?1:0;k!=="slide"&&k!=="spin"&&(o.cover.alpha=o.coverB.alpha>=.999?0:1);const A=k?.startsWith("gl:");k!=="spin"&&(o.coverHolder.scale.x=1),k!=="glitch"&&(o.coverHolder.x=0),h.clip.params.swapBackground&&(o.backgroundB.texture=o.bake(M),o.backgroundB.visible=!0,o.backgroundB.alpha=k==="flash"||k==="spin"||k==="glitch"?T:A?ot("sine.inOut",_):_,o.backgroundB.position.copyFrom(o.background.position),o.backgroundB.rotation=o.background.rotation,ae(o.backgroundB,Math.min(o.background.width,o.background.height)),o.backgroundB.tint=o.background.tint);const I=h.prev?.params.applyColor?Z(h.prev.params.accent):o.themeColor;h.clip.params.applyColor?o.applyAccent(fe(I,Z(h.clip.params.accent),_)):h.prev?.params.applyColor&&o.applyAccent(I)}}else{o.coverHolder.scale.x=1,o.coverHolder.x=0;{const w=te(o.texture);o.cover.texture!==w&&(o.cover.texture=w,o.cover.width=o.cover.height=750)}const M=o.bake(o.texture);o.background.texture!==M&&(o.background.texture=M)}this.bgMode(o,t,r,l),o.coverMask.visible=!!h&&h.clip.params.transition==="slide",o.coverHolder.mask=o.coverMask.visible?o.coverMask:null,o.backFx.visible=!1;{const M=o.baseAdjust??{brightness:1,saturation:1,contrast:1,gamma:1};o.bgAdjust.enabled=!!o.baseAdjust,o.bgAdjust.brightness=M.brightness,o.bgAdjust.saturation=M.saturation,o.bgAdjust.contrast=M.contrast,o.bgAdjust.gamma=M.gamma}for(const M of r)if(M.clip.type==="background"){const w=M.params,_=M.mix,k=X(5,w.blur,_),T=Math.sqrt(Math.max(0,k*k-25));if(o.bgBlur.enabled=T>.3,o.bgBlur.strength=Math.max(.01,T),o.background.width*=X(1,w.zoom,_),o.background.height*=X(1,w.zoom,_),ae(o.backgroundB,Math.min(o.background.width,o.background.height)),o.background.x+=Math.sin(t*.11*w.drift)*50*_*w.drift,o.bgAdjust.enabled=!0,o.bgAdjust.brightness*=X(1,w.style==="dark"?w.brightness*.55:w.brightness,_),o.bgAdjust.saturation*=X(1,w.saturation,_),w.style==="gradient"||w.style==="solid"){const A="bg/"+w.style+w.color+w.color2;o.backFx.texture=this.generated(A,()=>Qt(16,256,(I,W,B)=>{if(w.style==="solid"){I.fillStyle=w.color,I.fillRect(0,0,W,B);return}const F=I.createLinearGradient(0,0,0,B);F.addColorStop(0,w.color),F.addColorStop(1,w.color2),I.fillStyle=F,I.fillRect(0,0,W,B)})),o.backFx.visible=!0,o.backFx.alpha=_,o.backFx.position.set(-200,-200),o.backFx.width=2320,o.backFx.height=1480}}let b=0,x=0,C=null;for(const M of r){const{clip:w,def:_,params:k,mix:T}=M,A=w.id,I=k.target??"all";if(_.kind==="post"){this.curClip=w;const F=this.post(w.type,A,k,T,t,M.local,c);F&&a[I].push(...Array.isArray(F)?F:[F]);continue}if(_.kind==="classic")continue;if(_.kind==="bgshader"){const F=this.filter(A,()=>ar(w.type.replace(/^bg/,"").replace(/^./,U=>U.toLowerCase()))),G=this.ctx?.kick??[];let z=0,E=G.length;for(;z<E;){const U=z+E>>1;G[U].t<=t?z=U+1:E=U}const R=z?t-G[z-1].t:9;lr(F,k,T,t,s??{},Math.exp(-R/.16)),a.background.push(F);continue}if(_.kind==="event"){if(!C){const F=o.artGroup.getGlobalPosition();C={scale:c,top:u,all:a.all,content:o.content,coverCenter:{x:F.x/c,y:F.y/c}}}Ni(this,M,t,this.ctx??{},C);continue}if(_.kind==="transform"){this.transformFx(w.type,k,T,t,g[I]??o.content);continue}if(w.type==="logoIntro"){const F=this.logoIntro(M,u,l);b=Math.max(b,F.blur),x=Math.max(x,F.dim);continue}if(_.kind!=="overlay")continue;const W=k.layer==="back"?d:["flash","strobe","fade","iris","cinemaBars"].includes(w.type)?u:f,B=this.overlay(w.type,A,k,T,t,M,n,s,l);B&&W.push(B)}if(S>0){const M=this.node("swapflash",()=>new N);M.clear().rect(0,0,1920,1080).fill({color:16777215,alpha:S*.95}),M.blendMode="add",u.push(M)}if(b>0){const M=this.filter("intro-blur",()=>new tt({strength:1,quality:4}));M.strength=b,a.all.push(M)}if(x>0){const M=this.node("intro-dim",()=>new N);M.clear().rect(-10,-10,1940,1100).fill({color:0,alpha:x}),u.unshift(M)}hn(o.content),hn(o.backWrap),Vt(o.content,a.all),Vt(o.backWrap,[...o.bgAdjust.enabled?[o.bgAdjust]:[],...a.background]),Vt(o.artGroup,[...o.coverBase??[],...a.cover]),Vt(o.panel,a.lyrics),this.mount(o.fxBack,d),this.mount(this.mid,f),this.mount(this.top,u),this.sweep()}textureFromCanvas(t){return lt.from(t)}bgMode(t,e,n,r){t.artGroup.alpha=1,t.atmosphere.layer.alpha=1;const s=[...n].reverse().find(w=>w.clip.type==="bgMode");if(!s||s.mix<=0){t.bgMain.visible=t.bgFill.visible=!1;return}const o=s.params,c=s.mix,l=o.image&&this.texture(o.image,r)||t.texture;if(!l){t.bgMain.visible=t.bgFill.visible=!1;return}if(o.hideLyrics!==!1&&(t.panel.alpha*=1-c,t.panel.alpha<.002&&(t.panel.visible=!1)),o.hideCover!==!1){t.artGroup.alpha=1-c;const w=1-.06*c;t.artGroup.scale.x*=w,t.artGroup.scale.y*=w}t.atmosphere.layer.alpha=1-c*(1-o.lights),t.light.alpha*=1-c*(1-o.lights);const a=Math.max(.01,s.clip.end-s.clip.start),u=Y((e-s.clip.start)/a),f=this.features?.kick??0,d=l.width||1,g=l.height||1,v=d/g,y=1920,p=1080,m=o.zoom*(1+o.drift*u)*(1+o.punch*f),h=Math.max(y/d,p/g),S=Math.min(y/d,p/g),b=(o.fit==="contain"?S:h)*m,x=o.panX*Math.max(0,d*b-y)/2,C=o.panY*Math.max(0,g*b-p)/2;if(t.bgMain.texture=l,t.bgMain.visible=!0,t.bgMain.alpha=c,t.bgMain.width=d*b,t.bgMain.height=g*b,t.bgMain.position.set(960-x,540-C),o.fit==="contain"&&Math.abs(v-y/p)>.01){t.bgFill.texture=t.bake(l),t.bgFill.visible=!0,t.bgFill.alpha=c;const w=h*m*1.08;t.bgFill.width=d*w,t.bgFill.height=g*w,t.bgFill.position.set(960,540),t.bgFill.tint=10132122}else t.bgFill.visible=!1;const M=[];if(o.blur>0){const w=this.filter(s.clip.id+"/blur",()=>new tt({strength:1,quality:4}));w.strength=o.blur,M.push(w)}if(o.dim>0||o.saturation!==1||o.contrast!==1){const w=this.filter(s.clip.id+"/adj",()=>new Zt);w.brightness=1-o.dim,w.saturation=o.saturation,w.contrast=o.contrast,M.push(w)}Vt(t.bgMain,M)}coverCenter(){const t=this.scene,e=t.artGroup.getGlobalPosition(),n=t.app.screen.width/1920;return{x:e.x/n,y:e.y/n}}mount(t,e){const n=t.children;if(!(n.length===e.length&&n.every((r,s)=>r===e[s]))){t.removeChildren();for(const r of e)t.addChild(r)}}sweep(){if(!(this.frame%30)){for(const[t,e]of this.pool)this.frame-e.__used>90&&(e.destroy({children:!0}),this.pool.delete(t));for(const[t,e]of this.filters)this.frame-e.__used>90&&(e.destroy(),this.filters.delete(t))}}transformFx(t,e,n,r,s){if(s){if(t==="zoomPunch"){const o=1+e.amount*n;s.scale.x*=o,s.scale.y*=o}else if(t==="shake"){const o=e.amount*n,c=e.speed;s.x+=o*de(r*c,1),s.y+=o*de(r*c,2),s.rotation+=e.rotate*n*Math.PI/180*de(r*c,3)}else if(t==="transform"){s.x+=e.x*n,s.y+=e.y*n;const o=X(1,e.scale,n);s.scale.x*=o,s.scale.y*=o,s.rotation+=e.rotate*n*Math.PI/180}}}post(t,e,n,r,s,o,c){const l=a=>this.filter(e,a);switch(t){case"godRays":{const a=l(()=>Mt("rays"));return St(a,{t:s*n.speed,mix:r,bass:this.features?.bass??0,b:[n.angle*Math.PI/180,n.gain*1.6,n.lacunarity*.6,n.sharp??.5],c1:n.color??"#fff1c8"}),a}case"lightScatter":{const a=l(()=>Mt("scatter"));return St(a,{t:s,mix:r,bass:this.features?.bass??0,kick:this.features?.kick??0,b:[n.length,n.gain,n.decay,n.threshold],c:[n.x/1920,n.y/1080,n.tint,0],c1:n.color}),a}case"heatHaze":{const a=l(()=>Mt("heat"));return St(a,{t:s,mix:r,b:[n.strength*c,n.scale,n.speed,n.bottom]}),a}case"filmBurn":{const a=l(()=>Mt("burn"));return St(a,{t:s*n.speed,mix:r,bass:this.features?.bass??0,b:[0,n.intensity,n.scale,n.edge],c1:n.color,c2:n.color2}),a}case"pixelSort":{const a=l(()=>Mt("sort"));return St(a,{t:s,mix:r,b:[n.length*c,n.threshold,n.angle*Math.PI/180,n.amount]}),a}case"thermal":{const a=l(()=>Mt("thermal"));return St(a,{t:s,mix:r,bass:this.features?.bass??0,b:[n.contrast,n.shift,0,n.react]}),a}case"edgeGlow":{const a=l(()=>Mt("edges"));return St(a,{t:s,mix:r,bass:this.features?.bass??0,b:[n.gain,n.threshold,n.width*c,n.dim],c1:n.color,c2:n.color2}),a}case"mirrorFx":{const a=l(()=>Mt("mirror"));return St(a,{t:s,mix:r,b:[Number(n.mode),0,0,0]}),a}case"sceneWipe":{const a=this.filter(e+"/"+n.name,()=>Le(n.name));if(!a)return null;const u=this.curClip,f=Math.max(.01,u.end-u.start),d=Y((s-u.start)/f),g=Y(n.hold,0,.8)/2,v=m=>ot(n.ease,Y(m)),y=Z(n.color),p=[(y>>16&255)/255,(y>>8&255)/255,(y&255)/255,1];return d<.5-g?Xt(a,{progress:v(d/(.5-g)),mode:1,color:p}):d<=.5+g?Xt(a,{progress:1,mode:1,color:p}):Xt(a,{progress:v((d-.5-g)/(.5-g)),mode:2,color:p}),a}case"bloom":{const a=l(()=>new le({quality:4}));return a.threshold=n.threshold,a.bloomScale=n.scale*r,a.brightness=X(1,n.brightness,r),a.blur=n.blur,a}case"zoomBlur":{const a=l(()=>new vn);return a.strength=n.strength*r,a.center={x:n.cx*c,y:n.cy*c},a.innerRadius=n.inner*c,a}case"motionBlur":{const a=l(()=>new bn({kernelSize:15}));return a.velocity={x:n.vx*r*c,y:n.vy*r*c},a}case"colorGrade":{const a=l(()=>new Zt);return a.brightness=X(1,n.brightness,r),a.contrast=X(1,n.contrast,r),a.saturation=X(1,n.saturation,r),a.gamma=X(1,n.gamma,r),a.red=X(1,n.red,r),a.green=X(1,n.green,r),a.blue=X(1,n.blue,r),a}case"hue":{const a=l(()=>new mn);let u=n.hue+n.spin*s;return u=((u+180)%360+360)%360-180,a.hue=u*r,a.saturation=n.saturation*r,a.lightness=n.lightness*r,a}case"tint":{const a=l(()=>new Go);return a.color=Z(n.color),a.alpha=n.alpha*r,a}case"mono":{const a=l(()=>new Zt);return a.saturation=1-n.amount*r,a}case"invert":{const a=l(()=>{const u=new xe;return u.negative(!1),u});return a.alpha=Y(n.amount*r),a}case"sepia":{const a=l(()=>{const u=new xe;return u.sepia(!1),u});return a.alpha=Y(n.amount*r),a}case"blur":{const a=l(()=>new tt({strength:1,quality:4}));return a.strength=Math.max(.01,n.strength*r*c),a}case"tiltShift":{const a=l(()=>new ii);return a.blur=n.blur*r*c,a.gradientBlur=n.gradient*c,a}case"halftone":{if(r<.5)return null;const a=l(()=>new fr);return a.scale=n.scale,a.angle=n.angle,a.grayscale=n.gray,a}case"crt":{const a=l(()=>new hr);return a.curvature=n.curvature*r,a.lineWidth=n.lineWidth,a.lineContrast=n.lineContrast*r,a.noise=n.noise*r,a.vignetting=n.vignetting*r,a.time=s*2,a.seed=Gt(Math.floor(s*30)),a}case"oldFilm":{const a=l(()=>new ur);return a.sepia=n.sepia*r,a.noise=n.noise*r,a.scratch=n.scratch*r,a.vignetting=n.vignetting*r,a.seed=Gt(Math.floor(s*24)),a}case"crossHatch":return r>=.5?l(()=>new Ro):null;case"ascii":{if(r<.5)return null;const a=l(()=>new ko);return a.size=n.size,a}case"chromatic":{const a=l(()=>new ee),u=n.amount*r*c,f=n.angle*Math.PI/180;return a.red={x:u*Math.cos(f),y:u*Math.sin(f)},a.green={x:0,y:0},a.blue={x:-u*Math.cos(f),y:-u*Math.sin(f)},a}case"glitch":{const a=l(()=>new xn({slices:10,fillMode:2,average:!1})),u=Math.floor(s*n.rate),f=u+"/"+n.slices;if(a.slices!==n.slices&&(a.slices=n.slices),a.__key!==f){const g=Math.random;Math.random=Vi(u*977+n.slices*31+7);try{a.refresh()}finally{Math.random=g}a.__key=f}a.offset=n.offset*r*c,a.direction=n.direction,a.seed=Gt(u);const d=n.rgb*r*c;return a.red={x:d,y:0},a.green={x:0,y:0},a.blue={x:-d,y:0},a}case"pixelate":{const a=l(()=>new cr(1)),u=Math.max(1,Math.round(X(1,n.size,r)*c));return a.size=u,u>1?a:null}case"shockwave":{const a=l(()=>new Te);return a.center={x:n.cx*c,y:n.cy*c},a.amplitude=n.amplitude*r,a.wavelength=n.wavelength*c,a.speed=n.speed*c,a.brightness=X(1,n.brightness,r),a.radius=-1,a.time=o,a}case"twist":{const a=l(()=>new ui);return a.offset={x:n.cx*c,y:n.cy*c},a.radius=n.radius*c,a.angle=n.angle*r,a}case"bulge":{const a=l(()=>new Io);return a.center={x:n.cx/1920,y:n.cy/1080},a.radius=n.radius*c,a.strength=n.strength*r,a}case"reflection":{const a=l(()=>new Yo);return a.boundary=n.boundary,a.amplitude={x:n.amplitude*r,y:n.amplitude*r},a.waveLength={x:n.wavelength,y:n.wavelength*1.5},a.time=s,a.alpha={x:1,y:1},a}}return null}overlay(t,e,n,r,s,o,c,l,a){switch(t){case"flash":{const u=this.node(e,()=>new N);return u.clear().rect(-10,-10,1940,1100).fill({color:Z(n.color),alpha:Y(n.intensity*r)}),u.blendMode=n.blend==="normal"?"normal":n.blend,u}case"strobe":{const u=this.node(e,()=>new N),f=60/(this.ctx.bpm||120)/Number(n.rate||1),d=((s-(this.ctx.beatOffset||0))/f%1+1)%1;return u.clear(),d<n.duty&&u.rect(-10,-10,1940,1100).fill({color:Z(n.color),alpha:Y(n.intensity*r)}),u.blendMode="add",u}case"fade":{const u=this.node(e,()=>new N);return u.clear().rect(-10,-10,1940,1100).fill({color:Z(n.color),alpha:Y(n.amount*r)}),u}case"cinemaBars":{const u=this.node(e,()=>new N);u.clear();const f={color:Z(n.color),alpha:n.opacity};if(n.mode==="sides"){const d=n.height*1920;u.rect(-d+d*r-2,-10,d+2,1100).fill(f).rect(1920-d*r,-10,d+2,1100).fill(f)}else{const d=n.height*1080;n.mode!=="bottom"&&u.rect(-10,-d+d*r-2,1940,d+2).fill(f),n.mode!=="top"&&u.rect(-10,1080-d*r,1940,d+2).fill(f)}return u}case"iris":{const u=this.node(e,()=>{const v=new j;return v.g=new N,v.ring=new N,v.blur=new tt({strength:1,quality:3}),v.addChild(v.g,v.ring),v}),f=Math.max(Math.hypot(n.cx,n.cy),Math.hypot(1920-n.cx,n.cy),Math.hypot(n.cx,1080-n.cy),Math.hypot(1920-n.cx,1080-n.cy))+n.feather*2+40;let d=Math.max(0,n.radius),g=1;if(n.reveal==="radius"?d=n.invert?n.radius*r:X(f,n.radius,r):n.reveal==="fade"&&(g=r),u.g.clear(),n.invert)d>.5&&u.g.circle(n.cx,n.cy,d).fill({color:Z(n.color)});else if(d<f){const v=f*2+200;u.g.circle(n.cx,n.cy,d+v/2).stroke({width:v,color:Z(n.color)})}return u.g.filters=n.feather>0?[u.blur]:null,u.blur.strength=n.feather/2,u.ring.clear(),n.ring>0&&d>1&&d<f&&u.ring.circle(n.cx,n.cy,d).stroke({width:n.ring,color:Z(n.ringColor),alpha:n.reveal==="radius"?1:g}),u.alpha=Y(g*(n.opacity??1)),u}case"vignette":{const u="vig/"+n.color+"/"+n.size.toFixed(2)+"/"+n.softness.toFixed(2),f=this.node(e,()=>new V);return f.texture=this.generated(u,()=>Qt(480,270,(d,g,v)=>{const y=Math.max(1,g*.6*n.size),p=y+g*.9*n.softness,m=d.createRadialGradient(g/2,v/2,y*(1-n.softness*.5),g/2,v/2,p),h=n.color;m.addColorStop(0,h+"00"),m.addColorStop(1,h+"ff"),d.fillStyle=m,d.fillRect(0,0,g,v)})),f.width=1920,f.height=1080,f.alpha=Y(n.amount*r),f}case"lightLeak":{const u=this.node(e,()=>{const d=new j;d.a=new V(this.softDot),d.b=new V(this.softDot);for(const g of[d.a,d.b])g.anchor.set(.5),g.blendMode="screen",d.addChild(g);return d}),f=n.speed;return u.a.tint=Z(n.color),u.b.tint=Z(n.color2),u.a.position.set(960+Math.sin(s*f*.7)*900,300+Math.cos(s*f*.5)*260),u.b.position.set(960+Math.cos(s*f*.6+1)*800,780+Math.sin(s*f*.8)*240),u.a.width=u.a.height=1500*n.size,u.b.width=u.b.height=1200*n.size,u.alpha=Y(n.intensity*r*(.8+.2*Math.sin(s*f*2.3))),u}case"spectrum":return this.spectrum(e,n,r,s,c);case"waveform":return this.waveform(e,n,r,s,o,c);case"sparks":return nr(this,e,n,r,s,{...this.ctx,bass:l?.bass},o.clip,this.coverCenter());case"embersPro":return ln(this,e,n,r,s,{bass:l?.bass});case"risingSparks":return Ui(this,e,n,r,s,{bass:l?.bass},this.coverCenter());case"smokePro":return zi(this,e,n,r,s);case"firePro":return Oi(this,e,n,r,s,{bass:l?.bass});case"lightning":return Wi(this,e,n,r,s,this.ctx??{},o.clip,this.coverCenter());case"lensFlare":return Bi(this,e,n,r,s,{bass:l?.bass});case"glints":return Gi(this,e,n,r,s,{bass:l?.bass},this.coverCenter());case"aura":return Ei(this,e,n,r,s,{bass:l?.bass,kickEnv:l?.kick},this.coverCenter());case"impact":return Di(this,e,n,r,s,this.ctx??{},o.clip,this.coverCenter());case"windowLight":return Ri(this,e,n,r,s);case"particles":return this.particles(e,n,r,s,l);case"text":{const u=this.node(e,()=>{const v=new j;return v.txt=new Rt({text:"",style:{}}),v.txt.anchor.set(.5),v.glow=new tn({distance:20,outerStrength:2,quality:.2}),v.blur=new tt({strength:0,quality:3}),v.addChild(v.txt),v}),f=[n.text,n.font,n.size,n.color,n.spacing,n.stroke,n.strokeColor].join("|"),d=n.anim==="track"?n.spacing+(1-r)*40:n.spacing;u.sig!==f+d.toFixed(1)&&(u.sig=f+d.toFixed(1),u.txt.text=n.text||" ",u.txt.style={fontFamily:n.font+", Arial, sans-serif",fontSize:n.size,fontWeight:"900",fill:Z(n.color),letterSpacing:d,stroke:n.stroke>0?{color:Z(n.strokeColor),width:n.stroke}:void 0,align:"center"}),u.position.set(n.x,n.y+(n.anim==="up"?(1-r)*70:0)),u.scale.set(n.anim==="scale"?.6+.4*r:1),u.alpha=n.anim==="track"||n.anim==="blur"||n.anim==="fade"||n.anim==="up"||n.anim==="scale"?r:1;const g=[];return n.glow>0&&(u.glow.color=Z(n.color),u.glow.outerStrength=n.glow*2,g.push(u.glow)),n.anim==="blur"&&r<1&&(u.blur.strength=(1-r)*24,g.push(u.blur)),u.txt.filters=g.length?g:null,u}case"image":{const u=this.texture(n.image,a);if(!u)return null;const f=this.node(e,()=>{const d=new j;return d.s=new V,d.s.anchor.set(.5),d.glow=new tn({distance:24,outerStrength:2,quality:.2,color:16777215}),d.addChild(d.s),d});return f.s.texture=u,f.position.set(n.x,n.y),f.s.scale.set(n.scale*(1920/Math.max(u.width,u.height))*.5),f.rotation=n.rotate*Math.PI/180,f.alpha=Y(n.opacity*r),f.s.blendMode=n.blend,f.s.filters=n.glow>0?[f.glow]:null,f.glow.outerStrength=n.glow*2,f}}return null}spectrum(t,e,n,r,s){const o=this.node(t,()=>new N);if(o.clear(),!s?.spectrum?.length)return o;const c=s.hz||60,l=s.spectrum.length,a=Math.min(l-1,Math.max(0,Math.floor(r*c))),u=Math.min(61,s.spectrum[0].length),f=Math.max(.001,e.smooth*.22),d=Math.min(18,Math.round(e.smooth*18)),g=M=>{let w=0;for(let _=0;_<=d&&a-_>=0;_++)w=Math.max(w,s.spectrum[a-_][M]*Math.exp(-_/c/f));return w},v=Math.round(e.count),y=1920*e.width,p=(1920-y)/2,m=y/v,h=Math.max(1,m*(1-e.gap)),S=Z(e.color),b=Z(e.color2),x=new Array(v);for(let M=0;M<v;M++){let w=(M+.5)/v;e.symmetric&&(w=Math.abs(w*2-1));const _=Math.pow(w,1.35)*(u-1),k=Math.floor(_),T=X(g(k),g(Math.min(u-1,k+1)),_-k);x[M]=Math.pow(Y(T*1.7*X(e.low,e.high,w)+(this.features?.bassSweep?.length?Ge(this.features.bassSweep,(M+.5)/v):0)),1.1)*e.height*n}const C=e.position==="both"?["bottom","top"]:[e.position];for(const M of C){const w=M==="bottom"?1080-e.offset:M==="top"?e.offset:540,_=M==="top"?1:-1;if(e.style==="line"||e.style==="fill"){const k=x.map((T,A)=>[p+(A+.5)*m,w+_*T]);if(M==="center")for(const T of k)T[1]=540-Math.abs(T[1]-540);o.moveTo(p,w);for(let T=0;T<k.length;T++){const A=k[T],I=k[T+1]??A;o.quadraticCurveTo(A[0],A[1],(A[0]+I[0])/2,(A[1]+I[1])/2)}if(o.lineTo(p+y,w),e.style==="fill"){if(M==="center")for(let T=k.length-1;T>=0;T--)o.lineTo(k[T][0],1080-k[T][1]);o.closePath().fill({color:S,alpha:e.opacity*.85})}else o.stroke({width:4,color:S,alpha:e.opacity,cap:"round",join:"round"});continue}for(let k=0;k<v;k++){const T=Math.max(e.style==="dots"?0:2,x[k]),A=p+k*m+(m-h)/2,I=fe(S,b,k/Math.max(1,v-1));if(e.style==="dots"){o.circle(A+h/2,w+_*T,Math.max(2,h/2)).fill({color:I,alpha:e.opacity});continue}let W=_<0?w-T:w,B=T;(M==="center"||e.style==="mirror")&&(W=w-T,B=T*2,M!=="center"&&e.style==="mirror"&&(W=w-T,B=T*2)),e.round?o.roundRect(A,W,h,B,Math.min(h/2,B/2)).fill({color:I,alpha:e.opacity}):o.rect(A,W,h,B).fill({color:I,alpha:e.opacity})}}return o}waveform(t,e,n,r,s,o){const c=this.node(t,()=>{const M=new j;return M.g=new N,M.glow=new tt({strength:6,quality:2}),M.gl=new N,M.gl.filters=[M.glow],M.gl.blendMode="add",M.addChild(M.gl,M.g),M}),l=c.g,a=c.gl;l.clear(),a.clear();const u=o?.wavePeaks??(o?.rms?{rate:o.hz||60,data:o.rms}:null);if(!u)return c;const f=Math.max(1,e.bar+e.gap),d=Math.max(4,Math.floor(e.width/f)),g=e.x-e.width/2,v=e.height/2,y=e.mode==="static"?Math.max(.1,s.clip.end-s.clip.start):e.window,p=e.mode==="static"?s.clip.start:r-y*e.playhead,m=Math.max(1,Math.round(e.smooth*12)),h=M=>{const w=Math.floor(M*u.rate);if(w<0||w>=u.data.length)return 0;let _=0,k=0;for(let T=-m;T<=m;T++){const A=w+T;A>=0&&A<u.data.length&&(_+=u.data[A],k++)}return Math.min(1,_/k*e.gain)},S=Z(e.color),b=Z(e.color2),x=n,C=[];for(let M=0;M<d;M++){const w=p+(M+.5)/d*y,_=h(w)*x,k=g+M*f,A=w<=r?b:S;if(e.style==="line"||e.style==="fill"){C.push([k+e.bar/2,_,A]);continue}const I=Math.max(e.style==="dots"?0:1.5,_*v*(e.style==="bars"?2:1));if(e.style==="dots"){l.circle(k+e.bar/2,e.y-I,e.bar/2+.5).fill({color:A,alpha:e.opacity});continue}const W=e.style==="bars"?e.y+v-I:e.y-I,B=e.style==="bars"?I:I*2;e.round&&e.bar>2?l.roundRect(k,W,e.bar,B,Math.min(e.bar/2,B/2)).fill({color:A,alpha:e.opacity}):l.rect(k,W,e.bar,B).fill({color:A,alpha:e.opacity})}if(C.length){const M=g+e.width*(e.mode==="static"?(r-p)/y:e.playhead);for(const[w,_]of[[b,!0],[S,!1]]){const k=C.filter(T=>_?T[0]<=M:T[0]>=M);if(!(k.length<2))if(e.style==="fill"){l.moveTo(k[0][0],e.y);for(const T of k)l.lineTo(T[0],e.y-T[1]*v);for(let T=k.length-1;T>=0;T--)l.lineTo(k[T][0],e.y+k[T][1]*v);l.closePath().fill({color:w,alpha:e.opacity})}else{l.moveTo(k[0][0],e.y-k[0][1]*v);for(const T of k)l.lineTo(T[0],e.y-T[1]*v);l.stroke({width:Math.max(1,e.bar*.6),color:w,alpha:e.opacity,join:"round",cap:"round"})}}}if(e.showLine){const M=g+e.width*(e.mode==="static"?Y((r-p)/y):e.playhead);l.rect(M-1.5,e.y-v-14,3,v*2+28).fill({color:Z(e.lineColor),alpha:Math.min(1,e.opacity+.35)*x})}return a.visible=e.glow>0,a.visible&&(a.context=l.context),c.glow.strength=4+e.glow*6,a.alpha=Y(e.glow*.6),c}particles(t,e,n,r,s){if(e.kind==="embers")return ln(this,t,{area:"bottom",amount:e.amount,speed:e.speed,height:e.spread,turb:1,wind:e.wind,size:e.size,colorHot:"#fff6d8",color:e.color,color2:e.color2,intensity:1,glow:e.glow*.8,react:e.react,seed:e.seed},n,r,{bass:s?.bass});const o=this.node(t,()=>{const m=new N;return m.blendMode="add",m});o.clear();const c=Math.round(e.amount),l=e.kind,a=Z(e.color),u=Z(e.color2),f=e.seed*1e3,d=(s?.bass??0)*e.react,g=e.speed,v=e.size,y=e.wind,p=e.glow;for(let m=0;m<c;m++){const h=w=>Gt(f+m*17.13+w*3.71),S=fe(a,u,h(1));let b,x,C,M;if(l==="embers"){const w=(3.2+h(2)*3.8)/g,_=(r+h(3)*w)%w,k=_/w;b=h(4)*2100-90+Math.sin(r*(.6+h(5))+h(6)*6.3)*40*e.spread+y*k*420,x=1120-k*(1260*e.spread),C=(2+h(7)*3.6)*v*(1-k*.55)*(1+d*.35),M=Math.sin(Math.PI*k)*(.55+.45*Math.sin(r*(9+h(8)*14)+m))*(.75+d*.3)}else if(l==="snow"){const w=(9+h(2)*8)/g,_=(r+h(3)*w)%w/w;b=h(4)*2100-90+Math.sin(r*(.4+h(5)*.6)+h(6)*6.3)*50+y*_*600,x=-40+_*1180,C=(1.5+h(7)*3.2)*v,M=.55+.45*h(8)}else if(l==="dust")b=((h(4)*2e3+r*(8+h(5)*20)*g*(1+y))%2e3+2e3)%2e3-40,x=((h(6)*1160-r*(4+h(7)*10)*g)%1160+1160)%1160-40,C=(.6+h(8)*1.6)*v,M=(.15+.35*h(9))*(.6+.4*Math.sin(r*2+m));else if(l==="sparkle"){b=h(4)*1920,x=h(6)*1080;const w=Math.pow(Math.max(0,Math.sin(r*(1.2+h(5)*2.5)*g+h(7)*6.3)),10);C=(3+h(8)*7)*v*(1+d*.4),M=w,M>.02&&o.moveTo(b-C*2,x).lineTo(b+C*2,x).moveTo(b,x-C*2).lineTo(b,x+C*2).stroke({width:Math.max(1,C*.25),color:S,alpha:M*n})}else if(l==="bokeh"){b=((h(4)*2200+r*(6+h(5)*12)*g+y*r*20)%2200+2200)%2200-140,x=h(6)*1080+Math.sin(r*.3*g+h(7)*6)*60,C=(30+h(8)*80)*v*(1+d*.25),M=(.08+.14*h(9))*(.7+.3*Math.sin(r*.8+m)),o.circle(b,x,C).fill({color:S,alpha:M*n});continue}else if(l==="rain"){const w=(.7+h(2)*.5)/g,_=(r+h(3)*w)%w/w;b=h(4)*2200-140+y*_*300,x=-60+_*1220,C=v;const k=(28+h(5)*30)*v;o.moveTo(b,x).lineTo(b-y*12,x-k).stroke({width:1.2*C,color:S,alpha:(.25+.35*h(6))*n});continue}else if(l==="stars"){const w=(2.2+h(2)*2)/g,_=(r+h(3)*w)%w/w,k=h(4)*Math.PI*2,T=Math.pow(_,2.2)*1300*e.spread;b=960+Math.cos(k)*T,x=540+Math.sin(k)*T,C=(.6+_*2.4)*v;const A=T*.12*(1+d);o.moveTo(b,x).lineTo(b-Math.cos(k)*A,x-Math.sin(k)*A).stroke({width:C,color:S,alpha:_*n});continue}l!=="sparkle"&&(M<=.01||(p>0&&o.circle(b,x,C*(2.6+p)).fill({color:S,alpha:Y(M*.18*p*n)}),o.circle(b,x,C).fill({color:S,alpha:Y(M*n)})))}return o}logoIntro(t,e,n){const{clip:r,params:s}=t,o=r.end-r.start,c=t.local,l=Math.max(0,c-(s.delay??0)),a=Math.max(.001,r.in.dur),u=Math.max(.001,r.out.dur),f=o-r.out.dur-(s.delay??0),d=r.in.dur?ot(r.in.ease,l/a):1,g=l>=f?ot(r.out.ease,(l-f)/u):0,v=l>=f?Y((l-f)/(u*s.clear)):0,y=ot("power3.inOut",v),p=r.start>.05?ot("power2.out",Y(l/.25)):1,m=this.texture(s.logo,n),h=this.node(r.id,()=>{const b=new j;b.glowS=new V,b.logo=new V,b.mask2=new V,b.band=new V(this.bandTex);for(const x of[b.glowS,b.logo,b.mask2])x.anchor.set(.5);return b.band.anchor.set(.5),b.band.blendMode="add",b.glowS.blendMode="add",b.glowBlur=new tt({strength:22,quality:4}),b.glowS.filters=[b.glowBlur],b.blur=new tt({strength:0,quality:4}),b.rgb=new ee,b.sweep=new j,b.sweep.addChild(b.band),b.sweep.mask=b.mask2,b.addChild(b.glowS,b.logo,b.mask2,b.sweep),b});if(m){for(const B of[h.glowS,h.logo,h.mask2])B.texture=m;const b=s.size/Math.max(1,m.width),x=Y((l-a)/Math.max(.01,f-a)),C=b*(1+.1*(1-d))*(1+s.drift*x)*(1+s.exitScale*g),M=Y(d*(1-g));h.position.set(s.x,s.y);for(const B of[h.glowS,h.logo,h.mask2])B.scale.set(C);h.logo.alpha=M,h.glowS.alpha=Y(M*s.glow*.55),h.mask2.alpha=1;const w=s.focus*(1-d)+s.exitBlur*g;h.blur.strength=Math.max(.01,w);const _=s.glitch*10*Math.exp(-l/.22)*(l<a*1.6?1:0),k=Gt(Math.floor(l*40))>.5?1:-.6;h.rgb.red={x:_*k,y:0},h.rgb.blue={x:-_*k,y:_*.2};const T=[];w>.05&&T.push(h.blur),_>.05&&T.push(h.rgb),h.logo.filters=T.length?T:null;const A=Y((l-s.sweepAt)/.8),I=m.width*C,W=m.height*C;h.sweep.visible=s.sweep&&A>0&&A<1&&M>.02,h.sweep.visible&&(h.band.width=I*.42,h.band.height=Math.hypot(I,W)*1.3,h.band.rotation=s.sweepAngle*Math.PI/180,h.band.x=X(-I*.8,I*.8,ot("power2.inOut",A)),h.band.alpha=.95*M),h.visible=M>.001,h.visible&&e.push(h)}const S=s.fadeIn>0?1-ot("power1.out",Y(c/s.fadeIn)):0;return{blur:s.blur*(1-y)*p,dim:Math.max(s.dim*(1-y)*p,S)}}destroy(){for(const t of this.pool.values())t.destroy({children:!0});for(const t of this.filters.values())t.destroy();for(const t of this.gen.values())t.destroy(!0);for(const t of this.textures.values())t!==this.scene.texture&&t.destroy(!1);this.bandTex.destroy(!0),this.softDot.destroy(!0)}}const st=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),pe=i=>{const t=Math.sin(i*127.13+43.2)*43758.5453;return t-Math.floor(t)},ge='Pretendard, "Yu Gothic UI", Meiryo, "Malgun Gothic", "Apple SD Gothic Neo", Arial, sans-serif',qi={light:"",panel:"#000000",panelAlpha:.42,strip:"",stripAlpha:.34,text:"#ffffff",textDim:"#ffffff",textStroke:"#000000",ridge:"#060606",shadow:"#000000",shadowAlpha:.35,border:"#000000",borderAlpha:0,shade:"#000000",shadeAlpha:.2,bgTint:"#ffffff",dust:"#ffffff",vignette:"#000000",vignetteAlpha:.42,sweep:""},Ki={kickShake:1,kickFlash:1,bgZoom:1.7,bgPunch:1,sway:1,combHeight:1,specks:1,titleShow:!0,artistShow:!0,lineSize:1,linePitch:1,scrollTime:.18};function Yi(i){const t={};t.layer=new j,i.fxBack.parent.addChildAt(t.layer,i.fxBack.parent.getChildIndex(i.fxBack)),t.specks=[];for(let e=0;e<90;e++){const n=new V(i.fx.softDot);n.anchor.set(.5),n.blendMode="add",t.layer.addChild(n),t.specks.push(n)}t.flash=new V(i.fx.softDot),t.flash.anchor.set(.5),t.flash.blendMode="screen",t.flash.tint=16777215,i.back.addChild(t.flash),t.motion=new bn({velocity:{x:0,y:0},kernelSize:15}),t.title=new Rt({text:"",style:{fontFamily:ge,fontSize:32,fontWeight:"700",fill:16777215,dropShadow:{color:16742973,alpha:.85,blur:9,distance:0}},resolution:2}),t.title.anchor.set(0,.5),i.panel.addChild(t.title),t.artist=new Rt({text:"",style:{fontFamily:ge,fontSize:30,fontWeight:"500",fill:16777215},resolution:2}),t.artist.anchor.set(.5),i.lines.addChild(t.artist),t.lines=[];for(let e=0;e<17;e++){const n=new Rt({text:"",style:{fontFamily:ge,fontSize:31,fontWeight:"500",fill:16777215,align:"center",lineHeight:55,dropShadow:{color:0,alpha:.55,blur:3,distance:1,angle:Math.PI/2}},resolution:2});n.anchor.set(.5,0),i.lines.addChild(n),t.lines.push(n)}return i.ikxe=t,t}function Xi(i,t){let e=0,n=i.length;for(;e<n;){const r=e+n>>1;i[r].t<=t?e=r+1:n=r}return e-1}const At=i=>i?String(i.text||" ").split(`
`).length:1;function ji(i,t,e,n,r,s,o){const c=t.hz||60,l=t.spectrum.length,a=st(Math.floor(e*c),0,l-1),u=Math.min(58,t.spectrum[0].length),f=p=>{let m=0;for(let h=0;h<=7&&a-h>=0;h++)m=Math.max(m,t.spectrum[a-h][p]*Math.exp(-h/(c*.1)));return m},d=150,g=750/d,v=2.1,y=s.combHeight;i.rect(-378,-378,756,756);for(let p=0;p<4;p++){const m=new Float32Array(d);for(let S=0;S<d;S++){const x=((S+.5)/d*.85+p*.29)%1,C=Math.floor(Math.pow(x,1.6)*(u-1));m[S]=f(C)}const h=new Float32Array(d);for(let S=0;S<d;S++){let b=0,x=0;for(let C=-7;C<=7;C++){const M=S+C;if(M<0||M>=d)continue;const w=Math.exp(-(C*C)/18);b+=m[M]*w,x+=w}h[S]=b/x}for(let S=0;S<d;S++){const b=(S+.5)/d,x=Math.pow(Math.sin(Math.PI*b),.35),C=.55+.45*Math.sin(b*Math.PI*2*(1+p*.5)+p*1.7+e*.4),M=n.bassSweep?.length?Ge(n.bassSweep,p===0||p===1?b:1-b)*80:0,w=(3+x*(Math.pow(h[S],1.35)*70*C+n.bass*14*C+r*42*C+M))*y,_=-375+S*g+(g-v)/2;p===0?i.rect(_,-378-w,v,w):p===1?i.rect(378,_,w,v):p===2?i.rect(-_-v,378,v,w):i.rect(-378-w,-_-v,w,v)}}i.fill({color:o})}function Qi(i,t,e,n,r,s,o,c){const l=i.ikxe??Yi(i),a={...Ki,...e.ikxe??{}},u=o.reduced?.15:1,f=s.kick??[],d=Xi(f,t-(o.syncOffset||0)/1e3),g=d>=0?f[d]:null,v=g?t-(o.syncOffset||0)/1e3-g.t:9,y=g?st((g.strength??.8)*1.15,.35,1):0,p=d%2?1:-1,m=st(v/.045),h=v<1.2?y*m*Math.exp(-v/.17):0,S=v<1?y*st(v/.025)*Math.exp(-v/.11)*Math.cos(2*Math.PI*6.5*v):0;i.world.position.set(730,535),i.world.rotation=0,i.world.scale.set(1);const b=2100*a.bgZoom*(1+.055*a.bgPunch*h*u);ae(i.background,b),i.background.x=960+Math.sin(t*.09)*30*u+p*22*a.bgPunch*h*u,i.background.y=560+Math.sin(t*.12)*20*u,i.background.rotation=0,i.background.tint=16777215,i.shade.alpha=i.shadeAlpha??.2;const x=st(h*a.kickFlash);i.baseAdjust={brightness:.78+1.15*x,saturation:1-.38*x,contrast:1+.1*x,gamma:1+.35*x},l.flash.position.set(960,540),l.flash.width=3400,l.flash.height=2400,l.flash.alpha=.55*x,i.light.alpha=0;const M=((1.3+1.6*Math.sin(t*.7)+.7*Math.sin(t*1.9+1))*a.sway+p*6*S*a.kickShake)*Math.PI/180*u;i.artGroup.rotation=M,i.artGroup.scale.set(1+.015*x*a.kickShake),i.artGroup.x=490+Math.sin(t*.53)*7*a.sway*u+p*16*S*a.kickShake*u,i.artGroup.y=540+Math.sin(t*.41+2)*7*a.sway*u-6*Math.abs(S)*a.kickShake*u;const w=p*6*a.kickShake*y*Math.exp(-v/.11)*(-2*Math.PI*6.5*Math.sin(2*Math.PI*6.5*v))*Math.PI/180,_=Math.abs(w)*.016*380*u;_>.6&&v<.5&&!o.reduced?(l.motion.velocity={x:_*Math.cos(M),y:_*Math.sin(M)*.4},i.coverBase=[l.motion]):i.coverBase=null,i.bloom.bloomScale=.06*o.glow,i.bloom.brightness=1,i.smear.enabled=!1,i.rgb.red={x:0,y:0},i.rgb.blue={x:0,y:0},i.bars.clear(),i.bars.visible=o.spectrum,o.spectrum&&ji(i.bars,n,t,r,h,a,parseInt(i.pal.ridge.slice(1),16));const k=o.particles===!1?0:a.specks;l.layer.visible=k>0,k>0&&l.specks.forEach((L,K)=>{const H=.25+pe(K+3)*.75;L.x=(pe(K+11)*2100+t*(6+H*16)*u)%2100-90,L.y=(pe(K+29)*1240+t*(10+H*22)*u)%1240-80;const et=(3+H*H*16)*(1+.35*x);L.width=L.height=et,L.alpha=st((.18+.5*H)*(.65+.35*Math.sin(t*1.7+K*2.1))*k),L.tint=parseInt(i.pal.dust.slice(1),16)}),i.dust.clear();const T=t-(e.lyricOffset||0)/1e3,A=e.lyrics;let I=-1;{let L=0,K=A.length-1;for(;L<=K;){const H=L+K>>1;A[H].t<=T?(I=H,L=H+1):K=H-1}}let W=Math.max(0,I);if(I>=0&&A[I+1]&&o.animateLyrics!==!1){const L=A[I+1],K=L.style,H=Math.min(K?.scroll??a.scrollTime,(L.t-A[I].t)*.7);W=I+ot(K?.ease??"power3.inOut",st((T-L.t+H)/Math.max(.001,H)))}else I<0&&(W=0);const B=55*a.linePitch,F=31*o.text*a.lineSize,G=Math.floor(W),z=W-G,E=L=>{let K=0;if(L>=G)for(let H=G;H<L;H++)K+=At(A[H]);else for(let H=L;H<G;H++)K-=At(A[H]);return K},R=A[G],U=At(R),$=z*U+(At(R)-1)/2*(1-z)+(At(A[G+1])-1)/2*z,q=Math.max(1,Math.round(U*(1-z)+At(A[G+1])*z));i.strip.clear().rect(1026,540-q*B/2-8,764,q*B+16).fill({color:i.stripColor,alpha:i.pal.stripAlpha+r.mids*.03});for(let L=0;L<l.lines.length;L++){const K=G+L-7,H=l.lines[L],et=A[K];if(H.visible=!!et,!et)continue;const Ot=E(K)-$,ce=540+(Ot-.5)*B,Yt=At(et),Ht=Ot+(Yt-1)/2;H.text!==full(et)&&(H.text=full(et));const wt=et.style,Nt=st(1-Math.abs(K-W));H.style.fontSize=Math.round(F*(wt?.size??1)),H.style.lineHeight=B,H.style.fontWeight=Nt>.5||wt?.bold?"700":"500",H.style.letterSpacing=wt?.spacing??0,H.position.set(1408,ce);const ue=Math.min(1,720/Math.max(1,H.width/H.scale.x));H.scale.set(ue);const Re=Math.abs(Ht);H.alpha=st(1.05-Math.max(0,Re-2.2)*.16)*st((7.3-Re)/1.2),H.tint=wt?.color?parseInt(wt.color.slice(1),16):Nt>.5?i.textTint:i.dimTint}const Q=e.metadata?.displayTitle??e.metadata?.title??"";l.title.visible=a.titleShow&&!!Q,l.title.text!==Q&&(l.title.text=Q),l.title.position.set(1031,128),l.title.style.dropShadow.color=i.coverAccent??16742973;const rt=e.metadata?.artist??"";if(l.artist.visible=a.artistShow&&!!rt&&!!A.length,l.artist.visible){l.artist.text!==rt&&(l.artist.text=rt);const L=E(0)-$-4;l.artist.position.set(1408,540+L*B),l.artist.alpha=st(.55*st((7-Math.abs(L))/1.2)),l.artist.style.fontSize=Math.round(F*.97)}return i.sweep.clear(),{active:I,position:W}}const Zi=new URL(""+new URL("r3dshift-logo-CM4wIaag.png",import.meta.url).href,import.meta.url).href;kr.parseEase("power3.inOut");const _s={bassDrive:1,look:"fidelity",autoSync:!0,syncOffset:0,sectionGain:1,worldGain:1,impactGain:1,optics:1,mass:1,flow:.55,grade:.8,geometry:"joined",animateLyrics:!0,cinema:1,bass:1,camera:.7,glow:.65,text:1,scroll:.48,spectrum:!0,particles:!0,lyrics:!0,reduced:!1,subShow:!0,subScale:.58,subOpacity:.85,subPlace:"below",subColor:""};function Pt(i,t){let e=0,n=i.length-1,r=-1;for(;e<=n;){let s=e+n>>1;i[s].t<=t?(r=s,e=s+1):n=s-1}return r}function Ji(i,t,e,n=!1){let r=Pt(i,t);if(r<0)return 0;const s=i[r+1];if(!s)return r;const o=s.style,c=Math.min(n?Math.min(.12,e):o?.scroll??e,(s.t-i[r].t)*.7);return r+ot(o?.ease??"power3.inOut",nt((t-s.t+c)/Math.max(.001,c)))}const Ie={light:"",panel:"#010612",panelAlpha:.62,strip:"#c5ddff",stripAlpha:.23,text:"#ffffff",textDim:"#c0cbd8",textStroke:"#071226",ridge:"#030407",shadow:"#010612",shadowAlpha:.65,border:"#d5edff",borderAlpha:0,shade:"#04132c",shadeAlpha:.35,bgTint:"#ffffff",dust:"#e5f5ff",vignette:"#000614",vignetteAlpha:.63,sweep:""},Pi={v3:new WeakMap,ikxe:new WeakMap},ts=i=>i?.template==="ikxe"?qi:Ie;function es(i){const t=i.colors,e=i.template==="ikxe"?"ikxe":"v3",n=Pi[e];if(t&&n.has(t))return n.get(t);const r=ts(i),s={...r};for(const[o,c]of Object.entries(r)){const l=t?.[o];typeof c=="number"?Number.isFinite(l)&&(s[o]=Math.max(0,Math.min(1,l))):/^#[0-9a-f]{6}$/i.test(l??"")&&(s[o]=l.toLowerCase())}return t&&n.set(t,s),s}const ns=(i,t,e)=>{if(!/^#[0-9a-f]{6}$/i.test(t))return i;if(!/^#[0-9a-f]{6}$/i.test(i))return e>.5?t:i;const n=parseInt(i.slice(1),16),r=parseInt(t.slice(1),16),s=o=>Math.round((n>>o&255)+((r>>o&255)-(n>>o&255))*e);return"#"+(s(16)<<16|s(8)<<8|s(0)).toString(16).padStart(6,"0")};function fn(i,t,e){if(e=Math.round(Math.max(0,Math.min(1,e))*60)/60,e<=0)return i;const n={...i};for(const r of Object.keys(Ie)){const s=t?.[r];s==null||s===""||(typeof Ie[r]=="number"?Number.isFinite(s)&&(n[r]=(i[r]??s)+(s-(i[r]??s))*e):n[r]=ns(i[r]||s,s,e))}return n}const dn={blue:7786495,violet:11969279,pink:16751307,green:9365447,red:16734810,gold:16762967},pn=(i,t)=>Math.round((i>>16&255)*t)<<16|Math.round((i>>8&255)*t)<<8|Math.round((i&255)*t),me=i=>{const t=Math.sin(i*127.13+43.2)*43758.5453;return t-Math.floor(t)};function rs(i,t,e){const n=i.fx?.autoSync!==!1;return{kick:i.kickEvents??(n?t.creatorScore?.kickEvents:t.kickEvents)??[],snare:i.snareEvents??t.creatorScore?.snareEvents??[],hat:i.hatEvents??t.creatorScore?.hatEvents??[],drop:i.drops??t.drops??[],bpm:i.bpm,beatOffset:i.beatOffset,bass:e?.bass??0}}let os;function is(){return os??=Promise.all([["Regular",400],["SemiBold",600],["Bold",700]].map(async([i,t])=>{try{const e=new FontFace("Pretendard",`url(./fonts/Pretendard-${i}.woff2)`,{weight:String(t)});document.fonts.add(await e.load())}catch{}}))}function ae(i,t){const e=i.texture,n=(e?.width||1)/(e?.height||1);i.width=t*Math.max(1,n),i.height=t*Math.max(1,1/n)}const gn=new WeakMap;function te(i){if(!i?.source)return i;const t=i.width,e=i.height;if(Math.abs(t-e)<2)return i;let n=gn.get(i);if(n)return n;const r=Math.min(t,e);return n=new lt({source:i.source,frame:new re(i.frame.x+(t-r)/2,i.frame.y+(e-r)/2,r,r)}),gn.set(i,n),n}async function ss(i){const t=new Image;return t.src=i,await t.decode(),t}class rr{async init(t,e,n=1920,r={}){this.baked=new Map,await Promise.all([is(),Ii("./"),dr().catch(()=>null)]),this.app=new Cr,await this.app.init({canvas:t,width:n,height:n*9/16,preference:"webgl",antialias:!0,autoStart:!1,background:"#03091a",preserveDrawingBuffer:!r.preview,powerPreference:"high-performance",resolution:1}),this.app.stop(),this.root=new j,this.app.stage.addChild(this.root),this.resize(n),this.content=new j,this.root.addChild(this.content),this.world=new j,this.world.pivot.set(730,535),this.content.addChild(this.world),this.backWrap=new j,this.world.addChild(this.backWrap),this.back=new j,this.backWrap.addChild(this.back),this.bgBlur=new tt({strength:5,quality:3}),this.bgAdjust=new Zt,this.bgAdjust.enabled=!1,this.background=new V,this.background.anchor.set(.5),this.background.position.set(960,540),this.bgBlur.enabled=!1,this.background.filters=[this.bgBlur],this.back.addChild(this.background),this.backgroundB=new V,this.backgroundB.anchor.set(.5),this.backgroundB.filters=[this.bgBlur],this.backgroundB.visible=!1,this.back.addChild(this.backgroundB),this.backFx=new V(lt.WHITE),this.backFx.visible=!1,this.back.addChild(this.backFx),this.shade=new N().rect(-180,-180,2280,1440).fill({color:267052,alpha:.35}),this.back.addChild(this.shade),this.bgFill=new V,this.bgFill.anchor.set(.5),this.bgFill.visible=!1,this.bgMain=new V,this.bgMain.anchor.set(.5),this.bgMain.visible=!1,this.backWrap.addChild(this.bgFill,this.bgMain);const s=document.createElement("canvas");s.width=s.height=512;const o=s.getContext("2d"),c=o.createRadialGradient(256,256,0,256,256,256);c.addColorStop(0,"#e0f7ff"),c.addColorStop(.12,"#75c9ffb0"),c.addColorStop(.5,"#3176d83a"),c.addColorStop(1,"#102cff00"),o.fillStyle=c,o.fillRect(0,0,512,512),this.light=new V(lt.from(s)),this.light.anchor.set(.5),this.light.position.set(920,620),this.light.width=1450,this.light.height=1200,this.light.blendMode="screen",this.world.addChild(this.light),this.atmosphere=new Ci(this.back),this.world.addChild(this.atmosphere.layer),this.dust=new N,this.world.addChild(this.dust),this.fxBack=new j,this.world.addChild(this.fxBack),this.artGroup=new j,this.artGroup.position.set(490,540),this.world.addChild(this.artGroup),this.shadow=new N().rect(-385,-385,770,770).fill({color:67090,alpha:.65}),this.shadow.filters=[new tt({strength:18,quality:3})],this.artGroup.addChild(this.shadow),this.shadow.cacheAsTexture?.(!0),this.bars=new N,this.artGroup.addChild(this.bars),this.coverHolder=new j,this.artGroup.addChild(this.coverHolder),this.cover=new V,this.cover.anchor.set(.5),this.coverHolder.addChild(this.cover),this.coverB=new V,this.coverB.anchor.set(.5),this.coverB.visible=!1,this.coverHolder.addChild(this.coverB),this.coverMask=new N().rect(-375,-375,750,750).fill(16777215),this.coverMask.visible=!1,this.artGroup.addChild(this.coverMask),this.bloom=new le({threshold:.78,bloomScale:.15,brightness:1,blur:4,quality:3}),this.rgb=new ee({red:{x:0,y:0},green:{x:0,y:0},blue:{x:0,y:0}}),this.smear=new tt({strength:1,quality:1}),this.smear.enabled=!1,this.coverHolder.filters=[this.bloom,this.smear,this.rgb],this.border=new N().rect(-375,-375,750,750).stroke({width:1,color:14020095,alpha:.28}),this.artGroup.addChild(this.border),this.panel=new j,this.content.addChild(this.panel),this.panelBg=new N().rect(1026,151,764,770).fill({color:67090,alpha:.62}),this.panel.addChild(this.panelBg),this.strip=new N,this.panel.addChild(this.strip),this.lines=new j,this.panel.addChild(this.lines),this.mask=new N().rect(1026,151,764,770).fill(16777215),this.panel.addChild(this.mask),this.lines.mask=this.mask,this.texts=[];for(let l=0;l<13;l++){const a=new Rt({text:"",style:{fontFamily:"Arial, sans-serif",fontSize:43,fontWeight:"600",fill:16777215,align:"center",stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.9,blur:3,distance:2,angle:Math.PI/2}},resolution:2});a.anchor.set(.5),this.lines.addChild(a),this.texts.push(a)}this.subs=[];for(let l=0;l<13;l++){const a=new Rt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:25,fontWeight:"600",fill:16777215,align:"center",lineHeight:30,stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.85,blur:3,distance:2,angle:Math.PI/2}},resolution:2});a.anchor.set(.5,0),this.lines.addChild(a),this.subs.push(a)}return this.sweep=new N,this.panel.addChild(this.sweep),this.vignette=new V(this.vignetteTexture("#000614",.63)),this.vignette.width=1920,this.vignette.height=1080,this.content.addChild(this.vignette),this.fx=new $i(this),this.content.addChild(this.fx.mid),this.root.addChild(this.fx.top),this.logoImage=await ss(Zi).catch(()=>null),await this.setCover(e),this}async setCover(t){const e=new Image;e.src=t,await e.decode(),this.coverColors(e);const n=this.texture;this.texture=lt.from(e),this.cover.texture=te(this.texture),this.cover.width=this.cover.height=750,this.background.texture=this.bake(this.texture),n&&(this.baked.get(n)?.destroy(!0),this.baked.delete(n),n.destroy(!0))}coverColors(t){try{const e=document.createElement("canvas");e.width=e.height=40;const n=e.getContext("2d",{willReadFrequently:!0});n.drawImage(t,0,0,40,40);const r=n.getImageData(0,0,40,40).data;let s=0,o=0,c=0,l=0;for(let y=0;y<r.length;y+=4){const p=r[y],m=r[y+1],h=r[y+2],S=Math.max(p,m,h),b=Math.min(p,m,h),x=S?(S-b)/S:0,C=x*x*(S/255);s+=p*C,o+=m*C,c+=h*C,l+=C}l<1&&(s=o=c=180,l=1),s/=l,o/=l,c/=l;const a=Math.max(s,o,c,1),u=235/a,f=s*u,d=o*u,g=c*u,v=(y,p,m)=>Math.round(y+(p-y)*m);this.coverAccent=Math.round(f)<<16|Math.round(d)<<8|Math.round(g),this.coverStrip=v(f,200,.35)<<16|v(d,170,.35)<<8|v(g,160,.35)}catch{this.coverAccent=16742973,this.coverStrip=11568499}}bake(t){if(!t)return t;let e=this.baked.get(t);if(e)return e;const n=new V(t);return n.filters=[new tt({strength:Math.max(.5,5*t.width/2100),quality:3})],e=Lr.create({width:t.width,height:t.height}),this.app.renderer.render({container:n,target:e,clear:!0}),n.destroy({texture:!1}),this.baked.set(t,e),e}resize(t){this.app.renderer.resize(t,t*9/16),this.root?.scale.set(t/1920)}vignetteTexture(t,e){const n=document.createElement("canvas");n.width=960,n.height=540;const r=n.getContext("2d"),s=r.createRadialGradient(480,260,190,480,270,580),o=Math.round(Math.max(0,Math.min(1,e))*255).toString(16).padStart(2,"0");return s.addColorStop(0,t+"00"),s.addColorStop(1,t+o),r.fillStyle=s,r.fillRect(0,0,960,540),lt.from(n)}applyPalette(t,e=!1){const n=JSON.stringify(t);if(n===this._paletteKey)return;this._paletteKey=n;const r=s=>parseInt(s.slice(1),16);if(this._palInit||(this._palInit=!0,this.shade.clear().rect(-180,-180,2280,1440).fill({color:16777215}),this.shadow.cacheAsTexture?.(!1),this.shadow.clear().rect(-385,-385,770,770).fill({color:16777215}),this.shadow.cacheAsTexture?.(!0),this.border.clear().rect(-374,-374,748,748).stroke({width:2,color:16777215}),this.panelBg.clear().rect(1026,151,764,770).fill({color:16777215}),this._vigWhite=this.vignetteTexture("#ffffff",1),this.vignette.texture?.destroy(!0),this.vignette.texture=this._vigWhite,this.vignette.width=1920,this.vignette.height=1080),this.shade.tint=r(t.shade),this.shadeAlpha=t.shadeAlpha,this.shadow.tint=r(t.shadow),this.shadow.alpha=t.shadowAlpha,this.border.tint=r(t.border),this.border.alpha=t.borderAlpha,this.panelBg.tint=r(t.panel),this.panelBg.alpha=t.panelAlpha,this.vignette.tint=r(t.vignette),this.vignette.alpha=t.vignetteAlpha,!e&&this._strokeKey!==t.textStroke){this._strokeKey=t.textStroke;for(const s of this.texts)s.style.fill=16777215,s.style.stroke={color:r(t.textStroke),width:2}}this.textTint=r(t.text),this.dimTint=r(t.textDim)}paletteAt(t,e,n,r){this._blending=!1;let s={...es(t)};const o=this.fx.swapState(t,r,{muted:new Set(t.trackState?.filter(c=>c?.muted).map(c=>c.index)??[])});if(o&&o.clip.params.autoColors!==!1){const c=n.assetImages?.[o.clip.params.image];if(c){const l=He(c).colors,a=o.prev?.params.autoColors!==!1?n.assetImages?.[o.prev?.params.image]:null,u=a?{...s,...He(a).colors}:s;s=fn(u,l,o.p),o.p>0&&o.p<1&&(this._blending=!0)}}for(const c of e)c.def.kind==="globals"&&(s=fn(s,c.params,c.mix),c.mix>0&&c.mix<1&&(this._blending=!0));return s}ridgeFor(t){return this._ridgeSrc!==t.ridge&&(this._ridgeSrc=t.ridge,this._ridge=Pn(t.ridge)),this._ridge}applyAccent(t){this.light.tint=t,this.accent=t}renderAt(t,e,n){const r=hi(n,t),s=rs(e,n,r),o=new Set(e.trackState?.filter(F=>F?.muted).map(F=>F.index)??[]),c=pr(e,t,s),l=this.fx.lookFx(e.fx,c),a=this.paletteAt(e,c,n,t);this.themeColor=a.light?parseInt(a.light.slice(1),16):dn[e.theme]??(/^#[0-9a-f]{6}$/i.test(e.theme)?parseInt(e.theme.slice(1),16):dn.blue);let u=this.themeColor;const f=this.fx.swapState(e,t,{muted:o});if(f){const F=z=>parseInt(z.slice(1),16),G=f.prev?.params.applyColor?F(f.prev.params.accent):this.themeColor;if(f.clip.params.applyColor){const z=F(f.clip.params.accent),E=f.p,R=(U,$,q)=>Math.round((U>>q&255)+(($>>q&255)-(U>>q&255))*E)<<q;u=R(G,z,16)|R(G,z,8)|R(G,z,0)}else u=G}this.accent=u,r.bass=nt(r.bass*(l.bassDrive??1),0,3);{const F=xi(c);r.bassSweep=F.list,r.bass=nt(r.bass+F.push,0,3),r.kick=r.kick??0}const d=l.autoSync,g=s.kick;if(d){r.hatEvents=s.hat;const F=Jn(g,t-l.syncOffset/1e3,!0);r.kick=F.motion,r.onset=F.light,r.perimeterAccent=Ti(t,[],s.snare,r.hatEvents).accent,r.drop*=l.sectionGain,r.prepare*=l.sectionGain}if(e.template==="ikxe")return this.renderTemplate(t,e,n,r,s,l,c);if(this.baseAdjust=null,this.coverBase=null,this.ikxe){const F=this.ikxe;F.layer.visible=!1,F.flash.alpha=0,F.title.visible=!1,F.artist.visible=!1,F.lines.forEach(G=>{G.visible=!1})}const v=l.reduced?.12:1,y=r.kick*l.bass*v,p=r.drop*v,m=(t-e.beatOffset)*e.bpm/60%1,h=!d&&t>=e.beatOffset?Math.exp(-Math.max(0,m)*9)*r.bass*.18:0,S=(y+h)*.012+p*.025-r.prepare*.007*v;this.bgBlur.strength=0,this.bgBlur.enabled=!1,ae(this.background,2100*(1+S*.55)),this.background.x=960+Math.sin(t*.13)*24*v+p*9,this.background.y=605+Math.sin(t*.17)*15*v,this.background.rotation=Math.sin(t*.09)*.008*v;const b=a;this.applyPalette(b,this._blending),this.pal=b,this.light.tint=u,this.light.alpha=(.19+r.mids*.16+p*.28)*l.glow,this.light.x=920+Math.sin(t*.12)*100*v,this.light.y=560+Math.cos(t*.18)*80*v,this.artGroup.scale.set(1+S),this.artGroup.rotation=Math.sin(t*.27)*.004*l.camera*v+Math.sin(t*37)*r.onset*.0014*l.camera*v,this.artGroup.x=490+Math.sin(t*.2)*4*v,this.artGroup.y=540+Math.sin(t*.31)*4*v,Object.hasOwn(Ee,l.look);const x=c.findLast?.(F=>F.clip.type==="bgClassic"),C=x?{...l,look:x.params.style,cinema:x.params.strength*x.mix,glow:l.glow*x.params.glow,particles:x.params.motes}:{...l,look:"original",cinema:0},M=this.atmosphere.update(t,C,n,r,x?{colorize:x.params.colorize,dark:x.params.dark,mid:x.params.mid,tint:x.params.tint}:null);this.artGroup.scale.x+=M.push,this.artGroup.scale.y+=M.push,this.artGroup.rotation+=M.tilt,this.artGroup.x+=M.x,this.artGroup.y+=M.y,this.bloom.bloomScale=(.08+y*.16+p*.24)*l.glow;const w=(r.onset*.55+p*1.7)*l.camera*v;this.rgb.red={x:w,y:0},this.rgb.blue={x:-w,y:0};let _;if(this.shade.alpha=this.shadeAlpha??.35,_=wi(this,t,l,n,r,g),this.bars.clear(),this.bars.visible=l.spectrum,l.spectrum&&yi(this.bars,n,t,r,l,_,this.ridgeFor(e),parseInt(this.pal.ridge.slice(1),16)),this.dust.clear(),l.particles)for(let F=0;F<80;F++){const G=.2+me(F+80)*.8,z=(me(F+10)*2050+t*(2+G*5)*v)%2050-65,E=(me(F+100)*1180-t*(1+G*3)*v+11800)%1180-50,R=(.06+r.highs*.15)*G*(.7+.3*Math.sin(t*2+F));this.dust.circle(z,E,.5+G*1.7).fill({color:parseInt(this.pal.dust.slice(1),16),alpha:R})}let k=0;if(l.subShow!==!1){const F=Math.max(0,Math.floor(Pt(e.lyrics,t-(e.lyricOffset||0)/1e3)));for(let G=F-7;G<=F+7;G++){const z=e.lyrics[G];z?.sub&&(k=Math.max(k,z.sub.split(`
`).length))}}const T=108*(1+(k?.12+.14*k:0));this.rowH=T,this.strip.clear().rect(1026,540-T/2,764,T).fill({color:parseInt(this.pal.strip.slice(1),16),alpha:this.pal.stripAlpha+r.mids*.035});const A=t-(e.lyricOffset||0)/1e3,I=l.animateLyrics===!1?Math.max(0,Pt(e.lyrics,A)):Ji(e.lyrics,A,l.reduced?.12:l.scroll,l.reduced),W=Math.floor(I);for(let F=0;F<this.texts.length;F++){const G=W+F-6,z=this.texts[F],E=e.lyrics[G];if(z.visible=!!E,!E){this.subs[F].visible=!1;continue}const R=G-I,U=Math.abs(R),$=Math.pow(nt(1-U),2),q=E.text||" ";z.text!==q&&(z.text=q);const Q=E.style;z.style.fontSize=Math.round(43*l.text*(Q?.size??1)),z.style.fontWeight=Q?.bold?$>.5?"900":"700":$>.5?"700":"500",z.style.letterSpacing=Q?.spacing??0;const rt=540+R*T,L=this.subs[F],K=l.subShow!==!1&&E.sub?E.sub:"";if(L.visible=!!K,K){const et=43*l.text*(Q?.size??1),Ot=Math.round(et*(l.subScale??.58)),ce=K.split(`
`).length,Yt=Ot*1.18,Ht=et*1.02+6+ce*Yt,wt=l.subPlace==="above";L.text!==K&&(L.text=K),L.style.fontSize!==Ot&&(L.style.fontSize=Ot,L.style.lineHeight=Yt);const Nt=wt?rt+Ht/2-et*.51:rt-Ht/2+et*.51;z.position.set(1408,Nt),L.position.set(1408,wt?rt-Ht/2:Nt+et*.51+6);const ue=Math.min(1,704/Math.max(1,L.width/L.scale.x));L.scale.set(ue)}else z.position.set(1408,rt);const H=Math.min(1,704/Math.max(1,z.width/z.scale.x));if(z.scale.set(H*(.97+$*.03)),z.alpha=nt(.94-U*.17,.08,1)*nt((3.55-U)/.8),z.tint=Q?.color?pn(parseInt(Q.color.slice(1),16),$>.4?1:.72):$>.4?this.textTint:this.dimTint,K){const et=/^#[0-9a-f]{6}$/i.test(l.subColor||"")?parseInt(l.subColor.slice(1),16):this.dimTint;this.subs[F].tint=$>.4?et:pn(et,.8),this.subs[F].alpha=z.alpha*(l.subOpacity??.85)}}if(b.bgTint!=="#ffffff"){const F=parseInt(b.bgTint.slice(1),16),G=this.background.tint;this.background.tint=Math.round((G>>16&255)*(F>>16&255)/255)<<16|Math.round((G>>8&255)*(F>>8&255)/255)<<8|Math.round((G&255)*(F&255)/255)}this.sweep.clear();const B=t*.16%1*950-100;return l.reduced||this.sweep.rect(1026+nt(B,0,760),540-(this.rowH??108)/2,Math.min(80,764-nt(B,0,760)),1).fill({color:b.sweep?parseInt(b.sweep.slice(1),16):u,alpha:r.onset*.25*l.glow}),this.fx.ctx=s,this.fx.apply(t,e,n,c,r),this.app.renderer.render(this.app.stage),{active:Pt(e.lyrics,A),position:I,clips:c,...r}}renderTemplate(t,e,n,r,s,o,c){const l=this.paletteAt(e,c,n,t);this.applyPalette(l,this._blending),this.pal=l,this.stripColor=l.strip?parseInt(l.strip.slice(1),16):this.coverStrip??11568499;for(const g of[...this.texts,...this.subs])g.visible=!1;this.bgBlur.strength=0,this.bgBlur.enabled=!1;const a=Qi(this,t,e,n,r,s,o),u=c.findLast?.(g=>g.clip.type==="bgClassic"),f=u?{...o,look:u.params.style,cinema:u.params.strength*u.mix,glow:o.glow*u.params.glow,particles:u.params.motes}:{...o,look:"original",cinema:0},d=this.atmosphere.update(t,f,n,r,u?{colorize:u.params.colorize,dark:u.params.dark,mid:u.params.mid,tint:u.params.tint}:null);return this.artGroup.scale.x+=d.push,this.artGroup.scale.y+=d.push,this.artGroup.rotation+=d.tilt,this.artGroup.x+=d.x,this.artGroup.y+=d.y,l.bgTint!=="#ffffff"&&(this.background.tint=parseInt(l.bgTint.slice(1),16)),this.fx.ctx=s,this.fx.apply(t,e,n,c,r),this.app.renderer.render(this.app.stage),{active:a.active,position:a.position,clips:c,...r}}destroy(){for(const t of this.baked.values())t.destroy(!0);this.fx.destroy(),this.back.filters=null,this.atmosphere.destroy(),this.app.destroy(!1,{children:!0,texture:!1})}}const or={mp4:{label:"MP4 · H.264 + AAC (가장 호환)",container:"mp4",video:"avc",audio:"aac",ext:"mp4",mime:"video/mp4"},"mp4-hevc":{label:"MP4 · H.265/HEVC + AAC (같은 용량에 더 선명)",container:"mp4",video:"hevc",audio:"aac",ext:"mp4",mime:"video/mp4"},"mp4-av1":{label:"MP4 · AV1 + AAC (가장 효율, 느림)",container:"mp4",video:"av1",audio:"aac",ext:"mp4",mime:"video/mp4"},webm:{label:"WebM · VP9 + Opus",container:"webm",video:"vp9",audio:"opus",ext:"webm",mime:"video/webm"}},Lt={standard:{label:"표준 (작은 용량)",q:26,bpp:.12,audio:192e3},high:{label:"높음 (권장)",q:20,bpp:.3,audio:256e3},veryhigh:{label:"매우 높음",q:16,bpp:.55,audio:32e4},max:{label:"최고 (용량 매우 큼)",q:12,bpp:.95,audio:32e4}},as={avc:51,hevc:51,vp9:63,av1:63,vp8:63};function ir(i,t,e,n,r=!0){const s=Lt[t]??Lt.high,o=Math.round(e*9/16),c=Math.round(Math.min(3e8,Math.max(4e6,s.bpp*e*o*n))),l=Math.round(s.q*as[i]/51);return r?new ne({quantizer:l,bitrate:c}):new ne({bitrate:c,bitrateMode:"variable"})}function ks(i,t,e){const n=Lt[i]??Lt.high;return Math.round(Math.min(3e8,Math.max(4e6,n.bpp*t*Math.round(t*9/16)*e)))}async function ls(i=1920,t=60,e=2,n=44100,r="high"){const s=Math.round(i*9/16),o={},c=(Lt[r]??Lt.high).audio,l=async(u,f)=>{for(const d of f)if(await mr(u,{numberOfChannels:e,sampleRate:n,quality:new ne({bitrate:d})}).catch(()=>!1))return d;return 0},a={aac:await l("aac",[...new Set([c,192e3,16e4,128e3])]),opus:await l("opus",[32e4,256e3,192e3,128e3])};o.audioBitrate=a;for(const[u,f]of Object.entries(or)){const d=await gr(f.video,{width:i,height:s,frameRate:t,quality:ir(f.video,r,i,t,!1)}).catch(()=>!1);o[u]=!!(d&&a[f.audio])}return o.mp4||=!1,o.webm||=!1,o}function cs(i,t){return t[i]?i:["mp4","webm","mp4-hevc","mp4-av1"].find(e=>t[e])??null}async function Cs({project:i,analysis:t,audioBuffer:e,coverURL:n,start:r,end:s,width:o,fps:c,format:l,quality:a="high",audioCodec:u="aac",dither:f=!0,signal:d,onProgress:g=()=>{},fileHandle:v}){const y=await ls(o,c,e.numberOfChannels,e.sampleRate,a);if(l=cs(l,y),!l)throw new Error("현재 브라우저에 이 해상도로 사용할 수 있는 WebCodecs 인코더가 없습니다. 해상도를 낮춰보세요.");let m={...or[l]};u==="pcm"?m={...m,container:"mov",audio:"pcm-s24",ext:"mov",mime:"video/quicktime"}:(u==="opus"||m.container==="webm")&&(m={...m,audio:"opus"});let h,S,b;try{const x=document.createElement("canvas");h=await new rr().init(x,n,o);let C=null;f&&(C=new Vr({noise:.012,seed:.5}),h.root.filters=[C]),v&&(b=await v.createWritable());const M=b?new xr(b,{chunked:!0}):new vr;S=new br({format:m.container==="mp4"?new yr({fastStart:b?!1:"in-memory"}):m.container==="mov"?new wr({fastStart:b?!1:"in-memory"}):new Sr,target:M});const w=B=>new Mr(x,{codec:m.video,quality:ir(m.video,a,o,c,B),keyFrameInterval:2});let _;try{_=w(!0),S.addVideoTrack(_,{frameRate:c})}catch{_=w(!1),S.addVideoTrack(_,{frameRate:c})}const k=new _r({codec:m.audio,quality:new ne({bitrate:y.audioBitrate[m.audio]||192e3})});S.addAudioTrack(k),await S.start();const T=s-r,A=Math.ceil(T*c),I=e.sampleRate;let W=0;for(let B=0;B<A;B++){if(d.aborted)throw new DOMException("취소됨","AbortError");const F=B/c;if(F>=W-1e-6){const G=Math.round((r+W)*I),z=Math.min(e.length,Math.round((r+Math.min(T,W+1))*I));if(z>G){const E=new AudioBuffer({numberOfChannels:e.numberOfChannels,length:z-G,sampleRate:I});for(let R=0;R<E.numberOfChannels;R++)E.copyToChannel(e.getChannelData(R).subarray(G,z),R);await k.add(E)}W=Math.min(T,W+1)}C&&(C.seed=B*.6180339887%1*.98+.01),h.renderAt(r+F,i,t),await _.add(F,1/c),B%12===0&&(g(B/A,m.ext),await new Promise(G=>setTimeout(G,0)))}return _.close(),k.close(),await S.finalize(),g(1,m.ext),{blob:b?null:new Blob([M.buffer],{type:m.mime}),format:m.ext,formatKey:l,width:o,height:Math.round(o*9/16),fps:c,duration:T,frames:A}}catch(x){try{await S?.cancel()}catch{}try{b&&!b.locked&&await b.abort()}catch{}throw x}finally{h?.destroy()}}async function Ts({project:i,analysis:t,audioBuffer:e,coverURL:n,start:r,end:s,width:o,fps:c,signal:l,onProgress:a}){const u=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(x=>globalThis.MediaRecorder?.isTypeSupported(x));if(!u)throw Error("이 브라우저는 WebM 녹화도 지원하지 않습니다. Chrome 또는 Edge에서 실행하세요.");const f=document.createElement("canvas"),d=await new rr().init(f,n,o),g=new AudioContext,v=g.createMediaStreamDestination(),y=g.createBufferSource();y.buffer=e,y.connect(v);const p=f.captureStream(c);p.addTrack(v.stream.getAudioTracks()[0]);const m=new MediaRecorder(p,{mimeType:u,videoBitsPerSecond:16e6,audioBitsPerSecond:256e3}),h=[];let S,b=!1;try{await g.resume(),d.renderAt(r,i,t);const x=new Promise((w,_)=>{m.ondataavailable=k=>{k.data.size&&h.push(k.data)},m.onstop=w,m.onerror=k=>_(k.error||Error("녹화 실패"))});m.start(500);const C=g.currentTime;y.start(0,r,s-r);const M=()=>{const w=g.currentTime-C;d.renderAt(r+Math.min(w,s-r),i,t),a(Math.min(1,w/(s-r)),"webm · 실시간"),l.aborted||w>=s-r?(b=l.aborted,y.stop(),m.stop()):S=requestAnimationFrame(M)};if(M(),await x,b)throw new DOMException("취소됨","AbortError");return{blob:new Blob(h,{type:u}),format:"webm",width:o,height:o*9/16,fps:c,duration:s-r,realtime:!0}}finally{cancelAnimationFrame(S),p.getTracks().forEach(x=>x.stop()),await g.close(),d.destroy()}}export{_s as D,or as F,Ki as I,Ms as L,Vr as N,Ie as P,Lt as Q,vi as R,rr as S,dn as T,en as a,ls as b,nt as c,cs as d,Cs as e,Ts as f,gi as g,Ss as m,es as p,Pn as r,ks as v};
