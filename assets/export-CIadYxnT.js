import{h as Ht,u as Fe,d as Lt,c as lr,a3 as us,p as hs,a as fs,b as ds,v as ps,a2 as gs,Q as ms,U as xs,a4 as bs,a5 as ys,F as Mn}from"./tempo-BfzfEanW.js";import{J as kn,X as vs,H as cr,d as Qe,G as ur,R as ze,Z as hr,e as _n,u as we,Y as ws,_ as Ss,b as Rt,P as Ms,O as ks,c as _s,D as Cs,M as fr,m as Gt,l as Ts,$ as As,g as Fs,h as zs,Q as Ie,S as Is,j as Os,i as Ws,k as Bs,p as Es,W as Ds,n as Rs,o as Gs}from"./transitions-KfDM80e_.js";import{w as Ot,c as Wt,e as ut,B as it,A as Ue,a as ke,v as Us,g as Ns,b as Ls}from"./AdvancedBloomFilter-tIDNQBJc.js";import{I as wt,L as _t,N as Ct,K as $s,a5 as Hs,aa as Vs,d as $t,h as Je,D as _e,n as Cn,R as Oe,b as mt,C as kt,M as qs,w as fn,e as Ks,u as Ys,ab as Ze,ac as js,E as re,T as Pe,q as dn,a as Xs,r as Q,s as K}from"./Geometry-DyReUrkQ.js";import{a as pn,F as We,c as Zt,t as Tn,d as An,G as V}from"./Graphics-Cwhtv7di.js";import{C as Fn}from"./CanvasPool-iVr5FBCX.js";import{c as Qs}from"./canvasUtils-DXBAx7P0.js";import{G as Js}from"./colorToUniform-Z7ZaVqXX.js";import{B as Zs,V as Ps}from"./ViewSystem-B8Q6uTcP.js";import{g as ti}from"./getPo2TextureFromSource-CmdIEBE7.js";import{R as ei}from"./RenderTexture-D76e5f2U.js";import{v as ni}from"./defaultFilter.vert-Dw338EcB.js";var ri=`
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
`,zn=`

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
}`;const dr=class pr extends wt{constructor(t={}){t={...pr.defaultOptions,...t};const e=_t.from({vertex:{source:zn,entryPoint:"mainVertex"},fragment:{source:zn,entryPoint:"mainFragment"}}),n=Ct.from({vertex:ni,fragment:ri,name:"noise-filter"}),{noise:s,seed:o,...i}=t;super({...i,gpuProgram:e,glProgram:n,resources:{noiseUniforms:new $s({uNoise:{value:1,type:"f32"},uSeed:{value:1,type:"f32"}})}}),this.noise=s,this.seed=o??Math.random()}get noise(){return this.resources.noiseUniforms.uniforms.uNoise}set noise(t){this.resources.noiseUniforms.uniforms.uNoise=t}get seed(){return this.resources.noiseUniforms.uniforms.uSeed}set seed(t){this.resources.noiseUniforms.uniforms.uSeed=t}};dr.defaultOptions={noise:.5};let si=dr;class ii extends Hs{constructor(t,e){const{text:n,resolution:s,style:o,anchor:i,width:c,height:a,roundPixels:l,...u}=t;super({...u}),this.batched=!0,this._resolution=null,this._autoResolution=!0,this._didTextUpdate=!0,this._styleClass=e,this.text=n??"",this.style=o,this.resolution=s??null,this.allowChildren=!1,this._anchor=new Vs({_onUpdate:()=>{this.onViewUpdate()}}),i&&(this.anchor=i),this.roundPixels=l??!1,c!==void 0&&(this.width=c),a!==void 0&&(this.height=a)}get anchor(){return this._anchor}set anchor(t){typeof t=="number"?this._anchor.set(t):this._anchor.copyFrom(t)}set text(t){t=t.toString(),this._text!==t&&(this._text=t,this.onViewUpdate())}get text(){return this._text}set resolution(t){this._autoResolution=t===null,this._resolution=t,this.onViewUpdate()}get resolution(){return this._resolution}get style(){return this._style}set style(t){t||(t={}),this._style?.off("update",this.onViewUpdate,this),t instanceof this._styleClass?this._style=t:this._style=new this._styleClass(t),this._style.on("update",this.onViewUpdate,this),this.onViewUpdate()}get width(){return Math.abs(this.scale.x)*this.bounds.width}set width(t){this._setWidth(t,this.bounds.width)}get height(){return Math.abs(this.scale.y)*this.bounds.height}set height(t){this._setHeight(t,this.bounds.height)}getSize(t){return t||(t={}),t.width=Math.abs(this.scale.x)*this.bounds.width,t.height=Math.abs(this.scale.y)*this.bounds.height,t}setSize(t,e){typeof t=="object"?(e=t.height??t.width,t=t.width):e??(e=t),t!==void 0&&this._setWidth(t,this.bounds.width),e!==void 0&&this._setHeight(e,this.bounds.height)}containsPoint(t){const e=this.bounds.width,n=this.bounds.height,s=-e*this.anchor.x;let o=0;return t.x>=s&&t.x<=s+e&&(o=-n*this.anchor.y,t.y>=o&&t.y<=o+n)}onViewUpdate(){this.didViewUpdate||(this._didTextUpdate=!0),super.onViewUpdate()}destroy(t=!1){this._style?.off("update",this.onViewUpdate,this),super.destroy(t),this.owner=null,this._bounds=null,this._anchor=null,(typeof t=="boolean"?t:t?.style)&&this._style.destroy(t),this._style=null,this._text=null}get styleKey(){return`${this._text}:${this._style.styleKey}:${this._resolution}`}}function oi(r,t){let e=r[0]??{};return(typeof e=="string"||r[1])&&($t(Je,`use new ${t}({ text: "hi!", style }) instead`),e={text:e,style:r[1]}),e}let qt=null,zt=null;function ai(r,t){qt||(qt=_e.get().createCanvas(256,128),zt=qt.getContext("2d",{willReadFrequently:!0}),zt.globalCompositeOperation="copy",zt.globalAlpha=1),(qt.width<r||qt.height<t)&&(qt.width=Cn(r),qt.height=Cn(t))}function In(r,t,e){for(let n=0,s=4*e*t;n<t;++n,s+=4)if(r[s+3]!==0)return!1;return!0}function On(r,t,e,n,s){const o=4*t;for(let i=n,c=n*o+4*e;i<=s;++i,c+=o)if(r[c+3]!==0)return!1;return!0}function li(...r){let t=r[0];t.canvas||(t={canvas:r[0],resolution:r[1]});const{canvas:e}=t,n=Math.min(t.resolution??1,1),s=t.width??e.width,o=t.height??e.height;let i=t.output;if(ai(s,o),!zt)throw new TypeError("Failed to get canvas 2D context");zt.drawImage(e,0,0,s,o,0,0,s*n,o*n);const a=zt.getImageData(0,0,s,o).data;let l=0,u=0,d=s-1,h=o-1;for(;u<o&&In(a,s,u);)++u;if(u===o)return Oe.EMPTY;for(;In(a,s,h);)--h;for(;On(a,s,l,u,h);)++l;for(;On(a,s,d,u,h);)--d;return++d,++h,zt.globalCompositeOperation="source-over",zt.strokeRect(l,u,d-l,h-u),zt.globalCompositeOperation="copy",i??(i=new Oe),i.set(l/n,u/n,(d-l)/n,(h-u)/n),i}class ci{constructor(t=0,e=0,n=!1){this.first=null,this.items=Object.create(null),this.last=null,this.max=t,this.resetTtl=n,this.size=0,this.ttl=e}clear(){return this.first=null,this.items=Object.create(null),this.last=null,this.size=0,this}delete(t){if(this.has(t)){const e=this.items[t];delete this.items[t],this.size--,e.prev!==null&&(e.prev.next=e.next),e.next!==null&&(e.next.prev=e.prev),this.first===e&&(this.first=e.next),this.last===e&&(this.last=e.prev)}return this}entries(t=this.keys()){const e=new Array(t.length);for(let n=0;n<t.length;n++){const s=t[n];e[n]=[s,this.get(s)]}return e}evict(t=!1){if(t||this.size>0){const e=this.first;delete this.items[e.key],--this.size===0?(this.first=null,this.last=null):(this.first=e.next,this.first.prev=null)}return this}expiresAt(t){let e;return this.has(t)&&(e=this.items[t].expiry),e}get(t){const e=this.items[t];if(e!==void 0){if(this.ttl>0&&e.expiry<=Date.now()){this.delete(t);return}return this.moveToEnd(e),e.value}}has(t){return t in this.items}moveToEnd(t){this.last!==t&&(t.prev!==null&&(t.prev.next=t.next),t.next!==null&&(t.next.prev=t.prev),this.first===t&&(this.first=t.next),t.prev=this.last,t.next=null,this.last!==null&&(this.last.next=t),this.last=t,this.first===null&&(this.first=t))}keys(){const t=new Array(this.size);let e=this.first,n=0;for(;e!==null;)t[n++]=e.key,e=e.next;return t}setWithEvicted(t,e,n=this.resetTtl){let s=null;if(this.has(t))this.set(t,e,!0,n);else{this.max>0&&this.size===this.max&&(s={...this.first},this.evict(!0));let o=this.items[t]={expiry:this.ttl>0?Date.now()+this.ttl:this.ttl,key:t,prev:this.last,next:null,value:e};++this.size===1?this.first=o:this.last.next=o,this.last=o}return s}set(t,e,n=!1,s=this.resetTtl){let o=this.items[t];return n||o!==void 0?(o.value=e,n===!1&&s&&(o.expiry=this.ttl>0?Date.now()+this.ttl:this.ttl),this.moveToEnd(o)):(this.max>0&&this.size===this.max&&this.evict(!0),o=this.items[t]={expiry:this.ttl>0?Date.now()+this.ttl:this.ttl,key:t,prev:this.last,next:null,value:e},++this.size===1?this.first=o:this.last.next=o,this.last=o),this}values(t=this.keys()){const e=new Array(t.length);for(let n=0;n<t.length;n++)e[n]=this.get(t[n]);return e}}function ui(r=1e3,t=0,e=!1){if(isNaN(r)||r<0)throw new TypeError("Invalid max value");if(isNaN(t)||t<0)throw new TypeError("Invalid ttl value");if(typeof e!="boolean")throw new TypeError("Invalid resetTtl value");return new ci(r,t,e)}function gr(r){return!!r.tagStyles&&Object.keys(r.tagStyles).length>0}function mr(r){return r.includes("<")}function hi(r,t){return r.clone().assign(t)}function fi(r,t){const e=[],n=t.tagStyles;if(!gr(t)||!mr(r))return e.push({text:r,style:t}),e;const s=[t],o=[];let i="",c=0;for(;c<r.length;){const a=r[c];if(a==="<"){const l=r.indexOf(">",c);if(l===-1){i+=a,c++;continue}const u=r.indexOf("<",c+1);if(u!==-1&&u<l){i+=a,c++;continue}const d=r.slice(c+1,l);if(d.startsWith("/")){const h=d.slice(1).trim();if(o.length>0&&o[o.length-1]===h){i.length>0&&(e.push({text:i,style:s[s.length-1]}),i=""),s.pop(),o.pop(),c=l+1;continue}else{i+=r.slice(c,l+1),c=l+1;continue}}else{const h=d.trim();if(n[h]){i.length>0&&(e.push({text:i,style:s[s.length-1]}),i="");const f=s[s.length-1],p=hi(f,n[h]);s.push(p),o.push(h),c=l+1;continue}else{i+=r.slice(c,l+1),c=l+1;continue}}}else i+=a,c++}return i.length>0&&e.push({text:i,style:s[s.length-1]}),e}const di=[10,13],pi=new Set(di),gi=[9,32,8192,8193,8194,8195,8196,8197,8198,8200,8201,8202,8287,12288],mi=new Set(gi),xi=[9,32];new Set(xi);const bi=[45,8208,8211,8212,173],yi=new Set(bi),vi=/(\r\n|\r|\n)/,wi=/(?:\r\n|\r|\n)/;function Be(r){return typeof r!="string"?!1:pi.has(r.charCodeAt(0))}function xt(r,t){return typeof r!="string"?!1:mi.has(r.charCodeAt(0))}function Si(r){return typeof r!="string"?!1:yi.has(r.charCodeAt(0))}function xr(r){return r==="normal"||r==="pre-line"}function br(r){return r==="normal"}function Ft(r){if(typeof r!="string")return"";let t=r.length-1;for(;t>=0&&xt(r[t]);)t--;return t<r.length-1?r.slice(0,t+1):r}function yr(r){const t=[],e=[];if(typeof r!="string")return t;for(let n=0;n<r.length;n++){const s=r[n],o=r[n+1];if(xt(s)||Be(s)){e.length>0&&(t.push(e.join("")),e.length=0),s==="\r"&&o===`
`?(t.push(`\r
`),n++):t.push(s);continue}e.push(s),Si(s)&&o&&!xt(o)&&!Be(o)&&(t.push(e.join("")),e.length=0)}return e.length>0&&t.push(e.join("")),t}function vr(r,t,e,n){const s=e(r),o=[];for(let i=0;i<s.length;i++){let c=s[i],a=c,l=1;for(;s[i+l];){const u=s[i+l];if(!n(a,u,r,i,t))c+=u,a=u,l++;else break}i+=l-1,o.push(c)}return o}const Mi=/\r\n|\r|\n/g;function ki(r,t,e,n,s,o,i,c,a){const l=fi(r,t);if(br(t.whiteSpace))for(let z=0;z<l.length;z++){const O=l[z];l[z]={text:O.text.replace(Mi," "),style:O.style}}const d=[];let h=[];for(const z of l){const O=z.text.split(vi);for(let B=0;B<O.length;B++){const G=O[B];G===`\r
`||G==="\r"||G===`
`?(d.push(h),h=[]):G.length>0&&h.push({text:G,style:z.style})}}(h.length>0||d.length===0)&&d.push(h);const f=e?_i(d,t,n,o,c,a):d,p=[],b=[],m=[],x=[],g=[];let S=0;const v=t._fontString,y=i(v);y.fontSize===0&&(y.fontSize=t.fontSize,y.ascent=t.fontSize);let k="",M=!!t.dropShadow,w=t._stroke?.width||0;for(const z of f){let O=0,B=y.ascent,G=y.descent,E="";for(const $ of z){const L=$.style._fontString,W=i(L);L!==k&&(n.font=L,k=L);const N=s($.text,$.style.letterSpacing,n);O+=N,B=Math.max(B,W.ascent),G=Math.max(G,W.descent),E+=$.text;const D=$.style._stroke?.width||0;D>w&&(w=D),!M&&$.style.dropShadow&&(M=!0)}z.length===0&&(B=y.ascent,G=y.descent),p.push(O),b.push(B),m.push(G),g.push(E);const R=t.lineHeight||B+G;x.push(R+t.leading),S=Math.max(S,O)}const C=w,_=S+C+(t.dropShadow?t.dropShadow.distance:0);let T=0;for(let z=0;z<x.length;z++)T+=x[z];T=Math.max(T,x[0]+C);const F=T+(t.dropShadow?t.dropShadow.distance:0),A=t.lineHeight||y.fontSize;return{width:_,height:F,lines:g,lineWidths:p,lineHeight:A+t.leading,maxLineWidth:S,fontProperties:y,runsByLine:f,lineAscents:b,lineDescents:m,lineHeights:x,hasDropShadow:M}}function _i(r,t,e,n,s,o){const{letterSpacing:i,whiteSpace:c,wordWrapWidth:a,breakWords:l}=t,u=xr(c),d=a+i,h={};let f="";const p=(m,x)=>{const g=`${m}|${x.styleKey}`;let S=h[g];if(S===void 0){const v=x._fontString;v!==f&&(e.font=v,f=v),S=n(m,x.letterSpacing,e)+x.letterSpacing,h[g]=S}return S},b=[];for(const m of r){const x=Ci(m),g=b.length,S=T=>{let F=0,A=T;do{const{token:z,style:O}=x[A];F+=p(z,O),A++}while(A<x.length&&x[A].continuesFromPrevious);return F},v=T=>{const F=[];let A=T;do F.push({token:x[A].token,style:x[A].style}),A++;while(A<x.length&&x[A].continuesFromPrevious);return F};let y=[],k=0,M=!u,w=null;const C=()=>{w&&w.text.length>0&&y.push(w),w=null},_=()=>{if(C(),y.length>0){const T=y[y.length-1];T.text=Ft(T.text),T.text.length===0&&y.pop()}b.push(y),y=[],k=0,M=!1};for(let T=0;T<x.length;T++){const{token:F,style:A,continuesFromPrevious:z}=x[T],O=p(F,A);if(u){const E=xt(F),R=w?.text[w.text.length-1]??y[y.length-1]?.text.slice(-1)??"",$=R?xt(R):!1;if(E&&$)continue}const B=!z,G=B?S(T):O;if(G>d&&B)if(k>0&&_(),l){const E=v(T);for(let R=0;R<E.length;R++){const $=E[R].token,L=E[R].style,W=vr($,l,o,s);for(const N of W){const D=p(N,L);D+k>d&&_(),!w||w.style!==L?(C(),w={text:N,style:L}):w.text+=N,k+=D}}T+=E.length-1}else{const E=v(T);C(),b.push(E.map(R=>({text:R.token,style:R.style}))),M=!1,T+=E.length-1}else if(G+k>d&&B){if(xt(F)){M=!1;continue}_(),w={text:F,style:A},k=O}else if(z&&!l)!w||w.style!==A?(C(),w={text:F,style:A}):w.text+=F,k+=O;else{const E=xt(F);if(k===0&&E&&!M)continue;!w||w.style!==A?(C(),w={text:F,style:A}):w.text+=F,k+=O}}if(C(),y.length>0){const T=y[y.length-1];T.text=Ft(T.text),T.text.length===0&&y.pop()}(y.length>0||b.length===g)&&b.push(y)}return b}function Ci(r){const t=[];let e=!1;for(const n of r){const s=yr(n.text);let o=!0;for(const i of s){const c=xt(i)||Be(i),a=o&&e&&!c;t.push({token:i,style:n.style,continuesFromPrevious:a}),e=!c,o=!1}}return t}const Ti={willReadFrequently:!0};function Wn(r,t,e,n,s){let o=e[r];return typeof o!="number"&&(o=s(r,t,n)+t,e[r]=o),o}function Ai(r,t,e,n,s,o,i){const c=e.getContext("2d",Ti);c.font=t._fontString;let a=0,l="";const u=[],d=Object.create(null),{letterSpacing:h,whiteSpace:f}=t,p=xr(f),b=br(f);let m=!p;const x=t.wordWrapWidth+h,g=yr(r);for(let v=0;v<g.length;v++){let y=g[v];if(Be(y)){if(!b){u.push(Ft(l)),m=!p,l="",a=0;continue}y=" "}if(p){const M=xt(y),w=xt(l[l.length-1]);if(M&&w)continue}const k=Wn(y,h,d,c,n);if(k>x)if(l!==""&&(u.push(Ft(l)),l="",a=0),s(y,t.breakWords)){const M=vr(y,t.breakWords,i,o);for(const w of M){const C=Wn(w,h,d,c,n);C+a>x&&(u.push(Ft(l)),m=!1,l="",a=0),l+=w,a+=C}}else l.length>0&&(u.push(Ft(l)),l="",a=0),u.push(Ft(y)),m=!1,l="",a=0;else k+a>x&&(m=!1,u.push(Ft(l)),l="",a=0),(l.length>0||!xt(y)||m)&&(l+=y,a+=k)}const S=Ft(l);return S.length>0&&u.push(S),u.join(`
`)}const Bn={willReadFrequently:!0},Bt=class U{static get experimentalLetterSpacingSupported(){let t=U._experimentalLetterSpacingSupported;if(t===void 0){const e=_e.get().getCanvasRenderingContext2D().prototype;t=U._experimentalLetterSpacingSupported="letterSpacing"in e||"textLetterSpacing"in e}return t}constructor(t,e,n,s,o,i,c,a,l,u){this.text=t,this.style=e,this.width=n,this.height=s,this.lines=o,this.lineWidths=i,this.lineHeight=c,this.maxLineWidth=a,this.fontProperties=l,u&&(this.runsByLine=u.runsByLine,this.lineAscents=u.lineAscents,this.lineDescents=u.lineDescents,this.lineHeights=u.lineHeights,this.hasDropShadow=u.hasDropShadow)}static measureText(t=" ",e,n=U._canvas,s=e.wordWrap){const o=`${t}-${e.styleKey}-wordWrap-${s}`;if(U._measurementCache.has(o))return U._measurementCache.get(o);if(gr(e)&&mr(t)){const v=ki(t,e,s,U._context,U._measureText,U._measureTextAdvance,U.measureFont,U.canBreakChars,U.wordWrapSplit),y=new U(t,e,v.width,v.height,v.lines,v.lineWidths,v.lineHeight,v.maxLineWidth,v.fontProperties,{runsByLine:v.runsByLine,lineAscents:v.lineAscents,lineDescents:v.lineDescents,lineHeights:v.lineHeights,hasDropShadow:v.hasDropShadow});return U._measurementCache.set(o,y),y}const c=e._fontString,a=U.measureFont(c);a.fontSize===0&&(a.fontSize=e.fontSize,a.ascent=e.fontSize,a.descent=0);const l=U._context;l.font=c;const d=(s?U._wordWrap(t,e,n):t).split(wi),h=new Array(d.length);let f=0;for(let v=0;v<d.length;v++){const y=U._measureText(d[v],e.letterSpacing,l);h[v]=y,f=Math.max(f,y)}const p=e._stroke?.width??0,b=e.lineHeight||a.fontSize,m=U._adjustWidthForStyle(f,e),x=Math.max(b,a.fontSize+p)+(d.length-1)*(b+e.leading),g=U._adjustHeightForStyle(x,e),S=new U(t,e,m,g,d,h,b+e.leading,f,a);return U._measurementCache.set(o,S),S}static _adjustWidthForStyle(t,e){const n=e._stroke?.width||0;let s=t+n;return e.dropShadow&&(s+=e.dropShadow.distance),s}static _adjustHeightForStyle(t,e){let n=t;return e.dropShadow&&(n+=e.dropShadow.distance),n}static _measureText(t,e,n){const{metricWidth:s,metrics:o,letterSpacingVal:i}=U._measureTextCore(t,e,n),c=-(o.actualBoundingBoxLeft??0);let l=(o.actualBoundingBoxRight??0)-c;return o.width>0&&(l+=i),Math.max(s,l)}static _measureTextAdvance(t,e,n){return U._measureTextCore(t,e,n).metricWidth}static _measureTextCore(t,e,n){let s=!1;U.experimentalLetterSpacingSupported&&(U.experimentalLetterSpacing?(n.letterSpacing=`${e}px`,n.textLetterSpacing=`${e}px`,s=!0):(n.letterSpacing="0px",n.textLetterSpacing="0px"));const o=n.measureText(t);let i=o.width,c=0;return i>0&&(s?c=-e:c=(U.graphemeSegmenter(t).length-1)*e,i+=c),{metricWidth:i,metrics:o,letterSpacingVal:c}}static _wordWrap(t,e,n=U._canvas){return Ai(t,e,n,U._measureTextAdvance,U.canBreakWords,U.canBreakChars,U.wordWrapSplit)}static isBreakingSpace(t,e){return xt(t)}static canBreakWords(t,e){return e}static canBreakChars(t,e,n,s,o){return!0}static wordWrapSplit(t){return U.graphemeSegmenter(t)}static measureFont(t){if(U._fonts[t])return U._fonts[t];const e=U._context;e.font=t;const n=e.measureText(U.METRICS_STRING+U.BASELINE_SYMBOL),s=n.actualBoundingBoxAscent??0,o=n.actualBoundingBoxDescent??0,i={ascent:s,descent:o,fontSize:s+o};return U._fonts[t]=i,i}static clearMetrics(t=""){t?delete U._fonts[t]:U._fonts={}}static get _canvas(){if(!U.__canvas){let t;try{const e=new OffscreenCanvas(0,0);if(e.getContext("2d",Bn)?.measureText)return U.__canvas=e,e;t=_e.get().createCanvas()}catch{t=_e.get().createCanvas()}t.width=t.height=10,U.__canvas=t}return U.__canvas}static get _context(){return U.__context||(U.__context=U._canvas.getContext("2d",Bn)),U.__context}};Bt.METRICS_STRING="|ÉqÅ";Bt.BASELINE_SYMBOL="M";Bt.BASELINE_MULTIPLIER=1.4;Bt.HEIGHT_MULTIPLIER=2;Bt.graphemeSegmenter=(()=>{if(typeof Intl?.Segmenter=="function"){const r=new Intl.Segmenter;return t=>{const e=r.segment(t),n=[];let s=0;for(const o of e)n[s++]=o.segment;return n}}return r=>[...r]})();Bt.experimentalLetterSpacing=!1;Bt._fonts={};Bt._measurementCache=ui(1e3);let Nt=Bt;const Fi=["serif","sans-serif","monospace","cursive","fantasy","system-ui"];function tn(r){const t=typeof r.fontSize=="number"?`${r.fontSize}px`:r.fontSize;let e=r.fontFamily;Array.isArray(r.fontFamily)||(e=r.fontFamily.split(","));for(let n=e.length-1;n>=0;n--){let s=e[n].trim();!/([\"\'])[^\'\"]+\1/.test(s)&&!Fi.includes(s)&&(s=`"${s}"`),e[n]=s}return`${r.fontStyle} ${r.fontVariant} ${r.fontWeight} ${t} ${e.join(",")}`}const En=1e5;function Se(r,t,e,n=0,s=0,o=0){if(r.texture===mt.WHITE&&!r.fill)return kt.shared.setValue(r.color).setAlpha(r.alpha??1).toHexa();if(r.fill){if(r.fill instanceof pn){const i=r.fill,c=t.createPattern(i.texture.source.resource,"repeat");return Qs.applyPatternTransform(c,i.transform,!1),c}else if(r.fill instanceof We){const i=r.fill,c=i.type==="linear",a=i.textureSpace==="local";let l=1,u=1;a&&e&&(l=e.width+n,u=e.height+n);let d,h=!1;if(c){const{start:f,end:p}=i;d=t.createLinearGradient(f.x*l+s,f.y*u+o,p.x*l+s,p.y*u+o),h=Math.abs(p.x-f.x)<Math.abs((p.y-f.y)*.1)}else{const{center:f,innerRadius:p,outerCenter:b,outerRadius:m}=i;d=t.createRadialGradient(f.x*l+s,f.y*u+o,p*l,b.x*l+s,b.y*u+o,m*l)}if(h&&a&&e){const f=e.lineHeight/u;for(let p=0;p<e.lines.length;p++){const b=(p*e.lineHeight+n/2)/u;i.colorStops.forEach(m=>{let x=b+m.offset*f;x=Math.max(0,Math.min(1,x)),d.addColorStop(Math.floor(x*En)/En,kt.shared.setValue(m.color).toHex())})}}else i.colorStops.forEach(f=>{d.addColorStop(f.offset,kt.shared.setValue(f.color).toHex())});return d}}else{const i=t.createPattern(r.texture.source.resource,"repeat"),c=r.matrix.copyTo(qs.shared);return c.scale(r.texture.source.pixelWidth,r.texture.source.pixelHeight),i.setTransform(c),i}return fn("FillStyle not recognised",r),"red"}const Dn=new Oe;function Pt(r){let t=0;for(let e=0;e<r.length;e++)r.charCodeAt(e)===32&&t++;return t}class zi{getCanvasAndContext(t){const{text:e,style:n,resolution:s=1}=t,o=n._getFinalPadding(),i=Nt.measureText(e||" ",n),c=Math.ceil(Math.ceil(Math.max(1,i.width)+o*2)*s),a=Math.ceil(Math.ceil(Math.max(1,i.height)+o*2)*s),l=Fn.getOptimalCanvasAndContext(c,a);this._renderTextToCanvas(n,o,s,l,i);const u=n.trim?li({canvas:l.canvas,width:c,height:a,resolution:1,output:Dn}):Dn.set(0,0,c,a);return{canvasAndContext:l,frame:u}}returnCanvasAndContext(t){Fn.returnCanvasAndContext(t)}_renderTextToCanvas(t,e,n,s,o){if(o.runsByLine&&o.runsByLine.length>0){this._renderTaggedTextToCanvas(o,t,e,n,s);return}const{canvas:i,context:c}=s,a=tn(t),l=o.lines,u=o.lineHeight,d=o.lineWidths,h=o.maxLineWidth,f=o.fontProperties,p=i.height;if(c.resetTransform(),c.scale(n,n),c.textBaseline=t.textBaseline,t._stroke?.width){const y=t._stroke;c.lineWidth=y.width,c.miterLimit=y.miterLimit,c.lineJoin=y.join,c.lineCap=y.cap}c.font=a;let b,m;const x=t.dropShadow?2:1,S=(t._stroke?.width??0)/2;let v=(u-f.fontSize)/2;u-f.fontSize<0&&(v=0);for(let y=0;y<x;++y){const k=t.dropShadow&&y===0,M=k?Math.ceil(Math.max(1,p,p/n)+e*2):0,w=M*n;if(k)this._setupDropShadow(c,t,n,w);else{const C=t._gradientBounds,_=t._gradientOffset;if(C){const T={width:C.width,height:C.height,lineHeight:C.height,lines:o.lines};this._setFillAndStrokeStyles(c,t,T,e,S,_?.x??0,_?.y??0)}else _?this._setFillAndStrokeStyles(c,t,o,e,S,_.x,_.y):this._setFillAndStrokeStyles(c,t,o,e,S);c.shadowColor="rgba(0,0,0,0)"}for(let C=0;C<l.length;C++){b=S,m=S+C*u+f.ascent+v,b+=this._getAlignmentOffset(d[C],h,t.align);let _=0;if(t.align==="justify"&&t.wordWrap&&C<l.length-1){const T=Pt(l[C]);T>0&&(_=(h-d[C])/T)}t._stroke?.width&&this._drawLetterSpacing(l[C],t,s,b+e,m+e-M,!0,_),t._fill!==void 0&&this._drawLetterSpacing(l[C],t,s,b+e,m+e-M,!1,_)}}}_renderTaggedTextToCanvas(t,e,n,s,o){const{canvas:i,context:c}=o,{runsByLine:a,lineWidths:l,maxLineWidth:u,lineAscents:d,lineHeights:h,hasDropShadow:f}=t,p=i.height;c.resetTransform(),c.scale(s,s),c.textBaseline=e.textBaseline;const b=f?2:1;let m=e._stroke?.width??0;for(const S of a)for(const v of S){const y=v.style._stroke?.width??0;y>m&&(m=y)}const x=m/2,g=[];for(let S=0;S<a.length;S++){const v=a[S],y=[];for(const k of v){const M=tn(k.style);c.font=M,y.push({width:Nt._measureText(k.text,k.style.letterSpacing,c),font:M})}g.push(y)}for(let S=0;S<b;++S){const v=f&&S===0,y=v?Math.ceil(Math.max(1,p,p/s)+n*2):0,k=y*s;v||(c.shadowColor="rgba(0,0,0,0)");let M=x;for(let w=0;w<a.length;w++){const C=a[w],_=l[w],T=d[w],F=h[w],A=g[w];let z=x;z+=this._getAlignmentOffset(_,u,e.align);let O=0;if(e.align==="justify"&&e.wordWrap&&w<a.length-1){let E=0;for(const R of C)E+=Pt(R.text);E>0&&(O=(u-_)/E)}const B=M+T;let G=z+n;for(let E=0;E<C.length;E++){const R=C[E],{width:$,font:L}=A[E];if(c.font=L,c.textBaseline=R.style.textBaseline,R.style._stroke?.width){const N=R.style._stroke;if(c.lineWidth=N.width,c.miterLimit=N.miterLimit,c.lineJoin=N.join,c.lineCap=N.cap,v)if(R.style.dropShadow)this._setupDropShadow(c,R.style,s,k);else{const D=Pt(R.text);G+=$+D*O;continue}else{const D=Nt.measureFont(L),Z=R.style.lineHeight||D.fontSize,tt={width:$,height:Z,lineHeight:Z,lines:[R.text]};c.strokeStyle=Se(N,c,tt,n*2,G-n,M)}this._drawLetterSpacing(R.text,R.style,o,G,B+n-y,!0,O)}const W=Pt(R.text);G+=$+W*O}G=z+n;for(let E=0;E<C.length;E++){const R=C[E],{width:$,font:L}=A[E];if(c.font=L,c.textBaseline=R.style.textBaseline,R.style._fill!==void 0){if(v)if(R.style.dropShadow)this._setupDropShadow(c,R.style,s,k);else{const N=Pt(R.text);G+=$+N*O;continue}else{const N=Nt.measureFont(L),D=R.style.lineHeight||N.fontSize,Z={width:$,height:D,lineHeight:D,lines:[R.text]};c.fillStyle=Se(R.style._fill,c,Z,n*2,G-n,M)}this._drawLetterSpacing(R.text,R.style,o,G,B+n-y,!1,O)}const W=Pt(R.text);G+=$+W*O}M+=F}}}_setFillAndStrokeStyles(t,e,n,s,o,i=0,c=0){if(t.fillStyle=e._fill?Se(e._fill,t,n,s*2,i,c):null,e._stroke?.width){const a=o+s*2;t.strokeStyle=Se(e._stroke,t,n,a,i,c)}}_setupDropShadow(t,e,n,s){t.fillStyle="black",t.strokeStyle="black";const o=e.dropShadow,i=o.color,c=o.alpha;t.shadowColor=kt.shared.setValue(i).setAlpha(c).toRgbaString();const a=o.blur*n,l=o.distance*n;t.shadowBlur=a,t.shadowOffsetX=Math.cos(o.angle)*l,t.shadowOffsetY=Math.sin(o.angle)*l+s}_getAlignmentOffset(t,e,n){return n==="right"?e-t:n==="center"?(e-t)/2:0}_drawLetterSpacing(t,e,n,s,o,i=!1,c=0){const{context:a}=n,l=e.letterSpacing;let u=!1;if(Nt.experimentalLetterSpacingSupported&&(Nt.experimentalLetterSpacing?(a.letterSpacing=`${l}px`,a.textLetterSpacing=`${l}px`,u=!0):(a.letterSpacing="0px",a.textLetterSpacing="0px")),(l===0||u)&&c===0){i?a.strokeText(t,s,o):a.fillText(t,s,o);return}if(c!==0&&(l===0||u)){const b=t.split(" ");let m=s;const x=a.measureText(" ").width;for(let g=0;g<b.length;g++)i?a.strokeText(b[g],m,o):a.fillText(b[g],m,o),m+=a.measureText(b[g]).width+x+c;return}let d=s;const h=Nt.graphemeSegmenter(t);let f=a.measureText(t).width,p=0;for(let b=0;b<h.length;++b){const m=h[b];i?a.strokeText(m,d,o):a.fillText(m,d,o);let x="";for(let g=b+1;g<h.length;++g)x+=h[g];p=a.measureText(x).width,d+=f-p+l,m===" "&&(d+=c),f=p}}}const ee=new zi,gn=class jt extends Ks{constructor(t={}){super(),this.uid=Ys("textStyle"),this._tick=0,this._cachedFontString=null,Ii(t),t instanceof jt&&(t=t._toObject());const s={...jt.defaultTextStyle,...t};for(const o in s){const i=o;this[i]=s[o]}this._tagStyles=t.tagStyles??void 0,this.update(),this._tick=0}get align(){return this._align}set align(t){this._align!==t&&(this._align=t,this.update())}get breakWords(){return this._breakWords}set breakWords(t){this._breakWords!==t&&(this._breakWords=t,this.update())}get dropShadow(){return this._dropShadow}set dropShadow(t){this._dropShadow!==t&&(t!==null&&typeof t=="object"?this._dropShadow=this._createProxy({...jt.defaultDropShadow,...t}):this._dropShadow=t?this._createProxy({...jt.defaultDropShadow}):null,this.update())}get fontFamily(){return this._fontFamily}set fontFamily(t){this._fontFamily!==t&&(this._fontFamily=t,this.update())}get fontSize(){return this._fontSize}set fontSize(t){this._fontSize!==t&&(typeof t=="string"?this._fontSize=parseInt(t,10):this._fontSize=t,this.update())}get fontStyle(){return this._fontStyle}set fontStyle(t){this._fontStyle!==t&&(this._fontStyle=t.toLowerCase(),this.update())}get fontVariant(){return this._fontVariant}set fontVariant(t){this._fontVariant!==t&&(this._fontVariant=t,this.update())}get fontWeight(){return this._fontWeight}set fontWeight(t){this._fontWeight!==t&&(this._fontWeight=t,this.update())}get leading(){return this._leading}set leading(t){this._leading!==t&&(this._leading=t,this.update())}get letterSpacing(){return this._letterSpacing}set letterSpacing(t){this._letterSpacing!==t&&(this._letterSpacing=t,this.update())}get lineHeight(){return this._lineHeight}set lineHeight(t){this._lineHeight!==t&&(this._lineHeight=t,this.update())}get padding(){return this._padding}set padding(t){this._padding!==t&&(this._padding=t,this.update())}get filters(){return this._filters}set filters(t){this._filters!==t&&(this._filters=Object.freeze(t),this.update())}get trim(){return this._trim}set trim(t){this._trim!==t&&(this._trim=t,this.update())}get textBaseline(){return this._textBaseline}set textBaseline(t){this._textBaseline!==t&&(this._textBaseline=t,this.update())}get whiteSpace(){return this._whiteSpace}set whiteSpace(t){this._whiteSpace!==t&&(this._whiteSpace=t,this.update())}get wordWrap(){return this._wordWrap}set wordWrap(t){this._wordWrap!==t&&(this._wordWrap=t,this.update())}get wordWrapWidth(){return this._wordWrapWidth}set wordWrapWidth(t){this._wordWrapWidth!==t&&(this._wordWrapWidth=t,this.update())}get fill(){return this._originalFill}set fill(t){t!==this._originalFill&&(this._originalFill=t,this._isFillStyle(t)&&(this._originalFill=this._createProxy({...Zt.defaultFillStyle,...t},()=>{this._fill=Tn({...this._originalFill},Zt.defaultFillStyle)})),this._fill=Tn(t===0?"black":t,Zt.defaultFillStyle),this.update())}get stroke(){return this._originalStroke}set stroke(t){t!==this._originalStroke&&(this._originalStroke=t,this._isFillStyle(t)&&(this._originalStroke=this._createProxy({...Zt.defaultStrokeStyle,...t},()=>{this._stroke=An({...this._originalStroke},Zt.defaultStrokeStyle)})),this._stroke=An(t,Zt.defaultStrokeStyle),this.update())}get tagStyles(){return this._tagStyles}set tagStyles(t){this._tagStyles!==t&&(this._tagStyles=t??void 0,this.update())}update(){this._tick++,this._cachedFontString=null,this.emit("update",this)}reset(){const t=jt.defaultTextStyle;for(const e in t)this[e]=t[e]}assign(t){for(const e in t){const n=e;this[n]=t[e]}return this}get styleKey(){return`${this.uid}-${this._tick}`}get _fontString(){return this._cachedFontString===null&&(this._cachedFontString=tn(this)),this._cachedFontString}_toObject(){return{align:this.align,breakWords:this.breakWords,dropShadow:this._dropShadow?{...this._dropShadow}:null,fill:this._fill?{...this._fill}:void 0,fontFamily:this.fontFamily,fontSize:this.fontSize,fontStyle:this.fontStyle,fontVariant:this.fontVariant,fontWeight:this.fontWeight,leading:this.leading,letterSpacing:this.letterSpacing,lineHeight:this.lineHeight,padding:this.padding,stroke:this._stroke?{...this._stroke}:void 0,textBaseline:this.textBaseline,trim:this.trim,whiteSpace:this.whiteSpace,wordWrap:this.wordWrap,wordWrapWidth:this.wordWrapWidth,filters:this._filters?[...this._filters]:void 0,tagStyles:this._tagStyles?{...this._tagStyles}:void 0}}clone(){return new jt(this._toObject())}_getFinalPadding(){let t=0;if(this._filters)for(let e=0;e<this._filters.length;e++)t+=this._filters[e].padding;return Math.max(this._padding,t)}destroy(t=!1){if(this.removeAllListeners(),typeof t=="boolean"?t:t?.texture){const n=typeof t=="boolean"?t:t?.textureSource;this._fill?.texture&&this._fill.texture.destroy(n),this._originalFill?.texture&&this._originalFill.texture.destroy(n),this._stroke?.texture&&this._stroke.texture.destroy(n),this._originalStroke?.texture&&this._originalStroke.texture.destroy(n)}this._fill=null,this._stroke=null,this.dropShadow=null,this._originalStroke=null,this._originalFill=null}_createProxy(t,e){return new Proxy(t,{set:(n,s,o)=>(n[s]===o||(n[s]=o,e?.(s,o),this.update()),!0)})}_isFillStyle(t){return(t??null)!==null&&!(kt.isColorLike(t)||t instanceof We||t instanceof pn)}};gn.defaultDropShadow={alpha:1,angle:Math.PI/6,blur:0,color:"black",distance:5};gn.defaultTextStyle={align:"left",breakWords:!1,dropShadow:null,fill:"black",fontFamily:"Arial",fontSize:26,fontStyle:"normal",fontVariant:"normal",fontWeight:"normal",leading:0,letterSpacing:0,lineHeight:0,padding:0,stroke:null,textBaseline:"alphabetic",trim:!1,whiteSpace:"pre",wordWrap:!1,wordWrapWidth:100};let Ee=gn;function Ii(r){const t=r;if(typeof t.dropShadow=="boolean"&&t.dropShadow){const e=Ee.defaultDropShadow;r.dropShadow={alpha:t.dropShadowAlpha??e.alpha,angle:t.dropShadowAngle??e.angle,blur:t.dropShadowBlur??e.blur,color:t.dropShadowColor??e.color,distance:t.dropShadowDistance??e.distance}}if(t.strokeThickness!==void 0){$t(Je,"strokeThickness is now a part of stroke");const e=t.stroke;let n={};if(kt.isColorLike(e))n.color=e;else if(e instanceof We||e instanceof pn)n.fill=e;else if(Object.hasOwnProperty.call(e,"color")||Object.hasOwnProperty.call(e,"fill"))n=e;else throw new Error("Invalid stroke value.");r.stroke={...n,width:t.strokeThickness}}if(Array.isArray(t.fillGradientStops)){if($t(Je,"gradient fill is now a fill pattern: `new FillGradient(...)`"),!Array.isArray(t.fill)||t.fill.length===0)throw new Error("Invalid fill value. Expected an array of colors for gradient fill.");t.fill.length!==t.fillGradientStops.length&&fn("The number of fill colors must match the number of fill gradient stops.");const e=new We({start:{x:0,y:0},end:{x:0,y:1},textureSpace:"local"}),n=t.fillGradientStops.slice(),s=t.fill.map(o=>kt.shared.setValue(o).toNumber());n.forEach((o,i)=>{e.addColorStop(o,s[i])}),r.fill={fill:e}}}let Rn=!1;function Oi(r){if(Rn)return;const t=new Ze({scaleMode:r.scaleMode});r._resourceId!==t._resourceId&&(Rn=!0,fn("Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored"))}function Wi(r,t){const{texture:e,bounds:n}=r,s=t._style._getFinalPadding();js(n,t._anchor,e);const o=t._anchor._x*s*2,i=t._anchor._y*s*2;n.minX-=s-o,n.minY-=s-i,n.maxX-=s-o,n.maxY-=s-i}class Bi extends Zs{}class wr{constructor(t){this._renderer=t,t.runners.resolutionChange.add(this),t.runners.contextChange.add(this),this._managedTexts=new Js({renderer:t,type:"renderable",onUnload:this.onTextUnload.bind(this),name:"canvasText"})}resolutionChange(){for(const t in this._managedTexts.items){const e=this._managedTexts.items[t];e?._autoResolution&&e.onViewUpdate()}}contextChange(){for(const t in this._managedTexts.items)this._managedTexts.items[t]?.unload()}validateRenderable(t){const e=this._getGpuText(t),n=t.styleKey;return e.currentKey!==n?!0:t._didTextUpdate}addRenderable(t,e){const n=this._getGpuText(t);if(t._didTextUpdate||n.currentKey!==t.styleKey){const s=t._autoResolution?this._renderer.resolution:t.resolution;(n.currentKey!==t.styleKey||t._resolution!==s)&&this._updateGpuText(t),t._didTextUpdate=!1,Wi(n,t)}this._renderer.renderPipes.batch.addToBatch(n,e)}updateRenderable(t){const e=this._getGpuText(t);e._batcher.updateElement(e)}_updateGpuText(t){const e=this._getGpuText(t);e.texture&&this._renderer.canvasText.decreaseReferenceCount(e.currentKey),t._resolution=t._autoResolution?this._renderer.resolution:t.resolution,e.texture=this._renderer.canvasText.getManagedTexture(t),e.currentKey=t.styleKey}_getGpuText(t){return t._gpuData[this._renderer.uid]||this.initGpuText(t)}initGpuText(t){const e=new Bi;return e.currentKey="--",e.renderable=t,e.transform=t.groupTransform,e.bounds={minX:0,maxX:1,minY:0,maxY:0},e.roundPixels=this._renderer._roundPixels|t._roundPixels,t._gpuData[this._renderer.uid]=e,this._managedTexts.add(t),e}onTextUnload(t){const e=t._gpuData[this._renderer.uid];if(!e)return;const{canvasText:n}=this._renderer;n.getReferenceCount(e.currentKey)>0?n.decreaseReferenceCount(e.currentKey):e.texture&&n.returnTexture(e.texture)}destroy(){this._managedTexts.destroy(),this._renderer=null}}wr.extension={type:[re.WebGLPipes,re.WebGPUPipes,re.CanvasPipes],name:"text"};class Sr{constructor(t,e){this._activeTextures={},this._renderer=t,this._retainCanvasContext=e}getTexture(t,e,n,s){typeof t=="string"&&($t("8.0.0","CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments"),t={text:t,style:n,resolution:e}),t.style instanceof Ee||(t.style=new Ee(t.style)),typeof t.text!="string"&&(t.text=t.text.toString());const{text:o,style:i,textureStyle:c,autoGenerateMipmaps:a}=t,l=t.resolution??this._renderer.resolution,{frame:u,canvasAndContext:d}=ee.getCanvasAndContext({text:o,style:i,resolution:l}),h=ti(d.canvas,u.width,u.height,l,a,c?.scaleMode);if(i.trim&&(u.pad(i.padding),h.frame.copyFrom(u),h.frame.scale(1/l),h.updateUvs()),i.filters){const f=this._applyFilters(h,i.filters);return this.returnTexture(h),ee.returnCanvasAndContext(d),f}return this._renderer.texture.initSource(h._source),this._retainCanvasContext||ee.returnCanvasAndContext(d),h}returnTexture(t){const e=t.source,n=e.resource;if(this._retainCanvasContext&&n?.getContext){const s=n.getContext("2d");s&&ee.returnCanvasAndContext({canvas:n,context:s})}e.resource=null,e.uploadMethodId="unknown",e.alphaMode="no-premultiply-alpha",Pe.returnTexture(t)}renderTextToCanvas(){$t("8.10.0","CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead")}getManagedTexture(t){t._resolution=t._autoResolution?this._renderer.resolution:t.resolution;const e=t.styleKey;if(this._activeTextures[e])return this._increaseReferenceCount(e),this._activeTextures[e].texture;const n=this.getTexture({text:t.text,style:t.style,resolution:t._resolution,textureStyle:t.textureStyle,autoGenerateMipmaps:t.autoGenerateMipmaps});return this._activeTextures[e]={texture:n,usageCount:1},n}decreaseReferenceCount(t){const e=this._activeTextures[t];e&&(e.usageCount--,e.usageCount===0&&(this.returnTexture(e.texture),this._activeTextures[t]=null))}getReferenceCount(t){return this._activeTextures[t]?.usageCount??0}_increaseReferenceCount(t){this._activeTextures[t].usageCount++}_applyFilters(t,e){const n=this._renderer.renderTarget.renderTarget,s=this._renderer.filter.generateFilteredTexture({texture:t,filters:e});return this._renderer.renderTarget.bind({target:n,clear:!1}),s}destroy(){this._renderer=null;for(const t in this._activeTextures)this._activeTextures[t]&&this.returnTexture(this._activeTextures[t].texture);this._activeTextures=null}}class Mr extends Sr{constructor(t){super(t,!0)}}Mr.extension={type:[re.CanvasSystem],name:"canvasText"};class kr extends Sr{constructor(t){super(t,!1)}}kr.extension={type:[re.WebGLSystem,re.WebGPUSystem],name:"canvasText"};dn.add(Mr);dn.add(kr);dn.add(wr);class Mt extends ii{constructor(...t){const e=oi(t,"Text");super(e,Ee),this.renderPipeId="text",e.textureStyle&&(this.textureStyle=e.textureStyle instanceof Ze?e.textureStyle:new Ze(e.textureStyle),Oi(this.textureStyle)),this.autoGenerateMipmaps=e.autoGenerateMipmaps??Xs.defaultOptions.autoGenerateMipmaps}updateBounds(){const t=this._bounds,e=this._anchor;let n=0,s=0;if(this._style.trim){const{frame:o,canvasAndContext:i}=ee.getCanvasAndContext({text:this.text,style:this._style,resolution:1});ee.returnCanvasAndContext(i),n=o.width,s=o.height}else{const o=Nt.measureText(this._text,this._style);n=o.width,s=o.height}t.minX=-e._x*n,t.maxX=t.minX+n,t.minY=-e._y*s,t.maxY=t.minY+s}}var Ei=`precision highp float;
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
`,Di=`struct AsciiUniforms {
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
}`,Ri=Object.defineProperty,Gi=(r,t,e)=>t in r?Ri(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,en=(r,t,e)=>(Gi(r,typeof t!="symbol"?t+"":t,e),e);const _r=class Cr extends wt{constructor(...t){let e=t[0]??{};typeof e=="number"&&($t("6.0.0","AsciiFilter constructor params are now options object. See params: { size, color, replaceColor }"),e={size:e});const n=e?.color&&e.replaceColor!==!1;e={...Cr.DEFAULT_OPTIONS,...e};const s=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:Di,entryPoint:"mainFragment"}}),o=Ct.from({vertex:Wt,fragment:Ei,name:"ascii-filter"});super({gpuProgram:s,glProgram:o,resources:{asciiUniforms:{uSize:{value:e.size,type:"f32"},uColor:{value:new Float32Array(3),type:"vec3<f32>"},uReplaceColor:{value:Number(n),type:"f32"}}}}),en(this,"uniforms"),en(this,"_color"),this.uniforms=this.resources.asciiUniforms.uniforms,this._color=new kt,this.color=e.color??16777215}get size(){return this.uniforms.uSize}set size(t){this.uniforms.uSize=t}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,s]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=s}get replaceColor(){return this.uniforms.uReplaceColor>.5}set replaceColor(t){this.uniforms.uReplaceColor=t?1:0}};en(_r,"DEFAULT_OPTIONS",{size:8,color:16777215,replaceColor:!1});let Ui=_r;var Ni=`precision highp float;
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
`,Li=`struct BulgePinchUniforms {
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
}`,$i=Object.defineProperty,Hi=(r,t,e)=>t in r?$i(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Tr=(r,t,e)=>(Hi(r,typeof t!="symbol"?t+"":t,e),e);const Ar=class Fr extends wt{constructor(t){t={...Fr.DEFAULT_OPTIONS,...t};const e=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:Li,entryPoint:"mainFragment"}}),n=Ct.from({vertex:Wt,fragment:Ni,name:"bulge-pinch-filter"});super({gpuProgram:e,glProgram:n,resources:{bulgePinchUniforms:{uDimensions:{value:[0,0],type:"vec2<f32>"},uCenter:{value:{x:0,y:0},type:"vec2<f32>"},uRadius:{value:t.radius,type:"f32"},uStrength:{value:t.strength,type:"f32"}}}}),Tr(this,"uniforms"),this.uniforms=this.resources.bulgePinchUniforms.uniforms,Object.assign(this,t)}apply(t,e,n,s){this.uniforms.uDimensions[0]=e.frame.width,this.uniforms.uDimensions[1]=e.frame.height,t.applyFilter(this,e,n,s)}get center(){return this.uniforms.uCenter}set center(t){typeof t=="number"&&(t={x:t,y:t}),Array.isArray(t)&&(t={x:t[0],y:t[1]}),this.uniforms.uCenter=t}get centerX(){return this.uniforms.uCenter.x}set centerX(t){this.uniforms.uCenter.x=t}get centerY(){return this.uniforms.uCenter.y}set centerY(t){this.uniforms.uCenter.y=t}get radius(){return this.uniforms.uRadius}set radius(t){this.uniforms.uRadius=t}get strength(){return this.uniforms.uStrength}set strength(t){this.uniforms.uStrength=t}};Tr(Ar,"DEFAULT_OPTIONS",{center:{x:.5,y:.5},radius:100,strength:1});let Vi=Ar;var qi=`in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec3 uColor;
uniform float uAlpha;

void main(void) {
    vec4 c = texture(uTexture, vTextureCoord);
    finalColor = vec4(mix(c.rgb, uColor * c.a, uAlpha), c.a);
}`,Ki=`struct ColorOverlayUniforms {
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
`,Yi=Object.defineProperty,ji=(r,t,e)=>t in r?Yi(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,nn=(r,t,e)=>(ji(r,typeof t!="symbol"?t+"":t,e),e);const zr=class Ir extends wt{constructor(...t){let e=t[0]??{};(typeof e=="number"||Array.isArray(e)||e instanceof Float32Array)&&($t("6.0.0","ColorOverlayFilter constructor params are now options object. See params: { color, alpha }"),e={color:e},t[1]!==void 0&&(e.alpha=t[1])),e={...Ir.DEFAULT_OPTIONS,...e};const n=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:Ki,entryPoint:"mainFragment"}}),s=Ct.from({vertex:Wt,fragment:qi,name:"color-overlay-filter"});super({gpuProgram:n,glProgram:s,resources:{colorOverlayUniforms:{uColor:{value:new Float32Array(3),type:"vec3<f32>"},uAlpha:{value:e.alpha,type:"f32"}}}}),nn(this,"uniforms"),nn(this,"_color"),this.uniforms=this.resources.colorOverlayUniforms.uniforms,this._color=new kt,this.color=e.color??0}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,s]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=s}get alpha(){return this.uniforms.uAlpha}set alpha(t){this.uniforms.uAlpha=t}};nn(zr,"DEFAULT_OPTIONS",{color:0,alpha:1});let Xi=zr;var Qi=`in vec2 vTextureCoord;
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
`,Ji=`@group(0) @binding(1) var uTexture: texture_2d<f32>; 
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
}`;class Zi extends wt{constructor(){const t=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:Ji,entryPoint:"mainFragment"}}),e=Ct.from({vertex:Wt,fragment:Qi,name:"cross-hatch-filter"});super({gpuProgram:t,glProgram:e,resources:{}})}}var Pi=`precision highp float;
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
`,to=`struct GlowUniforms {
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

const PI: f32 = 3.14159265358979323846264;`,eo=Object.defineProperty,no=(r,t,e)=>t in r?eo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,rn=(r,t,e)=>(no(r,typeof t!="symbol"?t+"":t,e),e);const Or=class Wr extends wt{constructor(t){t={...Wr.DEFAULT_OPTIONS,...t};const e=t.distance??10,n=t.quality??.1,s=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:to,entryPoint:"mainFragment"}}),o=Ct.from({vertex:Wt,fragment:Pi.replace(/__ANGLE_STEP_SIZE__/gi,`${(1/n/e).toFixed(7)}`).replace(/__DIST__/gi,`${e.toFixed(0)}.0`),name:"glow-filter"});super({gpuProgram:s,glProgram:o,resources:{glowUniforms:{uDistance:{value:e,type:"f32"},uStrength:{value:[t.innerStrength,t.outerStrength],type:"vec2<f32>"},uColor:{value:new Float32Array(3),type:"vec3<f32>"},uAlpha:{value:t.alpha,type:"f32"},uQuality:{value:n,type:"f32"},uKnockout:{value:t?.knockout??!1?1:0,type:"f32"}}},padding:e}),rn(this,"uniforms"),rn(this,"_color"),this.uniforms=this.resources.glowUniforms.uniforms,this._color=new kt,this.color=t.color??16777215}get distance(){return this.uniforms.uDistance}set distance(t){this.uniforms.uDistance=this.padding=t}get innerStrength(){return this.uniforms.uStrength[0]}set innerStrength(t){this.uniforms.uStrength[0]=t}get outerStrength(){return this.uniforms.uStrength[1]}set outerStrength(t){this.uniforms.uStrength[1]=t}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,s]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=s}get alpha(){return this.uniforms.uAlpha}set alpha(t){this.uniforms.uAlpha=t}get quality(){return this.uniforms.uQuality}set quality(t){this.uniforms.uQuality=t}get knockout(){return this.uniforms.uKnockout===1}set knockout(t){this.uniforms.uKnockout=t?1:0}};rn(Or,"DEFAULT_OPTIONS",{distance:10,outerStrength:4,innerStrength:0,color:16777215,alpha:1,quality:.1,knockout:!1});let Gn=Or;var ro=`precision highp float;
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
`,so=`struct ReflectionUniforms {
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
}`,io=Object.defineProperty,oo=(r,t,e)=>t in r?io(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,sn=(r,t,e)=>(oo(r,typeof t!="symbol"?t+"":t,e),e);const Br=class Er extends wt{constructor(t){t={...Er.DEFAULT_OPTIONS,...t};const e=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:so,entryPoint:"mainFragment"}}),n=Ct.from({vertex:Wt,fragment:ro,name:"reflection-filter"});super({gpuProgram:e,glProgram:n,resources:{reflectionUniforms:{uMirror:{value:t.mirror?1:0,type:"f32"},uBoundary:{value:t.boundary,type:"f32"},uAmplitude:{value:t.amplitude,type:"vec2<f32>"},uWavelength:{value:t.waveLength,type:"vec2<f32>"},uAlpha:{value:t.alpha,type:"vec2<f32>"},uTime:{value:t.time,type:"f32"},uDimensions:{value:new Float32Array(2),type:"vec2<f32>"}}}}),sn(this,"uniforms"),sn(this,"time",0),this.uniforms=this.resources.reflectionUniforms.uniforms,Object.assign(this,t)}apply(t,e,n,s){this.uniforms.uDimensions[0]=e.frame.width,this.uniforms.uDimensions[1]=e.frame.height,this.uniforms.uTime=this.time,t.applyFilter(this,e,n,s)}get mirror(){return this.uniforms.uMirror>.5}set mirror(t){this.uniforms.uMirror=t?1:0}get boundary(){return this.uniforms.uBoundary}set boundary(t){this.uniforms.uBoundary=t}get amplitude(){return Array.from(this.uniforms.uAmplitude)}set amplitude(t){this.uniforms.uAmplitude[0]=t[0],this.uniforms.uAmplitude[1]=t[1]}get amplitudeStart(){return this.uniforms.uAmplitude[0]}set amplitudeStart(t){this.uniforms.uAmplitude[0]=t}get amplitudeEnd(){return this.uniforms.uAmplitude[1]}set amplitudeEnd(t){this.uniforms.uAmplitude[1]=t}get waveLength(){return Array.from(this.uniforms.uWavelength)}set waveLength(t){this.uniforms.uWavelength[0]=t[0],this.uniforms.uWavelength[1]=t[1]}get wavelengthStart(){return this.uniforms.uWavelength[0]}set wavelengthStart(t){this.uniforms.uWavelength[0]=t}get wavelengthEnd(){return this.uniforms.uWavelength[1]}set wavelengthEnd(t){this.uniforms.uWavelength[1]=t}get alpha(){return Array.from(this.uniforms.uAlpha)}set alpha(t){this.uniforms.uAlpha[0]=t[0],this.uniforms.uAlpha[1]=t[1]}get alphaStart(){return this.uniforms.uAlpha[0]}set alphaStart(t){this.uniforms.uAlpha[0]=t}get alphaEnd(){return this.uniforms.uAlpha[1]}set alphaEnd(t){this.uniforms.uAlpha[1]=t}};sn(Br,"DEFAULT_OPTIONS",{mirror:!0,boundary:.5,amplitude:[0,20],waveLength:[30,100],alpha:[1,1],time:0});let ao=Br;var lo=`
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
`,co=`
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
`,uo=Object.defineProperty,ho=(r,t,e)=>t in r?uo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,on=(r,t,e)=>(ho(r,typeof t!="symbol"?t+"":t,e),e);const Dr=class Rr extends wt{constructor(...t){let e=t[0]??{};(Array.isArray(e)||"x"in e&&"y"in e)&&($t("6.0.0","ShockwaveFilter constructor params are now options object. See params: { center, speed, amplitude, wavelength, brightness, radius, time }"),e={center:e,...t[1]},t[2]!==void 0&&(e.time=t[2])),e={...Rr.DEFAULT_OPTIONS,...e};const n=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:co,entryPoint:"mainFragment"}}),s=Ct.from({vertex:Wt,fragment:lo,name:"shockwave-filter"});super({gpuProgram:n,glProgram:s,resources:{shockwaveUniforms:{uTime:{value:e.time,type:"f32"},uCenter:{value:e.center,type:"vec2<f32>"},uSpeed:{value:e.speed,type:"f32"},uWave:{value:new Float32Array(4),type:"vec4<f32>"}}}}),on(this,"uniforms"),on(this,"time"),this.time=0,this.uniforms=this.resources.shockwaveUniforms.uniforms,Object.assign(this,e)}apply(t,e,n,s){this.uniforms.uTime=this.time,t.applyFilter(this,e,n,s)}get center(){return this.uniforms.uCenter}set center(t){Array.isArray(t)&&(t={x:t[0],y:t[1]}),this.uniforms.uCenter=t}get centerX(){return this.uniforms.uCenter.x}set centerX(t){this.uniforms.uCenter.x=t}get centerY(){return this.uniforms.uCenter.y}set centerY(t){this.uniforms.uCenter.y=t}get speed(){return this.uniforms.uSpeed}set speed(t){this.uniforms.uSpeed=t}get amplitude(){return this.uniforms.uWave[0]}set amplitude(t){this.uniforms.uWave[0]=t}get wavelength(){return this.uniforms.uWave[1]}set wavelength(t){this.uniforms.uWave[1]=t}get brightness(){return this.uniforms.uWave[2]}set brightness(t){this.uniforms.uWave[2]=t}get radius(){return this.uniforms.uWave[3]}set radius(t){this.uniforms.uWave[3]=t}};on(Dr,"DEFAULT_OPTIONS",{center:{x:0,y:0},speed:500,amplitude:30,wavelength:160,brightness:1,radius:-1});let an=Dr;var fo=`precision highp float;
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
`,po=`struct TiltShiftUniforms {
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
}`,go=Object.defineProperty,mo=(r,t,e)=>t in r?go(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,ln=(r,t,e)=>(mo(r,typeof t!="symbol"?t+"":t,e),e);const Gr=class Ur extends wt{constructor(t){const{width:e,height:n}=Ps.defaultOptions;t={...Ur.DEFAULT_OPTIONS,start:{x:0,y:n/2},end:{x:e,y:n/2},...t};const s=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:po,entryPoint:"mainFragment"}}),o=Ct.from({vertex:Wt,fragment:fo,name:"tilt-shift-axis-filter"});super({gpuProgram:s,glProgram:o,resources:{tiltShiftUniforms:{uBlur:{value:new Float32Array([t.blur,t.gradientBlur]),type:"vec2<f32>"},uStart:{value:t.start,type:"vec2<f32>"},uEnd:{value:t.end,type:"vec2<f32>"},uDelta:{value:new Float32Array([0,0]),type:"vec2<f32>"}}}}),ln(this,"uniforms"),ln(this,"_tiltAxis"),this.uniforms=this.resources.tiltShiftUniforms.uniforms,this._tiltAxis=t.axis}updateDelta(){if(this.uniforms.uDelta[0]=0,this.uniforms.uDelta[1]=0,this._tiltAxis===void 0)return;const t=this.uniforms.uEnd,e=this.uniforms.uStart,n=t.x-e.x,s=t.y-e.y,o=Math.sqrt(n*n+s*s),i=this._tiltAxis==="vertical";this.uniforms.uDelta[0]=i?-s/o:n/o,this.uniforms.uDelta[1]=i?n/o:s/o}};ln(Gr,"DEFAULT_OPTIONS",{blur:100,gradientBlur:600});let $e=Gr;var xo=Object.defineProperty,bo=(r,t,e)=>t in r?xo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,yo=(r,t,e)=>(bo(r,t+"",e),e);class vo extends $e{constructor(t){t={...$e.DEFAULT_OPTIONS,...t},super({...t,axis:"horizontal"}),yo(this,"_tiltShiftYFilter"),this._tiltShiftYFilter=new $e({...t,axis:"vertical"}),this.updateDelta(),Object.assign(this,t)}apply(t,e,n,s){const o=Pe.getSameSizeTexture(e);t.applyFilter(this,e,o,!0),t.applyFilter(this._tiltShiftYFilter,o,n,s),Pe.returnTexture(o)}updateDelta(){super.updateDelta(),this._tiltShiftYFilter.updateDelta()}get blur(){return this.uniforms.uBlur[0]}set blur(t){this.uniforms.uBlur[0]=this._tiltShiftYFilter.uniforms.uBlur[0]=t}get gradientBlur(){return this.uniforms.uBlur[1]}set gradientBlur(t){this.uniforms.uBlur[1]=this._tiltShiftYFilter.uniforms.uBlur[1]=t}get start(){return this.uniforms.uStart}set start(t){this.uniforms.uStart=this._tiltShiftYFilter.uniforms.uStart=t,this.updateDelta()}get startX(){return this.start.x}set startX(t){this.start.x=t,this.updateDelta()}get startY(){return this.start.y}set startY(t){this.start.y=t,this.updateDelta()}get end(){return this.uniforms.uEnd}set end(t){this.uniforms.uEnd=this._tiltShiftYFilter.uniforms.uEnd=t,this.updateDelta()}get endX(){return this.end.x}set endX(t){this.end.x=t,this.updateDelta()}get endY(){return this.end.y}set endY(t){this.end.y=t,this.updateDelta()}}var wo=`precision highp float;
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
`,So=`struct TwistUniforms {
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
`,Mo=Object.defineProperty,ko=(r,t,e)=>t in r?Mo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Nr=(r,t,e)=>(ko(r,typeof t!="symbol"?t+"":t,e),e);const Lr=class $r extends wt{constructor(t){t={...$r.DEFAULT_OPTIONS,...t};const e=_t.from({vertex:{source:Ot,entryPoint:"mainVertex"},fragment:{source:So,entryPoint:"mainFragment"}}),n=Ct.from({vertex:Wt,fragment:wo,name:"twist-filter"});super({gpuProgram:e,glProgram:n,resources:{twistUniforms:{uTwist:{value:[t.radius??0,t.angle??0],type:"vec2<f32>"},uOffset:{value:t.offset,type:"vec2<f32>"}}},...t}),Nr(this,"uniforms"),this.uniforms=this.resources.twistUniforms.uniforms}get radius(){return this.uniforms.uTwist[0]}set radius(t){this.uniforms.uTwist[0]=t}get angle(){return this.uniforms.uTwist[1]}set angle(t){this.uniforms.uTwist[1]=t}get offset(){return this.uniforms.uOffset}set offset(t){this.uniforms.uOffset=t}get offsetX(){return this.offset.x}set offsetX(t){this.offset.x=t}get offsetY(){return this.offset.y}set offsetY(t){this.offset.y=t}};Nr(Lr,"DEFAULT_OPTIONS",{padding:20,radius:200,angle:4,offset:{x:0,y:0}});let _o=Lr;const Co=/^[぀-ヿ㐀-鿿]{4,}$/,ht=r=>+(+r).toFixed(3);function Ne(r){const t=[],e=String(r??"");let n=0;for(const s of e.split(`
`)){for(const o of s.matchAll(/\S+/g)){const i=o[0],c=n+o.index;if(Co.test(i)){let a=0;for(const l of i)t.push({w:l,a:c+a,b:c+a+l.length}),a+=l.length}else t.push({w:i,a:c,b:c+i.length})}n+=s.length+1}return t}const Un=r=>String(r).normalize("NFKC").toLowerCase().replace(/[\p{P}\p{S}]+/gu,"");function To(r,t){const e=r.map(Un),n=t.map(Un),s=e.length,o=n.length,i=Array.from({length:s+1},()=>new Int32Array(o+1));for(let u=s-1;u>=0;u--)for(let d=o-1;d>=0;d--)i[u][d]=e[u]===n[d]?i[u+1][d+1]+1:Math.max(i[u+1][d],i[u][d+1]);const c=new Array(o).fill(-1);let a=0,l=0;for(;a<s&&l<o;)e[a]===n[l]?(c[l]=a,a++,l++):i[a+1][l]>=i[a][l+1]?a++:l++;return c}function Sl(r,t,e){const n=Lt(r),s=Lt(e);if(!Array.isArray(t)||t.length!==n.length||!s.length)return null;if(n.length===s.length)return t.map(i=>({...i}));const o=To(n,s);return o.every(i=>i>=0)?o.map(i=>({...t[i]})):null}function Ao(r,t){const e={...r,t:ht(Math.max(0,r.t+t)),end:ht(Math.max(.05,r.end+t))};return Array.isArray(r.words)&&(e.words=r.words.map(n=>({t:ht(n.t+t),...Number.isFinite(n.end)?{end:ht(n.end+t)}:{}}))),e}function Ml(r,t,e,n){const s=Ne(r.text),o=Ht(r,e,n);if(s.length<2||o.length!==s.length)return null;let i=-1,c=1/0;for(let p=1;p<o.length;p++){const b=Math.abs(o[p].t-t);b<c&&(c=b,i=p)}if(i<1)return null;const a=r.text.slice(0,s[i].a).trim(),l=r.text.slice(s[i].a).trim();if(!a||!l)return null;const u=o[i].t,d=Array.isArray(r.words)&&r.words.length===s.length,h={...r,text:a,end:ht(Math.max(r.t+.05,o[i-1].end??u))},f={...r,id:Fe("l"),text:l,t:ht(u),end:ht(Math.max(u+.05,r.end))};return delete f.stanza,delete h.words,delete f.words,d&&(h.words=r.words.slice(0,i).map(p=>({...p})),f.words=r.words.slice(i).map(p=>({...p}))),delete f.sub,[h,f]}function kl(r){if(r.length<2)return null;const t=[...r].sort((o,i)=>o.t-i.t),e={...t[0],text:t.map(o=>o.text.replace(/\n/g," ")).join(" "),end:Math.max(...t.map(o=>o.end))},n=t.map(o=>o.sub).filter(Boolean);return n.length?e.sub=n.join(" "):delete e.sub,t.every(o=>Array.isArray(o.words)&&o.words.length===Lt(o.text).length)?e.words=t.flatMap(o=>o.words.map(i=>({...i}))):delete e.words,e}function _l(r,t,e){if(t==="start"){const n=lr(e,0,r.end-.05),s={...r,t:ht(n)};if(Array.isArray(r.words)&&r.words.length){s.words=r.words.map(o=>({...o})),s.words[0].t=ht(Math.min(n,(s.words[1]?.t??r.end)-.04));for(const o of s.words)o.t<n&&(o.t=ht(n))}return s}return{...r,end:ht(Math.max(r.t+.05,e))}}function Cl(r,t){const e=r==="cue"?"t":"start",n=Math.min(...t.map(s=>s[e]));return{kind:r,t0:n,items:t.map(s=>structuredClone(s))}}function Tl(r,t,{existing:e=[]}={}){const n=t-r.t0;return r.items.map(s=>{if(r.kind==="cue")return{...Ao(s,n),id:Fe("l")};const o={...structuredClone(s),id:Fe(r.kind==="clip"?"fx":"sh"),start:ht(s.start+n),end:ht(s.end+n)};if(r.kind==="clip"){const i=a=>e.some(l=>l.track===a&&l.start<o.end&&l.end>o.start);let c=o.track;for(;i(c)&&c<7;)c++;o.track=c}return o})}const Fo=r=>{const t=Math.round(Math.max(0,r)*100),e=Math.floor(t/6e3);return String(e).padStart(2,"0")+":"+((t-e*6e3)/100).toFixed(2).padStart(5,"0")},Nn=r=>{const t=Math.round(Math.max(0,r)*1e3),e=Math.floor(t/36e5),n=Math.floor(t/6e4)%60,s=Math.floor(t/1e3)%60;return`${String(e).padStart(2,"0")}:${String(n).padStart(2,"0")}:${String(s).padStart(2,"0")},${String(t%1e3).padStart(3,"0")}`};function zo(r){const t=[],e=n=>{const s=n.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);return s?+s[1]*3600+ +s[2]*60+ +s[3]+ +("0."+s[4]):NaN};for(const n of String(r).replace(/\r/g,"").split(/\n\s*\n/)){const s=n.split(`
`).filter(Boolean),o=s.findIndex(d=>d.includes("-->"));if(o<0)continue;const[i,c]=s[o].split("-->"),a=e(i),l=e(c),u=s.slice(o+1).join(`
`).replace(/<[^>]+>/g,"").trim();if(Number.isFinite(a)&&u){const[d,...h]=u.split(`
`);t.push({t:a,end:l,text:d,sub:h.join(`
`)||void 0})}}return t}function Io(r,t){const e=String(r??"");if(/-->/.test(e)){const i=zo(e);if(i.length)return{kind:"srt",cues:i}}const n=hs(e);if(n.length)return{kind:n.some(i=>i.words)?"elrc":"lrc",cues:n};const s=fs(e);if(!s.length)return{kind:"empty",cues:[]};const o=t?ds(s,t,{snap:!0,attack:!0}):s.map((i,c)=>2+c*3);return{kind:"text",cues:s.map((i,c)=>({t:o[c],text:i.text,stanza:i.breakBefore}))}}function Al(r,t={}){return[...[t.title&&`[ti:${t.title}]`,t.artist&&`[ar:${t.artist}]`,t.album&&`[al:${t.album}]`].filter(Boolean),...r.map(n=>"["+Fo(n.t)+"] "+n.text.replace(/\n/g," "))].join(`
`)}function Fl(r,t){return us(r,r.map((e,n)=>Ht(e,r[n+1],t)))}function zl(r){return r.map((t,e)=>`${e+1}
${Nn(t.t)} --> ${Nn(Math.max(t.t+.3,t.end??t.t+3))}
${t.text}${t.sub?`
`+t.sub:""}
`).join(`
`)}function Il(r){return r.map((t,e)=>(t.stanza&&e?`
`:"")+t.text).join(`
`)}const mn="vortex-lyric-sync",Hr=1,rt=r=>+(+r).toFixed(3),J=Number.isFinite;function ne(r,t="s"){if(typeof r=="number")return J(r)?t==="ms"?r/1e3:r:NaN;if(typeof r!="string")return NaN;const e=r.trim();let n=e.match(/^(-?\d+(?:\.\d+)?)\s*ms$/i);return n?+n[1]/1e3:(n=e.match(/^(-?\d+(?:\.\d+)?)\s*s?$/i),n?t==="ms"&&!/s$/i.test(e)?+n[1]/1e3:+n[1]:(n=e.match(/^(?:(\d+):)?(\d+):(\d+(?:[.,]\d+)?)$/),n?+(n[1]||0)*3600+ +n[2]*60+Number(n[3].replace(",",".")):NaN))}const Oo=[[/pre[-\s]?chorus|pre[-\s]?hook|build/i,"pre"],[/post[-\s]?chorus|chorus|hook|refrain|사비|후렴|サビ/i,"chorus"],[/verse|벌스|절|aメロ|bメロ|メロ/i,"verse"],[/bridge|브리지|middle\s?8|cメロ/i,"bridge"],[/drop/i,"drop"],[/intro|인트로|イントロ/i,"intro"],[/outro|ending|coda|아웃로|アウトロ/i,"outro"],[/break|interlude|instrumental|solo|간주|間奏/i,"break"]];function Vr(r){const t=String(r??"");for(const[e,n]of Oo)if(e.test(t))return n;return"verse"}function xn(r,t){const e=Ne(r);if(!e.length||!t?.length)return null;const n=p=>String(p??"").replace(/\s+/g,""),s=n(r),o=t.map(p=>n(p.text)).join("");if(!s.length||Ln(s)!==Ln(o))return null;const i=[];let c=0;for(const p of t){const b=[...n(p.text)].length;i.push({a:c,b:c+b,t:p.t,end:p.end}),c+=b}const a=(p,b)=>{for(const m of i)if(p>=m.a&&p<m.b||b==="end"&&p===m.b){const x=Math.max(1,m.b-m.a),g=J(m.end)?m.end:m.t;return m.t+(g-m.t)*(p-m.a)/x}return NaN};let l=0;const u=[],d=[...r];let h=0;for(let p=0;p<d.length;p++)u[l]=h,/\s/.test(d[p])||h++,l+=d[p].length;u[l]=h;const f=e.map(p=>{const b=u[p.a]??0,m=u[p.b]??b;return{t:a(b,"start"),end:a(m,"end")}});if(f.some(p=>!J(p.t)))return null;for(let p=0;p<f.length;p++)(!J(f[p].end)||f[p].end<=f[p].t)&&(f[p].end=f[p+1]?.t??f[p].t+.3),f[p]={t:rt(f[p].t),end:rt(Math.max(f[p].t+.01,f[p].end))};return f}const Ln=r=>r.normalize("NFKC").toLowerCase();function Wo(r,t,e){const n=h=>ne(h,t);let s=Array.isArray(r.words??r.syllables)?(r.words??r.syllables).map(h=>typeof h=="string"?{text:h}:{text:h.text??h.word??h.w??h.syllable??"",t:n(h.start??h.t??h.begin??h.time),end:n(h.end??h.stop)}).filter(h=>String(h.text).trim()&&J(h.t)):null,o=typeof r.text=="string"?r.text:typeof r.line=="string"?r.line:typeof r.lyric=="string"?r.lyric:null;if(o===null&&s?.length&&(o=Bo(s.map(h=>h.text))),o=String(o??"").trim(),!o)return null;let i=n(r.start??r.t??r.begin??r.time),c=n(r.end??r.stop);if(!J(i)&&s?.length&&(i=s[0].t),!J(i))return null;if(!J(c)&&s?.length){const h=s.at(-1);c=J(h.end)?h.end:NaN}const a={t:rt(i),text:o};J(c)&&c>i&&(a.end=rt(c)),r.id!==void 0&&r.id!==null&&String(r.id)&&(a.id=String(r.id));const l=r.sub??r.translation??r.romanization??r.romaji;typeof l=="string"&&l.trim()&&(a.sub=l.trim());const u=String(r.role??r.type??r.vocal??"").toLowerCase();(r.background===!0||r.bg===!0||/^(bg|background|backing|x-bg|adlib|ad-lib|chorus-bg)$/.test(u))&&(a.role="bg");const d=String(r.singer??r.agent??r.voice??"");if(/^(2|v2|b|second|duet)$/i.test(d)&&(a.singer="2"),(r.stanza===!0||r.stanzaBreak===!0||r.breakBefore===!0||r.newStanza===!0)&&(a.stanza=!0),J(Number(r.confidence??r.conf??r.score))&&(a.conf=lr(Number(r.confidence??r.conf??r.score))),s?.length&&r.wordsEstimated!==!0){const h=xn(o,s);h?a.words=h:e(`단어가 가사와 맞지 않아 줄 시간만 사용: "${o.slice(0,24)}"`)}return a}function Bo(r){let t="";for(const e of r){const n=String(e);if(!t){t=n.trim();continue}if(/\s$/.test(t)||/^\s/.test(n)){t+=n;continue}const s=/[぀-ヿ㐀-鿿]$/.test(t)&&/^[぀-ヿ㐀-鿿]/.test(n.trim());t+=(s?"":" ")+n.trim()}return t.replace(/\s+/g," ").trim()}function Eo(r){const t=[],e=h=>{t.length<12&&t.push(h)},n=r.timeUnit==="ms"||r.unit==="ms"?"ms":"s";let s=[];Array.isArray(r)?s=r:Array.isArray(r.stanzas)?r.stanzas.forEach(h=>{(Array.isArray(h)?h:h.lines??[]).forEach((f,p)=>s.push(p===0?{...f,stanza:!0}:f))}):s=r.lines??r.lyrics??r.segments??r.cues??[],Array.isArray(s)||(s=[]);const o=[];let i=!1;for(const h of s){if(h===null||h==="")continue;if(typeof h=="string"){if(!h.trim()){i=!0;continue}e("시간 없는 줄은 건너뜀: "+h.slice(0,24));continue}if(h.blank===!0||h.break===!0){i=!0;continue}const f=Wo(h,n,e);if(!f){(h.text||h.words)&&e("시작 시간이 없는 줄은 건너뜀");continue}i&&o.length&&(f.stanza=!0),i=!1,o.push(f)}const c=r.song??r.meta??r.metadata??{},a=(Array.isArray(r.sections??r.structure??r.parts)?r.sections??r.structure??r.parts:[]).map(h=>{const f=h.kind??h.type??h.name??h.label??"",p=ne(h.start??h.t??h.begin,n);return J(p)?{start:rt(p),end:J(ne(h.end,n))?rt(ne(h.end,n)):void 0,kind:Vr(f),label:String(h.label??h.name??"").slice(0,40)}:null}).filter(Boolean),l=Number(c.bpm??r.bpm),u=ne(c.beatOffset??c.firstBeat??r.beatOffset??r.firstBeat,n);return{kind:r.format===mn?"vls":Array.isArray(r.segments)?"whisper":"json",cues:o,sections:a,tempo:J(l)&&l>=30&&l<=300?{bpm:l,beatOffset:J(u)?u:void 0}:null,meta:qr(c),warnings:t}}function qr(r){const t={};for(const e of["title","artist","album","feat","year"])typeof r?.[e]=="string"&&r[e].trim()&&(t[e]=r[e].trim());return t}function Do(r){const t={tag:"#root",attrs:{},kids:[]},e=[t],n=/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;let s;const o=i=>i.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/gi,(c,a)=>({lt:"<",gt:">",amp:"&",quot:'"',apos:"'"})[a.toLowerCase()]??String.fromCodePoint(a[1].toLowerCase()==="x"?parseInt(a.slice(2),16):parseInt(a.slice(1),10)));for(;s=n.exec(r);){const i=e.at(-1);if(s[1]!==void 0)i.kids.push(s[1]);else if(s[2]){for(let c=e.length-1;c>0;c--)if(e[c].tag===s[2]){e.length=c;break}}else if(s[3]){const c={};for(const l of s[4].matchAll(/([\w:.-]+)\s*=\s*("([^"]*)"|'([^']*)')/g))c[l[1]]=o(l[3]??l[4]??"");const a={tag:s[3],attrs:c,kids:[]};i.kids.push(a),s[5]||e.push(a)}else s[6]!==void 0&&i.kids.push(o(s[6]))}return t}const Ce=r=>r.includes(":")?r.split(":").pop():r,ct=(r,t)=>{for(const[e,n]of Object.entries(r.attrs))if(Ce(e)===t)return n},fe=r=>typeof r=="string"?r:r.kids.map(fe).join("");function Ro(r,t){if(r===void 0)return NaN;const e=String(r).trim();let n=e.match(/^(\d+(?:\.\d+)?)(h|m|s|ms|t)$/);if(n){const s=+n[1];return{h:s*3600,m:s*60,s,ms:s/1e3,t:s/t}[n[2]]}return ne(e)}function Go(r){const t=Do(String(r)),e=[],n=(function d(h){if(typeof h!="string"&&Ce(h.tag)==="tt")return h;for(const f of h.kids??[])if(typeof f!="string"){const p=d(f);if(p)return p}return null})(t);if(!n)throw Error("TTML <tt> 요소가 없습니다.");const s=Number(ct(n,"tickRate"))||1,o=d=>Ro(d,s),i=[];(function d(h){for(const f of h.kids)typeof f!="string"&&(Ce(f.tag)==="agent"&&i.push(ct(f,"id")),d(f))})(n);const c=[],a=[];let l="";(function d(h,f){for(const p of h.kids){if(typeof p=="string")continue;const b=Ce(p.tag);if(b==="title"&&!l&&(l=fe(p).trim()),b==="div"&&f){const m=ct(p,"song-part")??ct(p,"songPart"),x=o(ct(p,"begin")),g=o(ct(p,"end"));m&&J(x)&&a.push({start:rt(x),end:J(g)?rt(g):void 0,kind:Vr(m),label:m});const S=c.length;d(p,!0),c.length>S&&S>0&&(c[S].stanza=!0);continue}if(b==="p"&&f){u(p);continue}d(p,f||b==="body")}})(n,!1);function u(d){const h=ct(d,"agent"),f=h&&i.length>1&&h!==i[0]?"2":void 0,p=[],b=[];let m="";const x=(v,y)=>{for(const k of v.kids){if(typeof k=="string"){y.length&&/^\s/.test(k)&&y.push({space:!0});continue}const M=ct(k,"role");if(M==="x-bg"){const C=[];x(k,C),b.push({ws:C,b:o(ct(k,"begin")),e:o(ct(k,"end"))});continue}if(M==="x-translation"||M==="x-roman"){m=(m?m+" ":"")+fe(k).trim();continue}const w=o(ct(k,"begin"));if(J(w)&&!k.kids.some(C=>typeof C!="string")){y.push({text:fe(k),t:w,end:o(ct(k,"end"))});continue}x(k,y)}};x(d,p);const g=(v,y,k,M)=>{const w=[];let C=!1;for(const z of v){if(z.space){C=!0;continue}w.push({...z,text:(C&&w.length?" ":"")+z.text}),C=!1}const _=w.map(z=>({...z,text:z.text.replace(/^\s+/,"")}));let T=w.length?w.map(z=>z.text).join("").replace(/\s+/g," ").trim():fe(d).trim();T=T.replace(/^\((.*)\)$/,"$1");const F=J(y)?y:_[0]?.t;if(!T||!J(F))return null;const A={t:rt(F),text:T,...M};if(J(k)&&k>F&&(A.end=rt(k)),_.length){const z=xn(T,_.map(O=>({...O,text:O.text.replace(/[()]/g,"")})));z&&(A.words=z)}return A},S=g(p,o(ct(d,"begin")),o(ct(d,"end")),{...f?{singer:f}:{},...m?{sub:m}:{}});S&&c.push(S);for(const v of b){const y=g(v.ws,v.b,v.e,{role:"bg"});y&&c.push(y)}}return c.length||e.push("TTML에서 가사 줄을 찾지 못했습니다."),{kind:"ttml",cues:c,sections:a,tempo:null,meta:l?{title:l}:{},warnings:e}}function Ol(r,t){const e=String(r??"").replace(/^﻿/,""),n=e.trim();if(/^<\?xml|^<tt[\s>]/i.test(n))return Go(n);if(/^[[{]/.test(n)){let o;try{o=JSON.parse(n)}catch(i){throw Error("JSON을 읽을 수 없습니다: "+i.message)}return o?.app==="lyric"&&o.project&&(o=o.project),o?.app==="lyric"&&Array.isArray(o.lyrics)?{kind:"project",cues:o.lyrics,sections:o.sections??[],tempo:{bpm:o.bpm,beatOffset:o.beatOffset},meta:qr(o.meta),warnings:[]}:Eo(o)}const s=Io(e,t);return{kind:s.kind,cues:s.cues,sections:[],tempo:null,meta:{},warnings:[]}}function Wl(r,t,{hints:e=!0,estimated:n=!0}={}){const s=r,o=s.lyrics??[],i=o.map((a,l)=>{const u=Array.isArray(a.words)&&a.words.length===Lt(a.text).length,d={id:a.id,start:rt(a.t),end:rt(a.end),text:a.text};if(u||n){const h=Ht(a,o[l+1],t);d.words=h.map(f=>({text:f.w,start:rt(f.t),end:rt(f.end)})),u||(d.wordsEstimated=!0)}return a.stanza&&l&&(d.stanza=!0),a.role==="bg"&&(d.role="bg"),a.singer==="2"&&(d.singer="2"),a.sub&&(d.sub=a.sub),J(a.conf)&&(d.confidence=a.conf),d}),c={format:mn,version:Hr,timeUnit:"s",song:{title:s.meta?.title||"",artist:s.meta?.artist||"",album:s.meta?.album||void 0,duration:rt(s.media?.duration||0),bpm:s.bpm,beatOffset:s.beatOffset,lyricOffsetMs:s.lyricOffset||0},sections:(s.sections??[]).map(a=>({start:rt(a.start),end:rt(a.end),kind:a.kind,...a.label?{label:a.label}:{}})),lines:i};return e&&t&&(c.hints=Kr(t,s)),c}function Kr(r,t){const e={note:"참고용 분석 (VORTEX 오프라인 분석). 가져오기에는 필요 없음."},n=Yr(r);if(n){const{rate:i,act:c}=n;let a=0;for(const f of c)a=Math.max(a,f);const l=a*.22,u=[];let d=-1;for(let f=0;f<=c.length;f++){const p=f<c.length&&c[f]>l;p&&d<0&&(d=f),!p&&d>=0&&((f-d)/i>.25&&u.push([rt(d/i),rt(f/i)]),d=-1)}const h=[];for(const f of u){const p=h.at(-1);p&&f[0]-p[1]<.35?p[1]=f[1]:h.push([...f])}e.vocalActivity=h}const s=t?.bpm||r.bpm,o=t?.beatOffset??r.beatOffset??0;return s&&(e.beatGrid={bpm:rt(s),firstBeat:rt(o),beatsPerBar:4}),e}const He=new WeakMap;function Yr(r){if(!r)return null;if(He.has(r))return He.get(r);let t=null;try{t=ps(r)}catch{t=null}return He.set(r,t),t}function Bl(r,t){const e=r,n=e.lyrics??[],s=f=>String(f).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),o=f=>{const p=Math.round(Math.max(0,f)*1e3),b=Math.floor(p/36e5),m=Math.floor(p/6e4)%60,x=p%6e4/1e3;return(b?b+":":"")+String(m).padStart(b?2:1,"0")+":"+x.toFixed(3).padStart(6,"0")},i=e.sections?.length?e.sections:[{start:0,end:e.media?.duration||0,kind:"verse"}],c={intro:"Intro",verse:"Verse",pre:"PreChorus",chorus:"Chorus",bridge:"Bridge",drop:"Drop",break:"Instrumental",outro:"Outro"},a=n.map((f,p)=>({c:f,i:p})).filter(f=>f.c.role!=="bg"),l=n.map((f,p)=>({c:f,i:p})).filter(f=>f.c.role==="bg"),u=(f,p)=>{const b=Ht(f,n[p+1],t),m=Ne(f.text);return b.map((x,g)=>(g&&/\s/.test(f.text.slice(m[g-1]?.b,m[g]?.a))?" ":"")+`<span begin="${o(x.t)}" end="${o(x.end)}">${s(m[g]?.w??x.w)}</span>`).join("")};let d="";for(const f of i){const p=a.filter(b=>b.c.t>=f.start-1e-6&&b.c.t<f.end-1e-6);if(p.length){d+=`  <div begin="${o(f.start)}" end="${o(f.end)}" itunes:song-part="${c[f.kind]??"Verse"}">
`;for(const{c:b,i:m}of p){const x=l.filter(g=>g.c.t<b.end&&g.c.end>b.t);d+=`   <p begin="${o(b.t)}" end="${o(b.end)}" ttm:agent="${b.singer==="2"?"v2":"v1"}">${u(b,m)}`;for(const g of x)d+=`<span ttm:role="x-bg" begin="${o(g.c.t)}" end="${o(g.c.end)}">${u(g.c,g.i)}</span>`;b.sub&&(d+=`<span ttm:role="x-translation">${s(b.sub)}</span>`),d+=`</p>
`}d+=`  </div>
`}}const h=l.filter(f=>!a.some(p=>f.c.t<p.c.end&&f.c.end>p.c.t));if(h.length){d+=`  <div>
`;for(const f of h)d+=`   <p begin="${o(f.c.t)}" end="${o(f.c.end)}" ttm:agent="v1"><span ttm:role="x-bg" begin="${o(f.c.t)}" end="${o(f.c.end)}">${u(f.c,f.i)}</span></p>
`;d+=`  </div>
`}return`<?xml version="1.0" encoding="UTF-8"?>
<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttm="http://www.w3.org/ns/ttml#metadata" xmlns:itunes="http://music.apple.com/lyric-ttml-internal" itunes:timing="Word" xml:lang="und">
 <head><metadata><ttm:title>${s(e.meta?.title||"")}</ttm:title><ttm:agent type="person" xml:id="v1"/><ttm:agent type="person" xml:id="v2"/></metadata></head>
 <body dur="${o(e.media?.duration||0)}">
${d} </body>
</tt>
`}const De=r=>String(r??"").normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,"");function El(r,t,{mode:e="replace"}={}){const n=r.lyrics??[],s=t.cues??[],o={mode:e,incoming:s.length,matched:0,unmatched:[],changed:0,maxShift:0,withWords:s.filter(c=>c.words?.length).length,bg:s.filter(c=>c.role==="bg").length,stanzas:s.filter(c=>c.stanza).length};let i;if(e==="timing"){const c=new Map(s.filter(l=>l.id).map(l=>[l.id,l])),a=Uo(n,s,c);i=n.map((l,u)=>{const d=a[u];if(!d)return o.unmatched.push(l.text),l;o.matched++;const h={...l,t:d.t,end:d.end??l.end},f=Lt(l.text).length;if(d.words?.length===f)h.words=d.words;else if(d.words?.length){const b=xn(l.text,d.words.map((m,x)=>({text:Lt(d.text)[x]??"",t:m.t,end:m.end})));b?h.words=b:delete h.words}else delete h.words;J(d.conf)&&(h.conf=d.conf);const p=Math.abs(h.t-l.t);return p>.005&&(o.changed++,o.maxShift=Math.max(o.maxShift,p)),h})}else{i=s.map(a=>({...a,id:a.id&&!n.some(l=>l.id===a.id&&l.text!==a.text)?a.id:Fe("l")})),o.matched=s.length;const c=new Map(n.map(a=>[De(a.text),a]));for(const a of i){const l=c.get(De(a.text));if(l){const u=Math.abs(l.t-a.t);u>.005&&(o.changed++,o.maxShift=Math.max(o.maxShift,u))}else o.changed++}}return{lyrics:i,sections:t.sections??[],tempo:t.tempo,meta:t.meta??{},report:o}}function Uo(r,t,e){const n=new Array(r.length).fill(null),s=new Set;r.forEach((h,f)=>{const p=e.get(h.id);p&&!s.has(p)&&(n[f]=p,s.add(p))});const o=r.map((h,f)=>({i:f,k:De(h.text)})).filter(h=>!n[h.i]),i=t.filter(h=>!s.has(h)).sort((h,f)=>h.t-f.t).map(h=>({c:h,k:De(h.text)})),c=o.length,a=i.length;if(!c||!a)return n;const l=Array.from({length:c+1},()=>new Int32Array(a+1));for(let h=c-1;h>=0;h--)for(let f=a-1;f>=0;f--)l[h][f]=o[h].k===i[f].k?l[h+1][f+1]+1:Math.max(l[h+1][f],l[h][f+1]);let u=0,d=0;for(;u<c&&d<a;)o[u].k===i[d].k?(n[o[u].i]=i[d].c,u++,d++):l[u+1][d]>=l[u][d+1]?u++:d++;return n}function Dl(r,t){const e=r.lyrics??[],n=(r.lyricOffset||0)/1e3,s=[],o=Yr(t);let i=0;if(o)for(const a of o.act)i=Math.max(i,a);const c=(a,l)=>{if(!o||!i)return null;const u=Math.max(0,Math.floor((a+n)*o.rate)),d=Math.min(o.act.length-1,Math.ceil((l+n)*o.rate));if(d<u)return 0;let h=0;for(let f=u;f<=d;f++)h+=o.act[f];return h/(d-u+1)/i};if(e.forEach((a,l)=>{const u=e[l+1],d=Ht(a,u,t),h=(p,b)=>s.push({id:a.id,t:a.t,level:p,reason:b});if(J(a.conf)&&a.conf<.6&&h("warn",`가져온 파일의 신뢰도 낮음 (${Math.round(a.conf*100)}%)`),a.role!=="bg"&&u&&u.role!=="bg"&&a.end>u.t+.25&&h("info","다음 줄과 겹침"),o&&a.role!=="bg"){const p=c(a.t,a.t+.35);p!==null&&p<.08&&c(a.t+.35,a.t+1.2)>.25&&h("warn","줄 시작이 보컬보다 이름 (시작이 무음)");const b=c(a.t,Math.min(a.end,a.t+3));b!==null&&b<.05&&h("warn","이 줄 구간에 보컬이 거의 없음")}Array.isArray(a.words)&&a.words.length===d.length&&(d.some(p=>p.end-p.t<.04)&&h("info","아주 짧은 단어 (40ms 미만)"),d.some(p=>p.end-p.t>4)&&h("info","4초 넘게 끄는 단어"))}),o&&i&&e.length){const a=[];for(const u of e)a.push([u.t+n-.3,u.end+n+.3]);a.sort((u,d)=>u[0]-d[0]);const l=Kr(t,r).vocalActivity??[];for(const[u,d]of l){let h=u;for(const[f,p]of a)if(!(p<h||f>d)){if(f>h+2.5)break;h=Math.max(h,p)}d-h>2.5&&!a.some(([f,p])=>f<d&&p>h+.1)&&s.push({t:+h.toFixed(2),level:"info",reason:`가사 없는 보컬 구간 ${(d-h).toFixed(1)}초`})}}return s.sort((a,l)=>a.t-l.t)}function Rl(r){const t=r.meta??{};return`You are a precise lyric aligner. I will give you a song audio file and its lyrics. Return ONLY a JSON document (no prose) in this exact format:

{"format":"${mn}","version":${Hr},"timeUnit":"s",
 "song":{"title":"…","artist":"…","bpm":95,"beatOffset":0.42},
 "sections":[{"start":0,"end":12.4,"kind":"intro"},{"start":12.4,"end":40.1,"kind":"verse","label":"Verse 1"}],
 "lines":[
  {"id":"<keep the id I gave you>","start":12.48,"end":15.90,"text":"first line of lyrics",
   "words":[{"text":"first","start":12.48,"end":12.90},{"text":"line","start":12.95,"end":13.40}],
   "stanza":true, "role":"bg", "singer":"2", "confidence":0.93}
 ]}

Rules:
- Times are seconds from the start of the audio file, 3 decimals. "start" = the first audible onset of the first sung syllable; "end" = when the last syllable stops sounding (not when the next line starts).
- Every line has "words" with start AND end. For Japanese/Chinese without spaces, one entry per word or per character; the concatenated word texts must equal the line text (spaces ignored).
- Keep my line ids and line text exactly when I provide them; only fix timing. Do not merge or split lines unless a line is clearly two different phrases.
- "stanza": true on the first line of each new stanza/verse block (omit otherwise).
- Background vocals / ad-libs / echoes sung over another line: a separate line with "role":"bg" and their own times.
- Duet: "singer":"2" for the second singer's lines.
- "sections": the song structure covering the whole song, kind ∈ intro, verse, pre, chorus, bridge, drop, break, outro.
- "confidence" 0–1 per line: lower it where you are unsure (we review those first).
- If you can detect the tempo, put "bpm" (the main musical pulse, not double-time) and "beatOffset" (time of a downbeat, seconds) in "song".

Song: ${[t.artist,t.title].filter(Boolean).join(" - ")||"(untitled)"} · duration ${(r.media?.duration||0).toFixed(2)} s
Current lyrics with ids and my current (possibly wrong) timing follow as JSON:
`}const et=(r,t=0,e=1)=>Math.max(t,Math.min(e,r));function No(r,t){const e=et(t*r.hz,0,r.rms.length-1),n=Math.floor(e),s=Math.min(n+1,r.rms.length-1),o=e-n,i=h=>(r[h][n]||0)*(1-o)+(r[h][s]||0)*o,c=r.spectrum[n].map((h,f)=>h*(1-o)+r.spectrum[s][f]*o);let a=0,l=0;for(let h=r.onsets.length-1;h>=0;h--){const f=r.onsets[h],p=t-f.t;if(!(p<0)){if(p>.8)break;a=Math.max(a,f.strength*Math.exp(-p/.1)),l=Math.max(l,f.bass*Math.exp(-p/.17))}}let u=0,d=0;for(const h of r.drops){const f=t-h.t;f>=0&&f<2&&(u=Math.max(u,Math.exp(-f/.48))),f<0&&f>-.7&&(d=Math.max(d,(1+f/.7)**2))}return{rms:i("rms"),bass:i("bass"),mids:i("mids"),highs:i("highs"),intensity:i("intensity"),onset:a,kick:l,drop:u,prepare:d,spectrum:c}}const me=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Lo=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];Array.from({length:37},(r,t)=>{const e=12+t;return[String(e),Lo[e%12]+(Math.floor(e/12)-1)+(e===29?" (기본)":"")]});const $o=r=>440*Math.pow(2,(r-69)/12);function jr(r,t,e){const n=me(t/Math.max(.01,e*me(r.glideTime??1,.02,1)));return Number(r.note)+(r.glide||0)*ut(r.glideEase||"sine.inOut",n)}function Xr(r,t){const e=Math.max(.001,(r.attack??5)/1e3),n=me(t/e),s=Math.exp(-t*Math.pow(r.decay??.35,1.6)*6);return n*s}const Ho=(r,t)=>{const e=1+t*9;return Math.tanh(e*r)/Math.tanh(e)};function Vo(r,t,e){const n=new Set(r.trackState?.filter(i=>i?.muted).map(i=>i.index)??[]),s=(r.clips??[]).filter(i=>i.type==="bass808"&&i.enabled&&!n.has(i.track)),o=new Float32Array(Math.ceil(t*e));if(!s.length)return o;for(const i of s){const c=Math.max(0,Math.floor(i.start*e)),a=Math.min(o.length,Math.ceil(i.end*e)),l=i.end-i.start;let u=0,d=kn(i,i.start),h=0;for(let f=c;f<a;f++){const p=f/e,b=p-i.start;(f-c&127)===0&&(d=kn(i,p),h=vs(i,p));const m=1+(d.punch??.5)*2.5*Math.exp(-b/.035),x=$o(jr(d,b,l))*m;u+=2*Math.PI*x/e,u>1e6&&(u-=2*Math.PI*Math.floor(u/(2*Math.PI)));let g=Math.sin(u)+(d.tone??.2)*.35*Math.sin(2*u+.3);g=Ho(g*(1+(d.drive??.35)),d.drive??.35),o[f]+=g*Xr(d,b)*h*(d.gain??.8)*.7}}return o}const qo=r=>r>.9?.9+.1*Math.tanh((r-.9)/.1):r<-.9?-.9+.1*Math.tanh((r+.9)/.1):r;function Gl(r,t){if(!(t.clips??[]).some(i=>i.type==="bass808"&&i.enabled))return r;const n=r.sampleRate,s=Vo(t,r.duration,n),o=new AudioBuffer({numberOfChannels:r.numberOfChannels,length:r.length,sampleRate:n});for(let i=0;i<o.numberOfChannels;i++){const c=r.getChannelData(i),a=o.getChannelData(i);for(let l=0;l<a.length;l++)a[l]=qo(c[l]+(s[l]||0))}return o}function Ko(r){const t=[];let e=0;for(const n of r){if(n.clip.type!=="bass808")continue;const s=n.params,o=n.clip.end-n.clip.start,i=n.local,c=Xr(s,i)*n.mix*(s.gain??.8),a=jr(s,i,o),l=me(i/Math.max(.01,o)),u=s.sweep==="ltr"?l:s.sweep==="rtl"?1-l:s.sweep==="center"?.5:s.sweep==="still"?s.pos??.5:me((a-20)/40),d=s.sweep==="center"?(s.width??.12)*(1+l*4):s.width??.12;t.push({pos:u,width:d,amp:c*(s.visual??1)}),e+=c*(s.react??.6)}return{list:t,push:e}}function bn(r,t){let e=0;for(const n of r)e+=n.amp*Math.exp(-(((t-n.pos)/n.width)**2));return e}const yn={fidelity:"Reference Fidelity V3",world:"Shared Camera Flow",punch:"Kick Optical Punch",silhouette:"Black Spectrum Rebuild"};function cn(r,t){let e=0,n=r.length;for(;e<n;){const s=e+n>>>1;r[s].t<=t?e=s+1:n=s}return r[e-1]}function Qr(r,t,e=!1){const n=cn(r,t),s=n?t-n.t:10,o=(n?.strength??0)*(e&&(n?.confidence??0)<.7?.28:1),i=(c,a,l)=>o*Math.min(s/c,1)*Math.exp(-Math.max(0,s-c-a)/l);return{motion:i(.011,.015,.085),light:i(.009,.012,.053),blur:i(.008,.012,.018),age:s}}const Yo={height:["전체 높이",0,3,.05,1],bass:["저역 덩어리",0,3,.05,1],kick:["킥 펀치",0,3,.05,1],detail:["주파수 디테일",0,3,.05,1],release:["릴리스 · ms",30,500,1,119],lobe:["능선 폭",.08,.7,.01,.23],curve:["둥근 정도",.6,1,.01,.86],points:["포인트 수",24,120,1,60]},$n={"연결된 둥근 능선 (기본)":{},"헤비 베이스 능선":{bass:1.75,kick:1.35,height:1.12,lobe:.31,release:150},"부드러운 능선":{release:230,curve:.96,points:44,detail:.7,kick:.8},"공격적 능선":{kick:1.9,release:70,detail:1.35,points:72,curve:.8},"와이드 능선":{lobe:.46,points:52,bass:1.2},"미니멀 능선":{height:.6,detail:.55,bass:.8,kick:.8}};function Jr(r={}){const t=r?.preset==="연결된 둥근 능선 (V3 기본)"?"연결된 둥근 능선 (기본)":r?.preset,e=Object.hasOwn($n,t)?t:"연결된 둥근 능선 (기본)",n={preset:e};for(const[s,[,o,i,,c]]of Object.entries(Yo)){const a=Number.isFinite(r?.[s])?r[s]:$n[e][s]??c;n[s]=Math.max(o,Math.min(i,a))}return n.points=Math.round(n.points),n}const Hn=new WeakMap;function jo(r,t,e=119){let n=Hn.get(r.spectrum);n||(n=new Map,Hn.set(r.spectrum,n));const s=Math.round(e);let o=n.get(s);const i=r.spectrum[0].length,c=r.spectrum.length;if(!o){o=new Float32Array(c*i);const d=Math.exp(-1/(r.hz*s/1e3));for(let h=0;h<c;h++)for(let f=0;f<i;f++)o[h*i+f]=Math.max(r.spectrum[h][f],h?o[(h-1)*i+f]*d:0);n.set(s,o),n.size>6&&n.delete(n.keys().next().value)}const a=et(t*r.hz,0,c-1),l=Math.floor(a),u=Math.min(l+1,c-1);return d=>o[l*i+d]+(a-l)*(o[u*i+d]-o[l*i+d])}function Xo(r,t,e,n,s,o,i=Jr(),c=197639){const a=s.geometry,l=jo(t,e,i.release),u=s.mass*i.height;if(!u)return;const d=i.points,h=750/d,f=c,p=i.lobe;r.roundRect(-378,-378,756,756,7).fill(f);for(let b=0;b<4;b++){const m=(g,S)=>b===0?[g,-373-S]:b===1?[373+S,g]:b===2?[-g,373+S]:[-373-S,-g],x=Array.from({length:d},(g,S)=>{const v=(S+.5)/d,y=b%2===0?v:1-v,k=Math.round(2+Math.abs(Math.sin((y+.045*b)*Math.PI*1.45))*49),M=.5*l(k)+.3*l(Math.max(0,k-3))+.2*l(Math.min(60,k+3)),w=Math.exp(-(((v-(.26+.12*(b%3)))/p)**2)),C=Math.pow(Math.sin(Math.PI*v),.64),_=n.bassSweep?.length?bn(n.bassSweep,b===0||b===1?v:1-v)*95:0;return 3+u*C*(Math.pow(M,2.1)*(20+87*w)*i.detail+w*(34*n.bass*i.bass+41*o.motion*i.kick)+(n.perimeterAccent||0)*M*5+_)});if(a!=="bars"){r.moveTo(...m(-375,0));let g=m(-375,2);for(let S=0;S<d;S++){const v=a==="ridge"?1:i.curve,y=m(-375+(S+.5)*h,x[S]*v);r.quadraticCurveTo(...g,(g[0]+y[0])/2,(g[1]+y[1])/2),g=y}r.quadraticCurveTo(...g,...m(375,2)).lineTo(...m(375,0)).closePath().fill(f)}if(a!=="ridge")for(let g=0;g<d;g++){const S=m(-375+(g+.5)*h,0),v=m(-375+(g+.5)*h,x[g]);r.moveTo(...S).lineTo(...v),r.stroke({width:(a==="bars"?8:11)*60/d,cap:"round",color:f})}}}function Qo(r,t,e,n,s,o){const i=Object.hasOwn(yn,e.look),c=r.world,a=(v,y)=>i&&(e.look==="fidelity"||e.look===y)?e[v]:0,l=e.reduced?.14:1,u=a("worldGain","world")*l,d=a("impactGain","punch")*l,h=a("optics","punch")*l,f=Qr(o,t-(e.autoSync&&e.syncOffset||0)/1e3,e.autoSync),p=.58+.42*s.intensity,b=t*.67,m=(Math.sin(b)*17+Math.sin(b*.47+.4)*8)*p,x=(Math.cos(b*.77)*13+Math.sin(b*1.31)*6)*p,g=s.drop,S=s.prepare;if(c.position.set(730+m*u+d*(f.motion*5+g*8),535+x*u-f.motion*4*d),c.rotation=u*(Math.sin(b*.91)*.012+Math.sin(b*.39)*.004)+d*f.motion*.006,c.scale.set(1+u*(Math.sin(b*.48)*.008+s.bass*.008-S*.009)+d*(f.motion*.026+g*.017)),r.bloom.brightness=1+h*f.light*.24,r.bloom.bloomScale+=h*f.light*.65,r.smear.enabled=h*f.blur>.012,r.smear.enabled&&(r.smear.strength=Math.max(.01,h*f.blur*3.3)),i){const v=h*(f.light*1.9+g*1.6);r.rgb.red={x:v,y:v*.22},r.rgb.blue={x:-v,y:0},r.light.alpha+=h*f.light*.26,r.background.tint=16777215-(Math.round((1-Math.min(1,f.light*h))*.09*255*e.grade)<<16)}else r.background.tint=16777215;return f}const Ul={...yn,original:"Original",abyss:"Abyss Flow",crystal:"Crystalline Bloom",impact:"Impact Distortion",hybrid:"Hybrid"},Jo={abyss:[1,0,0],crystal:[0,1,0],impact:[0,0,1],hybrid:[.77,.55,.8]},Zo=`
in vec2 aPosition;
out highp vec2 uv;
uniform highp vec4 uOutputFrame, uOutputTexture;
void main(){
    uv = aPosition;
    vec2 pos = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    gl_Position = vec4(pos.x * 2. / uOutputTexture.x - 1.,
        pos.y * 2. * uOutputTexture.z / uOutputTexture.y - uOutputTexture.z, 0., 1.);
}`,Po=`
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
}`;function Vn(r){const t=document.createElement("canvas");t.width=t.height=128;const e=t.getContext("2d");if(r==="bokeh"){const n=e.createRadialGradient(64,64,1,64,64,61);for(const[s,o]of[[0,"#9dd9ff40"],[.67,"#bceaff32"],[.79,"#cbdeff65"],[.89,"#a3ceff34"],[1,"#64aeff00"]])n.addColorStop(s,o);e.fillStyle=n,e.fillRect(0,0,128,128)}else{const n=(s,o)=>{e.beginPath(),e.moveTo(...s[0]);for(const i of s.slice(1))e.lineTo(...i);e.closePath(),e.fillStyle=o,e.fill()};n([[62,7],[85,66],[57,114],[47,62]],"#68adcf"),n([[62,7],[64,66],[47,62]],"#f2fdff"),n([[62,7],[85,66],[64,66]],"#bedef4"),n([[64,66],[85,66],[57,114]],"#365a9d"),n([[47,62],[64,66],[57,114]],"#88b4df")}return mt.from(t)}const Kt=r=>{const t=Math.sin(r*67.193+11.47)*34789.21;return t-Math.floor(t)},qn=r=>r-Math.floor(r),Kn=new WeakMap;function ta(r,t){let e=Kn.get(r.intensity);if(!e){e=new Float64Array(r.intensity.length);for(let o=1;o<e.length;o++)e[o]=e[o-1]+(.22+1.3*r.intensity[o-1])/r.hz;Kn.set(r.intensity,e)}const n=et(t*r.hz,0,e.length-1),s=Math.floor(n);return e[s]+(n-s)*((e[s+1]??e[s])-e[s])}function Yn(r,t,e=0){for(let n=r.length-1;n>=0;n--){const s=r[n];if(s.t<=t&&(s.strength??1)>=e)return{age:t-s.t,index:n}}return{age:99,index:0}}class ea{constructor(t){this.back=t,this.filter=wt.from({gl:{vertex:Zo,fragment:Po},resolution:.5,resources:{score:{uMix:{value:new Float32Array(4),type:"vec4<f32>"},uScore:{value:new Float32Array(4),type:"vec4<f32>"},uEvent:{value:new Float32Array(4),type:"vec4<f32>"},uLight:{value:new Float32Array(2),type:"vec2<f32>"},uGrade:{value:new Float32Array(4),type:"vec4<f32>"},uDark:{value:new Float32Array([.009,.024,.078]),type:"vec3<f32>"},uMid:{value:new Float32Array([.105,.39,.54]),type:"vec3<f32>"},uTint:{value:new Float32Array([.31,.71,1]),type:"vec3<f32>"}}}}),this.layer=new Q,this.textures=[Vn("bokeh"),Vn("facet")],this.motes=Array.from({length:54},(e,n)=>{const s=new K(this.textures[n%3===0?0:1]);return s.anchor.set(.5),this.layer.addChild(s),{s,z:.12+.88*Kt(n+2),x:Kt(n+250),y:Kt(n+485),phase:Kt(n+110)*6.283}}),this.accents=new V,this.layer.addChild(this.accents)}update(t,e,n,s,o){const i=Jo[e.look],c=e.cinema??1;if(this.layer.visible=!!i&&c>0,!this.layer.visible)return this.back.filters?.length&&(this.back.filters=null),{tilt:0,push:0,x:0,y:0};this.back.filters?.length||(this.back.filters=[this.filter]);const[a,l,u]=i,d=e.reduced?.14:1,h=ta(n,t)*d,{age:f}=Yn(e.autoSync&&e.sectionGain===0?[]:n.drops,t),p=Yn(e.autoSync&&n.creatorScore?s.hatEvents??n.creatorScore.hatEvents:n.onsets,t,.43),b=this.filter.resources.score.uniforms;b.uMix.set([a,l,u,c]),b.uScore.set([h,s.bass*e.bass,s.highs,s.intensity]),b.uEvent.set([Math.min(f,8),s.prepare*d,s.onset*d,s.kick*e.bass*d]),b.uLight.set([e.glow*(e.reduced?.36:1),d]);const m=v=>{const y=parseInt(String(v).slice(1),16);return[(y>>16&255)/255,(y>>8&255)/255,(y&255)/255]};o?(b.uGrade.set([o.colorize??0,0,0,0]),b.uDark.set(m(o.dark)),b.uMid.set(m(o.mid)),b.uTint.set(m(o.tint))):(b.uGrade.set([0,0,0,0]),b.uDark.set([.009,.024,.078]),b.uMid.set([.105,.39,.54]));const x=o&&o.colorize>.5?parseInt(o.tint.slice(1),16):11459327;for(let v=0;v<this.motes.length;v++){const{s:y,z:k,x:M,y:w,phase:C}=this.motes[v],_=v%3!==0,T=et((.42+s.intensity*.72-v/this.motes.length)*7);if(y.visible=e.particles&&l>0&&T>0,!y.visible)continue;y.x=qn(M+h*(.006+.021*k)+Math.sin(h*.25+C)*.023)*2160-120,y.y=qn(w-h*(.009+.027*k))*1280-100;const F=_?18+k*k*57:40+k*k*125;y.width=F*(_?.38+.57*Math.abs(Math.cos(h*.62+C)):1),y.height=F,y.rotation=C+h*(_?.38:.07);const A=Math.pow(.5+.5*Math.cos(h*2.8+C),12);y.alpha=et(c*l*T*(_?.55+.45*A*s.highs:.48+.38*k)*(e.reduced?.42:1)),y.tint=_&&A>.65?16777215:x}if(this.accents.clear(),e.particles&&p.age<.42&&l+u>0)for(let v=0;v<8;v++){const y=p.index*13+v,k=Kt(y+111)*Math.PI*2,M=405+p.age*(150+Kt(y+13)*500),w=490+Math.cos(k)*M,C=540+Math.sin(k)*M,_=(1-p.age/.42)*(3+9*Kt(y+47))*c,T=et((l+.55*u)*(.27+s.highs*.58)*e.glow*d);this.accents.moveTo(w-_,C).lineTo(w+_,C).moveTo(w,C-_*.48).lineTo(w,C+_*.48).stroke({width:1.5,color:o&&o.colorize>.5?x:13236991,alpha:T})}const g=Math.exp(-f*5.4)*u,S=c*d*e.camera;return{push:S*(.014*s.bass*e.bass+.042*g-.019*s.prepare*u),tilt:S*(.009*a*Math.sin(h*.8)+.021*g*Math.cos(f*13)),x:S*(a*9*Math.sin(h*.51)+g*18*Math.cos(f*15)),y:S*(l*5*Math.cos(h*.41)-g*12)}}destroy(){this.filter.destroy();for(const t of this.textures)t.destroy(!0)}}function na(r,t,e,n){const s=cn(t,r),o=s?r-s.t:1/0,i=s?.strength??0;function c(l,u,d){return i*Math.min(1,o/l)*Math.exp(-Math.max(0,o-l-u)/d)}function a(l){const u=cn(l,r);return u?(u.strength??1)*Math.exp(-(r-u.t)/.047):0}return{motion:c(.018,.012,.06),light:c(.012,.01,.044),blur:c(.009,.007,.018),depth:c(.025,.012,.079),accent:Math.max(a(n),.75*a(e)),age:o}}const nt=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),ft=r=>parseInt(String(r||"#ffffff").slice(1),16)||0,Xt=(r,t,e)=>{const n=(s,o)=>Math.round(s+(o-s)*e);return n(r>>16&255,t>>16&255)<<16|n(r>>8&255,t>>8&255)<<8|n(r&255,t&255)},gt=r=>{const t=Math.sin(r*127.1+311.7)*43758.5453;return t-Math.floor(t)},I=(r,t,e)=>gt(r*1.31+t*17.13+e*3.71),de=(r,t)=>Math.sin(r*1.7+t*13.1)*.5+Math.sin(r*2.9+t*7.3)*.3+Math.sin(r*5.3+t*3.7)*.2,ra=["spark_01","spark_02","spark_03","spark_04","spark_05","spark_06","spark_07","trace_01","trace_02","trace_03","trace_04","trace_05","trace_06","trace_07","smoke_01","smoke_02","smoke_03","smoke_04","smoke_05","smoke_06","smoke_07","smoke_08","smoke_09","smoke_10","flame_01","flame_02","flame_03","flame_04","flame_05","flame_06","fire_01","fire_02","flare_01","light_01","light_02","light_03","magic_01","magic_02","magic_03","magic_04","magic_05","star_01","star_02","star_03","star_04","star_05","star_06","star_07","star_08","star_09","twirl_01","twirl_02","twirl_03","circle_01","circle_02","circle_03","circle_04","circle_05","dirt_01","dirt_02","dirt_03","muzzle_01","muzzle_02","muzzle_03","muzzle_04","muzzle_05","scorch_01","scorch_02","scorch_03","scratch_01","slash_01","slash_02","slash_03","slash_04","window_01","window_02","window_03","window_04"],Zr=new Map;let sa=null;function ia(r){return sa??=Promise.all(ra.map(t=>new Promise(e=>{const n=new Image;n.onload=()=>{Zr.set(t,mt.from(n)),e()},n.onerror=()=>e(),n.src=r+"fx/"+t+".webp"})))}const vn=r=>Zr.get(r)??mt.WHITE;function Et(r,t,{blend:e="add",bloom:n=!1}={}){const s=r.node(t,()=>{const o=new Q;return o.list=[],o.used=0,n&&(o.bloom=new Ue({threshold:.25,bloomScale:1,brightness:1,blur:6,quality:4})),o});return s.used=0,s.take=o=>{let i=s.list[s.used];return i||(i=new K,i.anchor.set(.5),s.list.push(i),s.addChild(i)),i.visible=!0,i.texture=vn(o),i.blendMode=e,i.rotation=0,i.alpha=1,i.tint=16777215,s.used++,i},s.done=()=>{for(let o=s.used;o<s.list.length;o++)s.list[o].visible=!1},s}const ie=(r,t)=>{const e=ft(r.colorHot??"#ffffff"),n=ft(r.color),s=ft(r.color2);return t<.25?Xt(e,n,t/.25):Xt(n,s,nt((t-.25)/.75))};function Pr(r,t,e,n,s,o,i){if(s<.001)return[r+e*i,t+n*i+.5*o*i*i,e,n+o*i];const c=Math.exp(-s*i),a=(1-c)/s;return[r+e*a,t+n*a+o/s*(i-a),e*c,n*c+o/s*(1-c)]}function ts(r,t,e,n,s,o,i,c){const a=Et(r,t,{bloom:e.glow>0}),l=e.seed*101,u=e.life*(1+e.lifeVar),d=e.center==="cover"?c.x:e.x,h=e.center==="cover"?c.y:e.y,f=1600,p=(b,m,x,g,S)=>{const v=s-m;if(v<0)return;const y=e.life*(1+(I(l,b,1)*2-1)*e.lifeVar);if(v>y)return;const k=e.speed*(1+(I(l,b,2)*2-1)*e.speedVar);let[M,w,C,_]=Pr(x,g,Math.cos(S)*k,Math.sin(S)*k,e.drag,e.gravity,v);e.floor>0&&w>e.floor&&(w=e.floor-(w-e.floor)*e.bounce,_=-_*e.bounce);const T=v/y,F=Math.hypot(C,_),A=a.take(e.texture||"trace_01");A.rotation=Math.atan2(_,C)+Math.PI/2,A.position.set(M,w);const z=e.size*(3.5+I(l,b,4)*3)*(1-T*.4),O=Math.max(z*4,F*.11*e.length+z*3);A.width=z*8,A.height=O/.66;const B=1-e.flicker*.6*(gt(b*7.7+Math.floor(s*30)*1.3)>.5?1:0),G=nt((1-Math.pow(T,2.5))*B*n*e.intensity);if(A.tint=ie(e,T),A.alpha=G,e.glow>0&&G>.05){const E=a.take("light_01");E.position.set(M,w),E.width=E.height=z*(5+e.glow*3),E.tint=ie(e,Math.min(1,T+.15)),E.alpha=nt(G*.45)}};if(e.mode==="burst"||e.mode==="ring"){const b=xe(i,e,s,o),m=[];if(b){m.push([s-b.age,b.index]);const x=xe(i,e,s-b.age-.001,o);x&&x.age<u&&m.push([s-b.age-.001-x.age,x.index])}for(const[x,g]of m){const S=Math.min(f,Math.round(e.count));for(let v=0;v<S;v++){const y=v+g*997;if(e.mode==="ring"){const k=I(l,y,5)*Math.PI*2,M=e.radius;p(y,x+I(l,y,6)*.04,d+Math.cos(k)*M,h+Math.sin(k)*M,k+(I(l,y,7)-.5)*e.spread*Math.PI/180)}else p(y,x+I(l,y,6)*.03,d,h,(e.angle+(I(l,y,7)-.5)*e.spread)*Math.PI/180)}}}else{const b=e.rate*(1+(o.bass??0)*e.react),m=Math.floor((s-u)*b),x=Math.floor(s*b);for(let g=Math.max(Math.floor(i.start*b),m);g<=x&&a.used<f;g++){const S=g/b;if(!(S<i.start))if(e.mode==="rain"){const v=I(l,g,8)*2120-100;p(g,S,v,-40,(e.angle+(I(l,g,7)-.5)*e.spread)*Math.PI/180)}else p(g,S,d+(I(l,g,9)-.5)*e.emitW,h,(e.angle+(I(l,g,7)-.5)*e.spread)*Math.PI/180)}}return a.done(),a.filters=e.glow>0?[a.bloom]:null,a.bloom&&(a.bloom.bloomScale=e.glow),a}function jn(r,t,e,n,s,o){const i=Et(r,t,{bloom:e.glow>0}),c=e.seed*53,a=Math.min(700,Math.round(e.amount));for(let l=0;l<a;l++){const u=(3+I(c,l,1)*4)/e.speed,d=(s/u+I(c,l,2))%1,h=Math.floor(s/u+I(c,l,2)),f=e.area==="cover"?490+(I(c,l+h*31,3)-.5)*820:I(c,l+h*31,3)*2100-90,p=e.area==="cover"?560+I(c,l,4)*380:1120,b=(e.area==="full"?1250:e.area==="cover"?820:900)*e.height,m=f+de(s*.6*e.turb+l,1)*60*e.turb+e.wind*d*400,x=p-d*b+de(s*.8*e.turb+l,2)*24*e.turb,g=i.take(I(c,l,5)>.5?"trace_02":"light_01"),S=g.texture===vn("light_01"),v=e.size*(S?16:2.6)*(.5+I(c,l,6))*(1-d*.6);g.width=S?v:v*8,g.height=S?v:v*(3+4*I(c,l,7))/.66,g.rotation=Math.atan2(-b/u,de(s*.6*e.turb+l+.01,1)*60*e.turb+e.wind*400/u)+Math.PI/2,g.position.set(m,x);const y=.55+.45*Math.sin(s*(8+I(c,l,8)*16)+l);g.tint=ie({colorHot:e.colorHot,color:e.color,color2:e.color2},d),g.alpha=nt(Math.sin(Math.PI*d)*y*n*e.intensity*(1+(o.bass??0)*e.react*.5))}return i.done(),i.filters=e.glow>0?[i.bloom]:null,i.bloom&&(i.bloom.bloomScale=e.glow),i}function oa(r,t,e,n,s){const o=Et(r,t,{blend:e.blend}),i=e.seed*71,c=Math.min(120,Math.round(e.amount)),a=ft(e.color);for(let l=0;l<c;l++){const u=(8+I(i,l,1)*8)/e.speed,d=(s/u+I(i,l,2))%1,h=Math.floor(s/u+I(i,l,2));let f,p,b=e.wind*120,m=-40*e.rise;if(e.area==="bottom")f=I(i,l+h*13,3)*2200-140,p=1140-I(i,l,4)*200;else if(e.area==="cover"){const S=I(i,l+h*13,3)*Math.PI*2;f=490+Math.cos(S)*420,p=540+Math.sin(S)*420,b+=Math.cos(S)*40,m+=Math.sin(S)*40}else f=I(i,l+h*13,3)*2200-140,p=I(i,l+h*7,4)*1180-50;const x=o.take("smoke_"+String(1+Math.floor(I(i,l,5)*10)).padStart(2,"0"));x.position.set(f+b*d*u*.1+de(s*.2+l,1)*40,p+m*d*u*.1),x.rotation=I(i,l,6)*6.28+s*(I(i,l,7)-.5)*.3;const g=e.size*(380+I(i,l,8)*420)*(.7+d*.6);x.width=x.height=g,x.tint=a,x.alpha=nt(Math.sin(Math.PI*d)*e.opacity*n*(.5+.5*I(i,l,9)))}return o.done(),o}function aa(r,t,e,n,s,o){const i=Et(r,t,{bloom:e.glow>0}),c=e.seed*29,a=Math.min(260,Math.round(e.amount)),l={colorHot:e.colorHot,color:e.color,color2:e.color2};for(let u=0;u<a;u++){const d=(.7+I(c,u,1)*.8)/e.speed,h=(s/d+I(c,u,2))%1,f=Math.floor(s/d+I(c,u,2)),p=e.x+(I(c,u+f*17,3)-.5)*e.width,b=e.y,m=e.height*(.6+I(c,u,4)*.6)*(1+(o.bass??0)*e.react*.4),x=i.take("flame_0"+(1+Math.floor(I(c,u,5)*6)));x.position.set(p+de(s*2+u,1)*20*h+e.wind*h*120,b-h*m);const g=e.size*(110+I(c,u,6)*120)*(1-h*.65);x.width=g,x.height=g*1.6,x.rotation=(I(c,u,7)-.5)*.4+e.wind*.2,x.tint=ie(l,h),x.alpha=nt(Math.sin(Math.PI*Math.pow(h,.7))*n*e.intensity)}return i.done(),i.filters=e.glow>0?[i.bloom]:null,i.bloom&&(i.bloom.bloomScale=e.glow),i}function Xn(r,t,e,n,s,o,i){let c=[[t,e],[n,s]],l=Math.hypot(n-t,s-e)*.22*o;for(let u=0;u<i;u++){const d=[c[0]];for(let h=0;h<c.length-1;h++){const[f,p]=c[h],[b,m]=c[h+1],x=-(m-p),g=b-f,S=Math.hypot(x,g)||1,v=(gt(r+u*31+h*7.3)-.5)*2*l;d.push([(f+b)/2+x/S*v,(p+m)/2+g/S*v],[b,m])}c=d,l*=.55}return c}function la(r,t,e,n,s,o,i,c){const a=r.node(t,()=>{const y=new Q;y.glow=new V,y.core=new V,y.flash=new V,y.blur=new it({strength:10,quality:3}),y.glow.filters=[y.blur];for(const k of[y.glow,y.core,y.flash])k.blendMode="add";return y.addChild(y.flash,y.glow,y.core),y});a.glow.clear(),a.core.clear(),a.flash.clear();const l=xe(i,e,s,o);if(!l||l.age>e.decay*1.5)return a;const u=l.age,d=Math.floor(u/.06),h=Math.exp(-u/e.decay*2.2)*(gt(l.index*3.1+d)>.25?1:.35)*n*e.intensity,f=l.index*977+e.seed*13+(e.flicker>0?Math.floor(u/.06)*e.flicker:0),p=e.from==="top"?200+gt(f+1)*1520:e.x1,b=e.from==="top"?-20:e.y1,m=e.to==="cover"?c.x+(gt(f+2)-.5)*500:e.to==="bottom"?200+gt(f+3)*1520:e.x2,x=e.to==="cover"?c.y+(gt(f+4)-.5)*400:e.to==="bottom"?1100:e.y2,g=Xn(f,p,b,m,x,e.jag,7),S=ft(e.color),v=(y,k,M)=>{a.core.moveTo(...y[0]);for(const w of y)a.core.lineTo(...w);a.core.stroke({width:k,color:16777215,alpha:M,join:"round",cap:"round"}),a.glow.moveTo(...y[0]);for(const w of y)a.glow.lineTo(...w);a.glow.stroke({width:k*5,color:S,alpha:M*.75,join:"round",cap:"round"})};v(g,e.thickness,nt(h));for(let y=0;y<e.branches;y++){const k=Math.floor(gt(f+y*5.1)*(g.length*.7))+2,M=g[Math.min(g.length-1,k)],w=Math.atan2(x-b,m-p)+(gt(f+y*9.7)-.5)*1.6,C=Math.hypot(m-p,x-b)*(.15+.25*gt(f+y*2.3));v(Xn(f+y*101,M[0],M[1],M[0]+Math.cos(w)*C,M[1]+Math.sin(w)*C,e.jag*1.2,5),e.thickness*.55,nt(h*.8))}return e.flash>0&&a.flash.rect(-10,-10,1940,1100).fill({color:S,alpha:nt(h*e.flash*.5)}),a.blur.strength=6+e.glow*8,a}function ca(r,t,e,n,s,o){const i=Et(r,t),c={x:e.x,y:e.y},a={x:960,y:540},l=n*e.intensity*(1+(o.bass??0)*e.react*.6)*(1-e.flicker*.25*(.5+.5*Math.sin(s*23.1))),u=ft(e.color),d=(f,p,b,m,x,g,S,v=0)=>{const y=i.take(f);y.position.set(p,b),y.width=m,y.height=x,y.alpha=nt(g),y.tint=S,y.rotation=v};return d("light_01",c.x,c.y,900*e.size,900*e.size,l*.55,u),d("star_07",c.x,c.y,520*e.size,520*e.size,l,16777215,s*.05),d("flare_01",c.x,c.y,2600*e.streak*e.size,180*e.size,l*.9,Xt(u,10473727,.5)),[[.35,140,"circle_05",.35],[.6,70,"circle_02",.25],[1.15,230,"light_02",.22],[1.45,110,"circle_05",.3],[1.8,320,"circle_03",.14],[2.05,60,"circle_05",.3]].slice(0,e.ghosts).forEach(([f,p,b,m],x)=>{const g=c.x+(a.x-c.x)*f,S=c.y+(a.y-c.y)*f;d(b,g,S,p*e.size,p*e.size,l*m,Xt(u,[16743129,8060159,16773754,10124031,8060848,16751226][x],.55))}),i.done(),i}function ua(r,t,e,n,s,o,i){const c=Et(r,t),a=e.seed*41,l=Math.min(300,Math.round(e.amount)),u=ft(e.color),d=ft(e.color2);for(let h=0;h<l;h++){const f=(1.2+I(a,h,1)*2.5)/e.speed,p=(s/f+I(a,h,2))%1,b=Math.floor(s/f+I(a,h,2)),m=Math.pow(Math.max(0,Math.sin(Math.PI*p)),3);if(m<.02)continue;const x=e.area==="cover"?i.x+(I(a,h+b*19,3)-.5)*760:I(a,h+b*19,3)*1920,g=e.area==="cover"?i.y+(I(a,h+b*19,4)-.5)*760:e.area==="top"?I(a,h+b*19,4)*480:I(a,h+b*19,4)*1080,S=c.take("star_0"+(1+Math.floor(I(a,h,5)*9))),v=e.size*(40+I(a,h,6)*110)*(.5+m*.6)*(1+(o.bass??0)*e.react*.4);S.position.set(x,g),S.width=S.height=v,S.rotation=I(a,h,7)*.8+s*e.spin*(I(a,h,8)-.5),S.tint=Xt(u,d,I(a,h,9)),S.alpha=nt(m*n*e.intensity)}return c.done(),c}function ha(r,t,e,n,s,o,i){const c=Et(r,t),a=1+(o.bass??0)*e.react*.25+(o.kickEnv??0)*e.react*.2,l=ft(e.color),u=ft(e.color2);return[["twirl_01",1.32,1,.7],["magic_03",1.5,-.6,.45],["twirl_03",1.62,.45,.4],["magic_05",1.25,-1.2,.35]].slice(0,e.layers).forEach(([h,f,p,b],m)=>{const x=c.take(h);x.position.set(i.x,i.y),x.width=x.height=750*f*e.size*a,x.rotation=s*e.speed*p+m,x.tint=Xt(l,u,m/Math.max(1,e.layers-1)),x.alpha=nt(b*n*e.intensity)}),c.done(),c}function fa(r,t,e,n,s,o,i,c){const a=Et(r,t),l=xe(i,e,s,o);if(!l||l.age>e.decay*2)return a.done(),a;const u=l.age,d=l.index*331+e.seed,h=Math.exp(-u/e.decay*2.5)*n*e.intensity*l.strength,f=e.center==="screen"?{x:960,y:540}:e.center==="custom"?{x:e.cx,y:e.cy}:c,p=ft(e.color);if(e.flash>0){const m=a.take("muzzle_0"+(1+l.index%5));m.position.set(f.x,f.y),m.width=m.height=700*e.size*(1+u*1.2),m.rotation=gt(d)*6.28,m.tint=p,m.alpha=nt(h*e.flash)}const b=a.take("light_01");b.position.set(f.x,f.y),b.width=b.height=1400*e.size,b.tint=p,b.alpha=nt(h*.5);for(let m=0;m<e.debris;m++){const x=I(d,m,1)*6.28,g=(400+I(d,m,2)*900)*e.power,[S,v]=Pr(f.x,f.y,Math.cos(x)*g,Math.sin(x)*g,2.5,900,u),y=a.take("dirt_0"+(1+Math.floor(I(d,m,3)*3)));y.position.set(S,v),y.width=y.height=e.size*(24+I(d,m,4)*40),y.rotation=u*(I(d,m,5)-.5)*12,y.tint=Xt(p,16777215,.3),y.alpha=nt(Math.exp(-u/(e.decay*1.6))*n)}for(let m=0;m<e.puffs;m++){const x=I(d,m,6)*6.28,g=120+u*260*(.6+I(d,m,7)*.8),S=a.take("smoke_0"+(1+Math.floor(I(d,m,8)*9)));S.blendMode="normal",S.position.set(f.x+Math.cos(x)*(g+120),f.y+Math.sin(x)*(g+120)),S.width=S.height=e.size*(130+u*320),S.rotation=x,S.tint=ft(e.smokeColor),S.alpha=nt(Math.exp(-u/(e.decay*1.4))*.32*n)}return a.done(),a}function da(r,t,e,n,s){const o=r.node(t,()=>{const a=new Q;return a.s=new K,a.s.anchor.set(.5),a.s.blendMode="screen",a.blur=new it({strength:8,quality:3}),a.s.filters=[a.blur],a.addChild(a.s),a}),i=o.s;i.texture=vn(e.shape);const c=Math.sin(s*e.speed*.3)*e.travel;return i.position.set(e.x+c,e.y),i.rotation=e.angle*Math.PI/180,i.width=1400*e.size*e.stretch,i.height=1400*e.size,i.skew.set(e.skew,0),i.tint=ft(e.color),i.alpha=nt(e.intensity*n*(.85+.15*Math.sin(s*.9))),o.blur.strength=e.softness,o}function pa(r,t,e,n,s,o,i){const c=Et(r,t,{bloom:e.glow>0}),a=e.seed*97,l=Math.min(600,Math.round(e.amount)),u=1+(o.bass??0)*e.react*.35;for(let d=0;d<l;d++){const h=Math.pow(I(a,d,1),1-e.depth*.6),f=(3.2+I(a,d,2)*3.4)/(e.speed*(.6+h*.7)),p=s/f+I(a,d,3),b=p%1,m=Math.floor(p);let x,g,S;if(e.area==="cover"){const L=I(a,d+m*23,4);x=i.x+(L-.5)*780,g=i.y+390-I(a,d+m*7,5)*60,S=900*e.height}else e.area==="custom"?(x=e.x+(I(a,d+m*23,4)-.5)*e.width,g=e.y,S=1e3*e.height):e.area==="full"?(x=I(a,d+m*23,4)*2040-60,g=1140-I(a,d+m*7,5)*700,S=1250*e.height):(x=I(a,d+m*23,4)*2040-60,g=1130,S=1250*e.height);S*=.55+h*.6;const v=1-Math.pow(1-b,1.6),y=g-v*S,k=(.35+I(a,d,6)*.6)*e.swayFreq,M=(25+I(a,d,7)*70)*e.sway*(1.2-h*.4),w=I(a,d,8)*6.28,C=x+Math.sin(b*f*k*2+w)*M+e.wind*b*f*60,_=-(1.6*Math.pow(1-b,.6))*S/f,T=Math.cos(b*f*k*2+w)*M*k*2+e.wind*60,F=Math.hypot(T,_),A=nt(b/.08),z=1-Math.pow(b,3),O=.62+.38*Math.sin(s*(7+I(a,d,9)*13)+d*2.1),B=nt(A*z*O*n*e.intensity*(.5+h*.7)*u);if(B<.01)continue;const G=ie(e,nt(b*.85+(1-h)*.25)),E=e.size*(1.6+h*2.8)*(1-b*.35),R=E*2.5+F*.06*e.length*(.6+h*.6),$=c.take("trace_01");if($.position.set(C,y),$.rotation=Math.atan2(_,T)+Math.PI/2,$.width=E*8,$.height=R/.66,$.tint=G,$.alpha=B,e.glow>0){const L=c.take("light_01");L.position.set(C,y),L.width=L.height=E*(4+e.glow*3.5),L.tint=G,L.alpha=nt(B*.38)}if(I(a,d,10)<e.twinkle&&h>.5){const L=Math.pow(Math.max(0,Math.sin(s*(2.2+I(a,d,11)*2)+d)),14);if(L>.03){const W=c.take("star_06");W.position.set(C,y),W.width=W.height=E*(14+h*10)*L,W.rotation=s*.6+d,W.tint=ie(e,.05),W.alpha=nt(B*L)}}}return c.done(),c.filters=e.glow>0?[c.bloom]:null,c.bloom&&(c.bloom.bloomScale=e.glow*.8),c}const st=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),St=r=>parseInt(String(r||"#ffffff").slice(1),16)||0,Ut=r=>{const t=Math.sin(r*127.1+311.7)*43758.5453;return t-Math.floor(t)},Qn=(r,t,e)=>{const n=(s,o)=>Math.round(s+(o-s)*e);return n(r>>16&255,t>>16&255)<<16|n(r>>8&255,t>>8&255)<<8|n(r&255,t&255)};function ga(r){let t=Math.floor(r)*2654435761>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}function xe(r,t,e,n){const s=Math.max(1,Math.round(t.every||1));if(t.trigger==="beat"||t.trigger==="bar"){const u=60/(n.bpm||120)*(t.trigger==="bar"?4:1),d=n.beatOffset||0,h=Math.floor((e-d)/u+1e-6);if(h<0)return null;const f=Math.floor(h/s)*s,p=d+f*u;return p<r.start-1e-6?null:{age:e-p,strength:1,index:f}}const o=n[t.trigger]??[];let i=0,c=o.length;for(;i<c;){const u=i+c>>1;o[u].t<=e?i=u+1:c=u}let a=i-1;if(a<0)return null;a-=a%s;const l=o[a];return!l||l.t<r.start-1e-6?null:{age:e-l.t,strength:st((l.strength??1)*1.1,.45,1),index:a}}const ma=(r,t,e="expo")=>{if(r<0||r>t*1.6)return 0;const n=r/t;return e==="linear"?st(1-n):e==="smooth"?st(1-n)**2*(3-2*st(1-n)):Math.exp(-4*n)};function xa(r,t,e,n,s){const{clip:o,params:i}=t;r.scene;const c=s.scale,a=o.id,l=xe(o,i,e,n);if(!l)return;const{age:u}=l,d=ma(u,i.decay,i.curve)*i.intensity*l.strength;if(d<=.001&&!["dropSparks"].includes(o.type))return;const h=s.coverCenter,f=i.center==="screen"?{x:960,y:540}:i.center==="custom"?{x:i.cx,y:i.cy}:h,p=m=>r.filter(a,m),b=m=>r.node(a,m);switch(o.type){case"dropRing":{const m=b(()=>{const g=new V;return g.blendMode="add",g.filters=[new it({strength:3,quality:2})],g}),x=20+u*i.speed;if(m.clear().circle(f.x,f.y,x).stroke({width:i.width*(.6+.4*d),color:St(i.color),alpha:st(d)}),s.top.push(m),i.distort>0){const g=p(()=>new an);g.center={x:f.x*c,y:f.y*c},g.amplitude=i.distort*st(d,0,2),g.wavelength=160*c,g.speed=i.speed*c,g.brightness=1+.15*st(d),g.radius=-1,g.time=u,s.all.push(g)}break}case"dropRays":{const m=b(()=>{const k=new V;return k.blendMode="add",k.filters=[new it({strength:6,quality:2})],k});m.clear();const x=Math.round(i.rays),g=1400*i.length*(.45+.55*(1-Math.exp(-u*6))),S=i.spin*u,v=St(i.color),y=St(i.color2);for(let k=0;k<x;k++){const M=k/x*Math.PI*2+S+Ut(k+l.index)*.15,w=Math.PI/x*(.35+.4*Ut(k*3+1)),C=g*(.6+.4*Ut(k*7+l.index));m.moveTo(f.x,f.y).lineTo(f.x+Math.cos(M-w)*C,f.y+Math.sin(M-w)*C).lineTo(f.x+Math.cos(M+w)*C,f.y+Math.sin(M+w)*C).closePath().fill({color:Qn(v,y,Ut(k)),alpha:st(d*.5)})}m.circle(f.x,f.y,90+60*d).fill({color:v,alpha:st(d*.6)}),s.top.push(m);break}case"dropFlash":{const m=b(()=>new V);m.clear().rect(-10,-10,1940,1100).fill({color:St(i.color),alpha:st(d)}),m.blendMode=i.blend==="normal"?"normal":i.blend,s.top.push(m);break}case"dropZoom":{const m=1+i.zoom*d;if(s.content.scale.x*=m,s.content.scale.y*=m,i.blur>0){const x=p(()=>new hr);x.center={x:f.x*c,y:f.y*c},x.strength=st(i.blur*d,0,1),x.innerRadius=60*c,s.all.push(x)}break}case"dropSparks":{s.top.push(ts(r,a,{mode:"burst",trigger:i.trigger,every:i.every,center:"custom",x:f.x,y:f.y,emitW:0,angle:-90,spread:360,count:i.count,radius:0,speed:i.power,speedVar:.6,gravity:i.gravity,drag:1.4,life:i.decay*1.2,lifeVar:.5,floor:0,bounce:0,length:1.2,size:i.size,texture:"trace_01",colorHot:"#fffbe8",color:i.color,color2:i.color2,intensity:i.intensity*1.2,glow:1,flicker:.3,react:0,seed:7},1,e,n,o,f));break}case"dropSparksOld":{const m=b(()=>{const y=new V;return y.blendMode="add",y});m.clear();const x=i.decay*1.6;if(u>x)break;const g=St(i.color),S=St(i.color2),v=l.index*101+7;for(let y=0;y<Math.round(i.count);y++){const k=B=>Ut(v+y*13.7+B*3.1),M=k(1)*Math.PI*2,w=i.power*(.25+.75*k(2)),C=1.8,_=w*(1-Math.exp(-C*u))/C,T=f.x+Math.cos(M)*_,F=f.y+Math.sin(M)*_+.5*i.gravity*u*u,A=st(1-u/(x*(.5+.5*k(3))));if(A<=0)continue;const z=(1.4+2.6*k(4))*i.size*(1-u/x*.5),O=Qn(g,S,k(5));m.circle(T,F,z*3).fill({color:O,alpha:A*.15*i.intensity}),m.circle(T,F,z).fill({color:O,alpha:st(A*i.intensity)})}s.top.push(m);break}case"dropStreak":{const m=b(()=>{const g=new K(r.bandTex);return g.anchor.set(.5),g.blendMode="add",g});m.tint=St(i.color),m.position.set(f.x,f.y),m.width=1920*1.6*i.length*(.7+.3*(1-d)),m.height=14*i.thickness*(.5+d),m.alpha=st(d),s.top.push(m);const x=r.node(a+"/core",()=>{const g=new K(r.bandTex);return g.anchor.set(.5),g.blendMode="add",g});x.position.set(f.x,f.y),x.width=1920*i.length,x.height=3*i.thickness,x.alpha=st(d),x.tint=16777215,s.top.push(x);break}case"dropPrism":{const m=p(()=>new ze),x=i.split*d*c;m.red={x,y:0},m.green={x:0,y:x*.5},m.blue={x:-x,y:-x*.3},s.all.push(m);const g=r.node(a+"/ring",()=>{const v=new V;return v.blendMode="add",v.filters=[new it({strength:4,quality:2})],v});g.clear();const S=30+u*i.speed;for(const[v,y]of[[16724821,-i.width*.5],[3407752,0],[3377407,i.width*.5]])g.circle(f.x,f.y,S+y).stroke({width:i.width*.5,color:v,alpha:st(d*.8)});s.top.push(g);break}case"dropGlitch":{const m=p(()=>new ur({slices:12,fillMode:2,average:!1})),x=Math.floor(e*30),g=x+"/"+i.slices;if(m.slices!==i.slices&&(m.slices=i.slices),m.__key!==g){const v=Math.random;Math.random=ga(x*977+l.index*31+3);try{m.refresh()}finally{Math.random=v}m.__key=g}m.offset=i.offset*d*c;const S=i.rgb*d*c;m.red={x:S,y:0},m.green={x:0,y:0},m.blue={x:-S,y:0},m.seed=Ut(x),d>.02&&s.all.push(m);break}case"dropShake":{const m=e*i.freq,x=g=>Math.sin(m*1.7+g*13.1)*.5+Math.sin(m*2.9+g*7.3)*.3+Math.sin(m*5.3+g*3.7)*.2;s.content.x+=i.amount*d*x(1),s.content.y+=i.amount*d*x(2),s.content.rotation+=i.rotate*d*Math.PI/180*x(3);break}case"dropVignette":{const m="evig/"+i.color+"/"+i.size.toFixed(2),x=b(()=>new K);x.texture=r.generated(m,()=>{const g=document.createElement("canvas");g.width=480,g.height=270;const S=g.getContext("2d"),v=S.createRadialGradient(240,135,480*.5*i.size*.6,240,135,480*.75);return v.addColorStop(0,i.color+"00"),v.addColorStop(1,i.color+"ff"),S.fillStyle=v,S.fillRect(0,0,480,270),r.textureFromCanvas(g)}),x.width=1920,x.height=1080,x.alpha=st(d),s.top.push(x);break}case"dropRipple":{for(let m=0;m<Math.round(i.waves);m++){const x=r.filter(a+"/w"+m,()=>new an),g=u-m*.14;g<0||(x.center={x:f.x*c,y:f.y*c},x.amplitude=i.amplitude*d,x.wavelength=140*c,x.speed=i.speed*c,x.brightness=1,x.radius=-1,x.time=g,s.all.push(x))}break}case"dropLeak":{const m=b(()=>{const g=new Q;g.a=new K(r.softDot),g.b=new K(r.softDot);for(const S of[g.a,g.b])S.anchor.set(.5),S.blendMode="screen",g.addChild(S);return g}),x=1-Math.exp(-u*4);m.a.tint=St(i.color),m.b.tint=St(i.color2),m.a.position.set(f.x+300*x,f.y-200*x),m.b.position.set(f.x-260*x,f.y+160*x),m.a.width=m.a.height=1400*i.size*(.6+.4*x),m.b.width=m.b.height=1100*i.size*(.6+.4*x),m.alpha=st(d),s.top.push(m);break}case"dropBars":{const m=b(()=>{const g=new V;return g.blendMode="add",g.filters=[new it({strength:5,quality:2})],g});m.clear();const x=Math.round(i.bars);for(let g=0;g<x;g++){const S=(g/x+u/i.decay*.8+Ut(g+l.index)*.1)%1*1200-60;m.rect(-10,S,1940,i.thickness*(.4+.6*Ut(g*5))).fill({color:St(i.color),alpha:st(d*.55)})}s.top.push(m);break}case"dropSpin":{const m=Math.exp(-u*5/i.decay)*Math.cos(u*14);s.content.rotation+=i.angle*Math.PI/180*m*i.intensity;const x=1+i.zoom*d;s.content.scale.x*=x,s.content.scale.y*=x;break}case"dropBloom":{const m=p(()=>new Ue({quality:4}));m.threshold=i.threshold,m.bloomScale=i.scale*d,m.brightness=1+.2*d,m.blur=8,d>.01&&s.all.push(m);break}case"dropInvert":{const m=p(()=>{const x=new Qe;return x.negative(!1),x});m.alpha=st(d),d>.01&&s.all.push(m);break}case"dropHue":{const m=p(()=>new cr);m.hue=i.hue*d,m.saturation=i.saturation*d,d>.01&&s.all.push(m);break}}}const j=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),X=(r,t,e)=>r+(t-r)*e,P=r=>parseInt(String(r||"#ffffff").slice(1),16)||0,Ve=(r,t,e)=>{const n=r>>16&255,s=r>>8&255,o=r&255,i=t>>16&255,c=t>>8&255,a=t&255;return Math.round(X(n,i,e))<<16|Math.round(X(s,c,e))<<8|Math.round(X(o,a,e))},te=r=>{const t=Math.sin(r*127.1+311.7)*43758.5453;return t-Math.floor(t)};function ba(r){let t=Math.floor(r)*2654435761>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}const qe=(r,t)=>Math.sin(r*1.7+t*13.1)*.5+Math.sin(r*2.9+t*7.3)*.3+Math.sin(r*5.3+t*3.7)*.2;function Me(r,t,e){const n=document.createElement("canvas");return n.width=r,n.height=t,e(n.getContext("2d"),r,t),mt.from(n)}function ue(r,t){const e=r.filters;if(!t.length){e&&e.length&&(r.filters=null);return}e&&e.length===t.length&&e.every((n,s)=>n===t[s])||(r.filters=t)}function Jn(r){const t=Math.min(Math.abs(r.scale.x),Math.abs(r.scale.y));if(t<.999)return 1;const e=Math.cos(-r.rotation),n=Math.sin(-r.rotation);let s=1;for(const[o,i]of[[0,0],[1920,0],[0,1080],[1920,1080]]){const c=o-r.x,a=i-r.y,l=(c*e-a*n)/t,u=(c*n+a*e)/t,d=l+r.pivot.x-960,h=u+r.pivot.y-540;s=Math.max(s,Math.abs(d)/960,Math.abs(h)/540)}return s>1.0001&&(r.scale.x*=s*1.002,r.scale.y*=s*1.002),s}class ya{constructor(t){this.scene=t,this.pool=new Map,this.filters=new Map,this.textures=new Map,this.gen=new Map,this.mid=new Q,this.top=new Q,this.back=new Q,this.bandTex=Me(256,8,(e,n,s)=>{const o=e.createLinearGradient(0,0,n,0);o.addColorStop(0,"rgba(255,255,255,0)"),o.addColorStop(.42,"rgba(255,255,255,.15)"),o.addColorStop(.5,"rgba(255,255,255,1)"),o.addColorStop(.58,"rgba(255,255,255,.15)"),o.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=o,e.fillRect(0,0,n,s)}),this.softDot=Me(64,64,(e,n)=>{const s=e.createRadialGradient(32,32,0,32,32,32);s.addColorStop(0,"rgba(255,255,255,1)"),s.addColorStop(.35,"rgba(255,255,255,.55)"),s.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=s,e.fillRect(0,0,n,n)})}texture(t,e){if(!t)return null;if(this.textures.has(t))return this.textures.get(t);const n=t==="builtin:logo"?this.scene.logoImage:e?.[t];if(!n)return null;const s=mt.from(n);return this.textures.set(t,s),s}node(t,e){let n=this.pool.get(t);return n||(n=e(),n.__fx=!0,this.pool.set(t,n)),n.__used=this.frame,n}filter(t,e){let n=this.filters.get(t);return n||(n=e(),this.filters.set(t,n)),n.__used=this.frame,n}generated(t,e){let n=this.gen.get(t);if(!n&&(n=e(),this.gen.set(t,n),this.gen.size>40)){const[s,o]=this.gen.entries().next().value;o.destroy(!0),this.gen.delete(s)}return n}lookFx(t,e){const n={...t};for(const s of e)if(s.def.kind==="look"){const o=s.params.param,i=n[o]??1;n[o]=i*(1+(s.params.value-1)*s.mix)}for(const s of e)if(s.def.kind==="globals")for(const o of["glow","camera","bass","mass","text"])Number.isFinite(s.params[o])&&(n[o]=X(n[o]??1,s.params[o],s.mix));return n}swapState(t,e,n){const s=(t.clips??[]).filter(h=>h.type==="albumSwap"&&h.enabled&&h.params.image&&!n.muted.has(h.track)).sort((h,f)=>h.start-f.start),o=h=>{let f=null;for(const p of s)p.start<=h&&(p.params.hold||h<=p.end)&&(f=p);return f},i=o(e);if(!i)return null;let c=null,a=0,l=i.start-1e-4;for(c=o(l);c===i&&a++<4;)c=null;let u=1;const d=e-i.start;return i.in.dur>0&&d<i.in.dur&&(u=ut(i.in.ease,d/i.in.dur)),!i.params.hold&&i.out.dur>0&&i.end-e<i.out.dur&&(u=Math.min(u,1-ut(i.out.ease,1-(i.end-e)/i.out.dur))),i.params.transition==="cut"&&(u=u>0?1:0),{clip:i,prev:c,p:j(u)}}apply(t,e,n,s,o){this.features=o;const i=this.scene;this.frame=(this.frame||0)+1;const c=i.app.screen.width/1920,a=n.assetImages,l={all:[],background:[],cover:[],lyrics:[]},u=[],d=[],h=[];i.content.position.set(960,540),i.content.pivot.set(960,540),i.content.scale.set(1),i.content.rotation=0,i.backWrap.position.set(960,540),i.backWrap.pivot.set(960,540),i.backWrap.scale.set(1),i.backWrap.rotation=0,i.panel.position.set(1408,540),i.panel.pivot.set(1408,540),i.panel.scale.set(1),i.panel.rotation=0,i.panel.alpha=1;const f={all:i.content,background:i.backWrap,cover:i.artGroup,lyrics:i.panel};let p=e.fx.lyrics===!1?1:0,b=1.06,m=0,x=140;for(const M of s)M.clip.type==="lyricsOff"&&M.mix>=p&&(p=M.mix,b=M.params.coverScale,m=M.params.offsetY,x=M.params.slide);e.fx.lyrics===!1&&!s.some(M=>M.clip.type==="lyricsOff")&&(b=1.06),p>0?(i.panel.alpha=1-p,i.panel.x+=x*p,i.panel.visible=p<.999,i.artGroup.x+=470*p/(i.world.scale.x||1),i.artGroup.y+=m*p,i.artGroup.scale.x*=X(1,b,p),i.artGroup.scale.y*=X(1,b,p),i.light.x+=300*p):i.panel.visible=e.fx.lyrics!==!1;const g=this.swapState(e,t,{muted:new Set(e.trackState?.filter(M=>M?.muted).map(M=>M.index)??[])});i.coverB.visible=!1,i.coverB.filters&&(i.coverB.filters=null),i.backgroundB.visible=!1,i.cover.x=0,i.cover.y=0,i.cover.alpha=1,i.cover.scale.x=Math.abs(i.cover.scale.x);let S=0;if(g){const M=this.texture(g.clip.params.image,a),w=g.prev?this.texture(g.prev.params.image,a):null;if(M){const C=g.p,_=g.clip.params.transition;i.cover.texture=Ae(w??i.texture),i.cover.width=i.cover.height=750,i.background.texture=i.bake(g.clip.params.swapBackground&&g.prev?.params.swapBackground!==!1&&w?w:i.texture),i.coverB.texture=Ae(M),i.coverB.width=i.coverB.height=750,i.coverB.visible=!0,i.coverB.x=0,i.coverB.alpha=1;const T=C>=.5?1:0;if(_==="crossfade"||_==="zoom"){if(i.coverB.alpha=C,_==="zoom"){const z=1+.22*Math.sin(Math.PI*C);i.artGroup.scale.x*=z,i.artGroup.scale.y*=z}}else if(_==="flash")i.coverB.alpha=T,S=1-Math.abs(2*C-1);else if(_==="slide")i.cover.x=-820*C,i.coverB.x=820*(1-C);else if(_==="spin"){const z=Math.abs(Math.cos(Math.PI*C));i.coverB.alpha=T,i.cover.alpha=1-T,i.coverHolder.scale.x=Math.max(.02,z)}else if(_==="glitch"){i.coverB.alpha=T;const z=1-Math.abs(2*C-1);i.rgb.red={x:i.rgb.red.x+40*z,y:8*z},i.rgb.blue={x:i.rgb.blue.x-40*z,y:-6*z},i.coverHolder.x=(te(Math.floor(t*30))-.5)*60*z}else if(_?.startsWith("gl:")){const z=_.slice(3),O=this.filter("swap/"+z,()=>_n(z));O&&C>0&&C<1?(we(O,{progress:C,mode:0,from:w??i.texture}),i.coverB.filters=[O],i.coverB.alpha=1):i.coverB.alpha=C>=1?1:0}else i.coverB.alpha=C>0?1:0;_!=="slide"&&_!=="spin"&&(i.cover.alpha=i.coverB.alpha>=.999?0:1);const F=_?.startsWith("gl:");_!=="spin"&&(i.coverHolder.scale.x=1),_!=="glitch"&&(i.coverHolder.x=0),g.clip.params.swapBackground&&(i.backgroundB.texture=i.bake(M),i.backgroundB.visible=!0,i.backgroundB.alpha=_==="flash"||_==="spin"||_==="glitch"?T:F?ut("sine.inOut",C):C,i.backgroundB.position.copyFrom(i.background.position),i.backgroundB.rotation=i.background.rotation,Ge(i.backgroundB,Math.min(i.background.width,i.background.height)),i.backgroundB.tint=i.background.tint);const A=g.prev?.params.applyColor?P(g.prev.params.accent):i.themeColor;g.clip.params.applyColor?i.applyAccent(Ve(A,P(g.clip.params.accent),C)):g.prev?.params.applyColor&&i.applyAccent(A)}}else{i.coverHolder.scale.x=1,i.coverHolder.x=0;{const w=Ae(i.texture);i.cover.texture!==w&&(i.cover.texture=w,i.cover.width=i.cover.height=750)}const M=i.bake(i.texture);i.background.texture!==M&&(i.background.texture=M)}this.bgMode(i,t,s,a),i.coverMask.visible=!!g&&g.clip.params.transition==="slide",i.coverHolder.mask=i.coverMask.visible?i.coverMask:null,i.backFx.visible=!1;{const M=i.baseAdjust??{brightness:1,saturation:1,contrast:1,gamma:1};i.bgAdjust.enabled=!!i.baseAdjust,i.bgAdjust.brightness=M.brightness,i.bgAdjust.saturation=M.saturation,i.bgAdjust.contrast=M.contrast,i.bgAdjust.gamma=M.gamma}for(const M of s)if(M.clip.type==="background"){const w=M.params,C=M.mix,_=X(5,w.blur,C),T=Math.sqrt(Math.max(0,_*_-25));if(i.bgBlur.enabled=T>.3,i.bgBlur.strength=Math.max(.01,T),i.background.width*=X(1,w.zoom,C),i.background.height*=X(1,w.zoom,C),Ge(i.backgroundB,Math.min(i.background.width,i.background.height)),i.background.x+=Math.sin(t*.11*w.drift)*50*C*w.drift,i.bgAdjust.enabled=!0,i.bgAdjust.brightness*=X(1,w.style==="dark"?w.brightness*.55:w.brightness,C),i.bgAdjust.saturation*=X(1,w.saturation,C),w.style==="gradient"||w.style==="solid"){const F="bg/"+w.style+w.color+w.color2;i.backFx.texture=this.generated(F,()=>Me(16,256,(A,z,O)=>{if(w.style==="solid"){A.fillStyle=w.color,A.fillRect(0,0,z,O);return}const B=A.createLinearGradient(0,0,0,O);B.addColorStop(0,w.color),B.addColorStop(1,w.color2),A.fillStyle=B,A.fillRect(0,0,z,O)})),i.backFx.visible=!0,i.backFx.alpha=C,i.backFx.position.set(-200,-200),i.backFx.width=2320,i.backFx.height=1480}}let v=0,y=0,k=null;for(const M of s){const{clip:w,def:C,params:_,mix:T}=M,F=w.id,A=_.target??"all";if(C.kind==="post"){this.curClip=w;const B=this.post(w.type,F,_,T,t,M.local,c);B&&l[A].push(...Array.isArray(B)?B:[B]);continue}if(C.kind==="classic")continue;if(C.kind==="bgshader"){const B=this.filter(F,()=>ws(w.type.replace(/^bg/,"").replace(/^./,L=>L.toLowerCase()))),G=this.ctx?.kick??[];let E=0,R=G.length;for(;E<R;){const L=E+R>>1;G[L].t<=t?E=L+1:R=L}const $=E?t-G[E-1].t:9;Ss(B,_,T,t,o??{},Math.exp(-$/.16)),l.background.push(B);continue}if(C.kind==="event"){if(!k){const B=i.artGroup.getGlobalPosition();k={scale:c,top:u,all:l.all,content:i.content,coverCenter:{x:B.x/c,y:B.y/c}}}xa(this,M,t,this.ctx??{},k);continue}if(C.kind==="transform"){this.transformFx(w.type,_,T,t,f[A]??i.content);continue}if(w.type==="logoIntro"){const B=this.logoIntro(M,u,a);v=Math.max(v,B.blur),y=Math.max(y,B.dim);continue}if(C.kind!=="overlay")continue;const z=_.layer==="back"?h:["flash","strobe","fade","iris","cinemaBars"].includes(w.type)?u:d,O=this.overlay(w.type,F,_,T,t,M,n,o,a);O&&z.push(O)}if(S>0){const M=this.node("swapflash",()=>new V);M.clear().rect(0,0,1920,1080).fill({color:16777215,alpha:S*.95}),M.blendMode="add",u.push(M)}if(v>0){const M=this.filter("intro-blur",()=>new it({strength:1,quality:4}));M.strength=v,l.all.push(M)}if(y>0){const M=this.node("intro-dim",()=>new V);M.clear().rect(-10,-10,1940,1100).fill({color:0,alpha:y}),u.unshift(M)}Jn(i.content),Jn(i.backWrap),ue(i.content,l.all),ue(i.backWrap,[...i.bgAdjust.enabled?[i.bgAdjust]:[],...l.background]),ue(i.artGroup,[...i.coverBase??[],...l.cover]),ue(i.panel,l.lyrics),this.mount(i.fxBack,h),this.mount(this.mid,d),this.mount(this.top,u),this.sweep()}textureFromCanvas(t){return mt.from(t)}bgMode(t,e,n,s){t.artGroup.alpha=1,t.atmosphere.layer.alpha=1;const o=[...n].reverse().find(w=>w.clip.type==="bgMode");if(!o||o.mix<=0){t.bgMain.visible=t.bgFill.visible=!1;return}const i=o.params,c=o.mix,a=i.image&&this.texture(i.image,s)||t.texture;if(!a){t.bgMain.visible=t.bgFill.visible=!1;return}if(i.hideLyrics!==!1&&(t.panel.alpha*=1-c,t.panel.alpha<.002&&(t.panel.visible=!1)),i.hideCover!==!1){t.artGroup.alpha=1-c;const w=1-.06*c;t.artGroup.scale.x*=w,t.artGroup.scale.y*=w}t.atmosphere.layer.alpha=1-c*(1-i.lights),t.light.alpha*=1-c*(1-i.lights);const l=Math.max(.01,o.clip.end-o.clip.start),u=j((e-o.clip.start)/l),d=this.features?.kick??0,h=a.width||1,f=a.height||1,p=h/f,b=1920,m=1080,x=i.zoom*(1+i.drift*u)*(1+i.punch*d),g=Math.max(b/h,m/f),S=Math.min(b/h,m/f),v=(i.fit==="contain"?S:g)*x,y=i.panX*Math.max(0,h*v-b)/2,k=i.panY*Math.max(0,f*v-m)/2;if(t.bgMain.texture=a,t.bgMain.visible=!0,t.bgMain.alpha=c,t.bgMain.width=h*v,t.bgMain.height=f*v,t.bgMain.position.set(960-y,540-k),i.fit==="contain"&&Math.abs(p-b/m)>.01){t.bgFill.texture=t.bake(a),t.bgFill.visible=!0,t.bgFill.alpha=c;const w=g*x*1.08;t.bgFill.width=h*w,t.bgFill.height=f*w,t.bgFill.position.set(960,540),t.bgFill.tint=10132122}else t.bgFill.visible=!1;const M=[];if(i.blur>0){const w=this.filter(o.clip.id+"/blur",()=>new it({strength:1,quality:4}));w.strength=i.blur,M.push(w)}if(i.dim>0||i.saturation!==1||i.contrast!==1){const w=this.filter(o.clip.id+"/adj",()=>new ke);w.brightness=1-i.dim,w.saturation=i.saturation,w.contrast=i.contrast,M.push(w)}ue(t.bgMain,M)}coverCenter(){const t=this.scene,e=t.artGroup.getGlobalPosition(),n=t.app.screen.width/1920;return{x:e.x/n,y:e.y/n}}mount(t,e){const n=t.children;if(!(n.length===e.length&&n.every((s,o)=>s===e[o]))){t.removeChildren();for(const s of e)t.addChild(s)}}sweep(){if(!(this.frame%30)){for(const[t,e]of this.pool)this.frame-e.__used>90&&(e.destroy({children:!0}),this.pool.delete(t));for(const[t,e]of this.filters)this.frame-e.__used>90&&(e.destroy(),this.filters.delete(t))}}transformFx(t,e,n,s,o){if(o){if(t==="zoomPunch"){const i=1+e.amount*n;o.scale.x*=i,o.scale.y*=i}else if(t==="shake"){const i=e.amount*n,c=e.speed;o.x+=i*qe(s*c,1),o.y+=i*qe(s*c,2),o.rotation+=e.rotate*n*Math.PI/180*qe(s*c,3)}else if(t==="transform"){o.x+=e.x*n,o.y+=e.y*n;const i=X(1,e.scale,n);o.scale.x*=i,o.scale.y*=i,o.rotation+=e.rotate*n*Math.PI/180}}}post(t,e,n,s,o,i,c){const a=l=>this.filter(e,l);switch(t){case"godRays":{const l=a(()=>Gt("rays"));return Rt(l,{t:o*n.speed,mix:s,bass:this.features?.bass??0,b:[n.angle*Math.PI/180,n.gain*1.6,n.lacunarity*.6,n.sharp??.5],c1:n.color??"#fff1c8"}),l}case"lightScatter":{const l=a(()=>Gt("scatter"));return Rt(l,{t:o,mix:s,bass:this.features?.bass??0,kick:this.features?.kick??0,b:[n.length,n.gain,n.decay,n.threshold],c:[n.x/1920,n.y/1080,n.tint,0],c1:n.color}),l}case"heatHaze":{const l=a(()=>Gt("heat"));return Rt(l,{t:o,mix:s,b:[n.strength*c,n.scale,n.speed,n.bottom]}),l}case"filmBurn":{const l=a(()=>Gt("burn"));return Rt(l,{t:o*n.speed,mix:s,bass:this.features?.bass??0,b:[0,n.intensity,n.scale,n.edge],c1:n.color,c2:n.color2}),l}case"pixelSort":{const l=a(()=>Gt("sort"));return Rt(l,{t:o,mix:s,b:[n.length*c,n.threshold,n.angle*Math.PI/180,n.amount]}),l}case"thermal":{const l=a(()=>Gt("thermal"));return Rt(l,{t:o,mix:s,bass:this.features?.bass??0,b:[n.contrast,n.shift,0,n.react]}),l}case"edgeGlow":{const l=a(()=>Gt("edges"));return Rt(l,{t:o,mix:s,bass:this.features?.bass??0,b:[n.gain,n.threshold,n.width*c,n.dim],c1:n.color,c2:n.color2}),l}case"mirrorFx":{const l=a(()=>Gt("mirror"));return Rt(l,{t:o,mix:s,b:[Number(n.mode),0,0,0]}),l}case"sceneWipe":{const l=this.filter(e+"/"+n.name,()=>_n(n.name));if(!l)return null;const u=this.curClip,d=Math.max(.01,u.end-u.start),h=j((o-u.start)/d),f=j(n.hold,0,.8)/2,p=x=>ut(n.ease,j(x)),b=P(n.color),m=[(b>>16&255)/255,(b>>8&255)/255,(b&255)/255,1];return h<.5-f?we(l,{progress:p(h/(.5-f)),mode:1,color:m}):h<=.5+f?we(l,{progress:1,mode:1,color:m}):we(l,{progress:p((h-.5-f)/(.5-f)),mode:2,color:m}),l}case"bloom":{const l=a(()=>new Ue({quality:4}));return l.threshold=n.threshold,l.bloomScale=n.scale*s,l.brightness=X(1,n.brightness,s),l.blur=n.blur,l}case"zoomBlur":{const l=a(()=>new hr);return l.strength=n.strength*s,l.center={x:n.cx*c,y:n.cy*c},l.innerRadius=n.inner*c,l}case"motionBlur":{const l=a(()=>new fr({kernelSize:15}));return l.velocity={x:n.vx*s*c,y:n.vy*s*c},l}case"colorGrade":{const l=a(()=>new ke);return l.brightness=X(1,n.brightness,s),l.contrast=X(1,n.contrast,s),l.saturation=X(1,n.saturation,s),l.gamma=X(1,n.gamma,s),l.red=X(1,n.red,s),l.green=X(1,n.green,s),l.blue=X(1,n.blue,s),l}case"hue":{const l=a(()=>new cr);let u=n.hue+n.spin*o;return u=((u+180)%360+360)%360-180,l.hue=u*s,l.saturation=n.saturation*s,l.lightness=n.lightness*s,l}case"tint":{const l=a(()=>new Xi);return l.color=P(n.color),l.alpha=n.alpha*s,l}case"mono":{const l=a(()=>new ke);return l.saturation=1-n.amount*s,l}case"invert":{const l=a(()=>{const u=new Qe;return u.negative(!1),u});return l.alpha=j(n.amount*s),l}case"sepia":{const l=a(()=>{const u=new Qe;return u.sepia(!1),u});return l.alpha=j(n.amount*s),l}case"blur":{const l=a(()=>new it({strength:1,quality:4}));return l.strength=Math.max(.01,n.strength*s*c),l}case"tiltShift":{const l=a(()=>new vo);return l.blur=n.blur*s*c,l.gradientBlur=n.gradient*c,l}case"halftone":{if(s<.5)return null;const l=a(()=>new Cs);return l.scale=n.scale,l.angle=n.angle,l.grayscale=n.gray,l}case"crt":{const l=a(()=>new _s);return l.curvature=n.curvature*s,l.lineWidth=n.lineWidth,l.lineContrast=n.lineContrast*s,l.noise=n.noise*s,l.vignetting=n.vignetting*s,l.time=o*2,l.seed=te(Math.floor(o*30)),l}case"oldFilm":{const l=a(()=>new ks);return l.sepia=n.sepia*s,l.noise=n.noise*s,l.scratch=n.scratch*s,l.vignetting=n.vignetting*s,l.seed=te(Math.floor(o*24)),l}case"crossHatch":return s>=.5?a(()=>new Zi):null;case"ascii":{if(s<.5)return null;const l=a(()=>new Ui);return l.size=n.size,l}case"chromatic":{const l=a(()=>new ze),u=n.amount*s*c,d=n.angle*Math.PI/180;return l.red={x:u*Math.cos(d),y:u*Math.sin(d)},l.green={x:0,y:0},l.blue={x:-u*Math.cos(d),y:-u*Math.sin(d)},l}case"glitch":{const l=a(()=>new ur({slices:10,fillMode:2,average:!1})),u=Math.floor(o*n.rate),d=u+"/"+n.slices;if(l.slices!==n.slices&&(l.slices=n.slices),l.__key!==d){const f=Math.random;Math.random=ba(u*977+n.slices*31+7);try{l.refresh()}finally{Math.random=f}l.__key=d}l.offset=n.offset*s*c,l.direction=n.direction,l.seed=te(u);const h=n.rgb*s*c;return l.red={x:h,y:0},l.green={x:0,y:0},l.blue={x:-h,y:0},l}case"pixelate":{const l=a(()=>new Ms(1)),u=Math.max(1,Math.round(X(1,n.size,s)*c));return l.size=u,u>1?l:null}case"shockwave":{const l=a(()=>new an);return l.center={x:n.cx*c,y:n.cy*c},l.amplitude=n.amplitude*s,l.wavelength=n.wavelength*c,l.speed=n.speed*c,l.brightness=X(1,n.brightness,s),l.radius=-1,l.time=i,l}case"twist":{const l=a(()=>new _o);return l.offset={x:n.cx*c,y:n.cy*c},l.radius=n.radius*c,l.angle=n.angle*s,l}case"bulge":{const l=a(()=>new Vi);return l.center={x:n.cx/1920,y:n.cy/1080},l.radius=n.radius*c,l.strength=n.strength*s,l}case"reflection":{const l=a(()=>new ao);return l.boundary=n.boundary,l.amplitude={x:n.amplitude*s,y:n.amplitude*s},l.waveLength={x:n.wavelength,y:n.wavelength*1.5},l.time=o,l.alpha={x:1,y:1},l}}return null}overlay(t,e,n,s,o,i,c,a,l){switch(t){case"flash":{const u=this.node(e,()=>new V);return u.clear().rect(-10,-10,1940,1100).fill({color:P(n.color),alpha:j(n.intensity*s)}),u.blendMode=n.blend==="normal"?"normal":n.blend,u}case"strobe":{const u=this.node(e,()=>new V),d=60/(this.ctx.bpm||120)/Number(n.rate||1),h=((o-(this.ctx.beatOffset||0))/d%1+1)%1;return u.clear(),h<n.duty&&u.rect(-10,-10,1940,1100).fill({color:P(n.color),alpha:j(n.intensity*s)}),u.blendMode="add",u}case"fade":{const u=this.node(e,()=>new V);return u.clear().rect(-10,-10,1940,1100).fill({color:P(n.color),alpha:j(n.amount*s)}),u}case"cinemaBars":{const u=this.node(e,()=>new V);u.clear();const d={color:P(n.color),alpha:n.opacity};if(n.mode==="sides"){const h=n.height*1920;u.rect(-h+h*s-2,-10,h+2,1100).fill(d).rect(1920-h*s,-10,h+2,1100).fill(d)}else{const h=n.height*1080;n.mode!=="bottom"&&u.rect(-10,-h+h*s-2,1940,h+2).fill(d),n.mode!=="top"&&u.rect(-10,1080-h*s,1940,h+2).fill(d)}return u}case"iris":{const u=this.node(e,()=>{const p=new Q;return p.g=new V,p.ring=new V,p.blur=new it({strength:1,quality:3}),p.addChild(p.g,p.ring),p}),d=Math.max(Math.hypot(n.cx,n.cy),Math.hypot(1920-n.cx,n.cy),Math.hypot(n.cx,1080-n.cy),Math.hypot(1920-n.cx,1080-n.cy))+n.feather*2+40;let h=Math.max(0,n.radius),f=1;if(n.reveal==="radius"?h=n.invert?n.radius*s:X(d,n.radius,s):n.reveal==="fade"&&(f=s),u.g.clear(),n.invert)h>.5&&u.g.circle(n.cx,n.cy,h).fill({color:P(n.color)});else if(h<d){const p=d*2+200;u.g.circle(n.cx,n.cy,h+p/2).stroke({width:p,color:P(n.color)})}return u.g.filters=n.feather>0?[u.blur]:null,u.blur.strength=n.feather/2,u.ring.clear(),n.ring>0&&h>1&&h<d&&u.ring.circle(n.cx,n.cy,h).stroke({width:n.ring,color:P(n.ringColor),alpha:n.reveal==="radius"?1:f}),u.alpha=j(f*(n.opacity??1)),u}case"vignette":{const u="vig/"+n.color+"/"+n.size.toFixed(2)+"/"+n.softness.toFixed(2),d=this.node(e,()=>new K);return d.texture=this.generated(u,()=>Me(480,270,(h,f,p)=>{const b=Math.max(1,f*.6*n.size),m=b+f*.9*n.softness,x=h.createRadialGradient(f/2,p/2,b*(1-n.softness*.5),f/2,p/2,m),g=n.color;x.addColorStop(0,g+"00"),x.addColorStop(1,g+"ff"),h.fillStyle=x,h.fillRect(0,0,f,p)})),d.width=1920,d.height=1080,d.alpha=j(n.amount*s),d}case"lightLeak":{const u=this.node(e,()=>{const h=new Q;h.a=new K(this.softDot),h.b=new K(this.softDot);for(const f of[h.a,h.b])f.anchor.set(.5),f.blendMode="screen",h.addChild(f);return h}),d=n.speed;return u.a.tint=P(n.color),u.b.tint=P(n.color2),u.a.position.set(960+Math.sin(o*d*.7)*900,300+Math.cos(o*d*.5)*260),u.b.position.set(960+Math.cos(o*d*.6+1)*800,780+Math.sin(o*d*.8)*240),u.a.width=u.a.height=1500*n.size,u.b.width=u.b.height=1200*n.size,u.alpha=j(n.intensity*s*(.8+.2*Math.sin(o*d*2.3))),u}case"spectrum":return this.spectrum(e,n,s,o,c);case"waveform":return this.waveform(e,n,s,o,i,c);case"sparks":return ts(this,e,n,s,o,{...this.ctx,bass:a?.bass},i.clip,this.coverCenter());case"embersPro":return jn(this,e,n,s,o,{bass:a?.bass});case"risingSparks":return pa(this,e,n,s,o,{bass:a?.bass},this.coverCenter());case"smokePro":return oa(this,e,n,s,o);case"firePro":return aa(this,e,n,s,o,{bass:a?.bass});case"lightning":return la(this,e,n,s,o,this.ctx??{},i.clip,this.coverCenter());case"lensFlare":return ca(this,e,n,s,o,{bass:a?.bass});case"glints":return ua(this,e,n,s,o,{bass:a?.bass},this.coverCenter());case"aura":return ha(this,e,n,s,o,{bass:a?.bass,kickEnv:a?.kick},this.coverCenter());case"impact":return fa(this,e,n,s,o,this.ctx??{},i.clip,this.coverCenter());case"windowLight":return da(this,e,n,s,o);case"particles":return this.particles(e,n,s,o,a);case"text":{const u=this.node(e,()=>{const p=new Q;return p.txt=new Mt({text:"",style:{}}),p.txt.anchor.set(.5),p.glow=new Gn({distance:20,outerStrength:2,quality:.2}),p.blur=new it({strength:0,quality:3}),p.addChild(p.txt),p}),d=[n.text,n.font,n.size,n.color,n.spacing,n.stroke,n.strokeColor].join("|"),h=n.anim==="track"?n.spacing+(1-s)*40:n.spacing;u.sig!==d+h.toFixed(1)&&(u.sig=d+h.toFixed(1),u.txt.text=n.text||" ",u.txt.style={fontFamily:n.font+", Arial, sans-serif",fontSize:n.size,fontWeight:"900",fill:P(n.color),letterSpacing:h,stroke:n.stroke>0?{color:P(n.strokeColor),width:n.stroke}:void 0,align:"center"}),u.position.set(n.x,n.y+(n.anim==="up"?(1-s)*70:0)),u.scale.set(n.anim==="scale"?.6+.4*s:1),u.alpha=n.anim==="track"||n.anim==="blur"||n.anim==="fade"||n.anim==="up"||n.anim==="scale"?s:1;const f=[];return n.glow>0&&(u.glow.color=P(n.color),u.glow.outerStrength=n.glow*2,f.push(u.glow)),n.anim==="blur"&&s<1&&(u.blur.strength=(1-s)*24,f.push(u.blur)),u.txt.filters=f.length?f:null,u}case"image":{const u=this.texture(n.image,l);if(!u)return null;const d=this.node(e,()=>{const h=new Q;return h.s=new K,h.s.anchor.set(.5),h.glow=new Gn({distance:24,outerStrength:2,quality:.2,color:16777215}),h.addChild(h.s),h});return d.s.texture=u,d.position.set(n.x,n.y),d.s.scale.set(n.scale*(1920/Math.max(u.width,u.height))*.5),d.rotation=n.rotate*Math.PI/180,d.alpha=j(n.opacity*s),d.s.blendMode=n.blend,d.s.filters=n.glow>0?[d.glow]:null,d.glow.outerStrength=n.glow*2,d}}return null}spectrum(t,e,n,s,o){const i=this.node(t,()=>new V);if(i.clear(),!o?.spectrum?.length)return i;const c=o.hz||60,a=o.spectrum.length,l=Math.min(a-1,Math.max(0,Math.floor(s*c))),u=Math.min(61,o.spectrum[0].length),d=Math.max(.001,e.smooth*.22),h=Math.min(18,Math.round(e.smooth*18)),f=M=>{let w=0;for(let C=0;C<=h&&l-C>=0;C++)w=Math.max(w,o.spectrum[l-C][M]*Math.exp(-C/c/d));return w},p=Math.round(e.count),b=1920*e.width,m=(1920-b)/2,x=b/p,g=Math.max(1,x*(1-e.gap)),S=P(e.color),v=P(e.color2),y=new Array(p);for(let M=0;M<p;M++){let w=(M+.5)/p;e.symmetric&&(w=Math.abs(w*2-1));const C=Math.pow(w,1.35)*(u-1),_=Math.floor(C),T=X(f(_),f(Math.min(u-1,_+1)),C-_);y[M]=Math.pow(j(T*1.7*X(e.low,e.high,w)+(this.features?.bassSweep?.length?bn(this.features.bassSweep,(M+.5)/p):0)),1.1)*e.height*n}const k=e.position==="both"?["bottom","top"]:[e.position];for(const M of k){const w=M==="bottom"?1080-e.offset:M==="top"?e.offset:540,C=M==="top"?1:-1;if(e.style==="line"||e.style==="fill"){const _=y.map((T,F)=>[m+(F+.5)*x,w+C*T]);if(M==="center")for(const T of _)T[1]=540-Math.abs(T[1]-540);i.moveTo(m,w);for(let T=0;T<_.length;T++){const F=_[T],A=_[T+1]??F;i.quadraticCurveTo(F[0],F[1],(F[0]+A[0])/2,(F[1]+A[1])/2)}if(i.lineTo(m+b,w),e.style==="fill"){if(M==="center")for(let T=_.length-1;T>=0;T--)i.lineTo(_[T][0],1080-_[T][1]);i.closePath().fill({color:S,alpha:e.opacity*.85})}else i.stroke({width:4,color:S,alpha:e.opacity,cap:"round",join:"round"});continue}for(let _=0;_<p;_++){const T=Math.max(e.style==="dots"?0:2,y[_]),F=m+_*x+(x-g)/2,A=Ve(S,v,_/Math.max(1,p-1));if(e.style==="dots"){i.circle(F+g/2,w+C*T,Math.max(2,g/2)).fill({color:A,alpha:e.opacity});continue}let z=C<0?w-T:w,O=T;(M==="center"||e.style==="mirror")&&(z=w-T,O=T*2,M!=="center"&&e.style==="mirror"&&(z=w-T,O=T*2)),e.round?i.roundRect(F,z,g,O,Math.min(g/2,O/2)).fill({color:A,alpha:e.opacity}):i.rect(F,z,g,O).fill({color:A,alpha:e.opacity})}}return i}waveform(t,e,n,s,o,i){const c=this.node(t,()=>{const M=new Q;return M.g=new V,M.glow=new it({strength:6,quality:2}),M.gl=new V,M.gl.filters=[M.glow],M.gl.blendMode="add",M.addChild(M.gl,M.g),M}),a=c.g,l=c.gl;a.clear(),l.clear();const u=i?.wavePeaks??(i?.rms?{rate:i.hz||60,data:i.rms}:null);if(!u)return c;const d=Math.max(1,e.bar+e.gap),h=Math.max(4,Math.floor(e.width/d)),f=e.x-e.width/2,p=e.height/2,b=e.mode==="static"?Math.max(.1,o.clip.end-o.clip.start):e.window,m=e.mode==="static"?o.clip.start:s-b*e.playhead,x=Math.max(1,Math.round(e.smooth*12)),g=M=>{const w=Math.floor(M*u.rate);if(w<0||w>=u.data.length)return 0;let C=0,_=0;for(let T=-x;T<=x;T++){const F=w+T;F>=0&&F<u.data.length&&(C+=u.data[F],_++)}return Math.min(1,C/_*e.gain)},S=P(e.color),v=P(e.color2),y=n,k=[];for(let M=0;M<h;M++){const w=m+(M+.5)/h*b,C=g(w)*y,_=f+M*d,F=w<=s?v:S;if(e.style==="line"||e.style==="fill"){k.push([_+e.bar/2,C,F]);continue}const A=Math.max(e.style==="dots"?0:1.5,C*p*(e.style==="bars"?2:1));if(e.style==="dots"){a.circle(_+e.bar/2,e.y-A,e.bar/2+.5).fill({color:F,alpha:e.opacity});continue}const z=e.style==="bars"?e.y+p-A:e.y-A,O=e.style==="bars"?A:A*2;e.round&&e.bar>2?a.roundRect(_,z,e.bar,O,Math.min(e.bar/2,O/2)).fill({color:F,alpha:e.opacity}):a.rect(_,z,e.bar,O).fill({color:F,alpha:e.opacity})}if(k.length){const M=f+e.width*(e.mode==="static"?(s-m)/b:e.playhead);for(const[w,C]of[[v,!0],[S,!1]]){const _=k.filter(T=>C?T[0]<=M:T[0]>=M);if(!(_.length<2))if(e.style==="fill"){a.moveTo(_[0][0],e.y);for(const T of _)a.lineTo(T[0],e.y-T[1]*p);for(let T=_.length-1;T>=0;T--)a.lineTo(_[T][0],e.y+_[T][1]*p);a.closePath().fill({color:w,alpha:e.opacity})}else{a.moveTo(_[0][0],e.y-_[0][1]*p);for(const T of _)a.lineTo(T[0],e.y-T[1]*p);a.stroke({width:Math.max(1,e.bar*.6),color:w,alpha:e.opacity,join:"round",cap:"round"})}}}if(e.showLine){const M=f+e.width*(e.mode==="static"?j((s-m)/b):e.playhead);a.rect(M-1.5,e.y-p-14,3,p*2+28).fill({color:P(e.lineColor),alpha:Math.min(1,e.opacity+.35)*y})}return l.visible=e.glow>0,l.visible&&(l.context=a.context),c.glow.strength=4+e.glow*6,l.alpha=j(e.glow*.6),c}particles(t,e,n,s,o){if(e.kind==="embers")return jn(this,t,{area:"bottom",amount:e.amount,speed:e.speed,height:e.spread,turb:1,wind:e.wind,size:e.size,colorHot:"#fff6d8",color:e.color,color2:e.color2,intensity:1,glow:e.glow*.8,react:e.react,seed:e.seed},n,s,{bass:o?.bass});const i=this.node(t,()=>{const x=new V;return x.blendMode="add",x});i.clear();const c=Math.round(e.amount),a=e.kind,l=P(e.color),u=P(e.color2),d=e.seed*1e3,h=(o?.bass??0)*e.react,f=e.speed,p=e.size,b=e.wind,m=e.glow;for(let x=0;x<c;x++){const g=w=>te(d+x*17.13+w*3.71),S=Ve(l,u,g(1));let v,y,k,M;if(a==="embers"){const w=(3.2+g(2)*3.8)/f,C=(s+g(3)*w)%w,_=C/w;v=g(4)*2100-90+Math.sin(s*(.6+g(5))+g(6)*6.3)*40*e.spread+b*_*420,y=1120-_*(1260*e.spread),k=(2+g(7)*3.6)*p*(1-_*.55)*(1+h*.35),M=Math.sin(Math.PI*_)*(.55+.45*Math.sin(s*(9+g(8)*14)+x))*(.75+h*.3)}else if(a==="snow"){const w=(9+g(2)*8)/f,C=(s+g(3)*w)%w/w;v=g(4)*2100-90+Math.sin(s*(.4+g(5)*.6)+g(6)*6.3)*50+b*C*600,y=-40+C*1180,k=(1.5+g(7)*3.2)*p,M=.55+.45*g(8)}else if(a==="dust")v=((g(4)*2e3+s*(8+g(5)*20)*f*(1+b))%2e3+2e3)%2e3-40,y=((g(6)*1160-s*(4+g(7)*10)*f)%1160+1160)%1160-40,k=(.6+g(8)*1.6)*p,M=(.15+.35*g(9))*(.6+.4*Math.sin(s*2+x));else if(a==="sparkle"){v=g(4)*1920,y=g(6)*1080;const w=Math.pow(Math.max(0,Math.sin(s*(1.2+g(5)*2.5)*f+g(7)*6.3)),10);k=(3+g(8)*7)*p*(1+h*.4),M=w,M>.02&&i.moveTo(v-k*2,y).lineTo(v+k*2,y).moveTo(v,y-k*2).lineTo(v,y+k*2).stroke({width:Math.max(1,k*.25),color:S,alpha:M*n})}else if(a==="bokeh"){v=((g(4)*2200+s*(6+g(5)*12)*f+b*s*20)%2200+2200)%2200-140,y=g(6)*1080+Math.sin(s*.3*f+g(7)*6)*60,k=(30+g(8)*80)*p*(1+h*.25),M=(.08+.14*g(9))*(.7+.3*Math.sin(s*.8+x)),i.circle(v,y,k).fill({color:S,alpha:M*n});continue}else if(a==="rain"){const w=(.7+g(2)*.5)/f,C=(s+g(3)*w)%w/w;v=g(4)*2200-140+b*C*300,y=-60+C*1220,k=p;const _=(28+g(5)*30)*p;i.moveTo(v,y).lineTo(v-b*12,y-_).stroke({width:1.2*k,color:S,alpha:(.25+.35*g(6))*n});continue}else if(a==="stars"){const w=(2.2+g(2)*2)/f,C=(s+g(3)*w)%w/w,_=g(4)*Math.PI*2,T=Math.pow(C,2.2)*1300*e.spread;v=960+Math.cos(_)*T,y=540+Math.sin(_)*T,k=(.6+C*2.4)*p;const F=T*.12*(1+h);i.moveTo(v,y).lineTo(v-Math.cos(_)*F,y-Math.sin(_)*F).stroke({width:k,color:S,alpha:C*n});continue}a!=="sparkle"&&(M<=.01||(m>0&&i.circle(v,y,k*(2.6+m)).fill({color:S,alpha:j(M*.18*m*n)}),i.circle(v,y,k).fill({color:S,alpha:j(M*n)})))}return i}logoIntro(t,e,n){const{clip:s,params:o}=t,i=s.end-s.start,c=t.local,a=Math.max(0,c-(o.delay??0)),l=Math.max(.001,s.in.dur),u=Math.max(.001,s.out.dur),d=i-s.out.dur-(o.delay??0),h=s.in.dur?ut(s.in.ease,a/l):1,f=a>=d?ut(s.out.ease,(a-d)/u):0,p=a>=d?j((a-d)/(u*o.clear)):0,b=ut("power3.inOut",p),m=s.start>.05?ut("power2.out",j(a/.25)):1,x=this.texture(o.logo,n),g=this.node(s.id,()=>{const v=new Q;v.glowS=new K,v.logo=new K,v.mask2=new K,v.band=new K(this.bandTex);for(const y of[v.glowS,v.logo,v.mask2])y.anchor.set(.5);return v.band.anchor.set(.5),v.band.blendMode="add",v.glowS.blendMode="add",v.glowBlur=new it({strength:22,quality:4}),v.glowS.filters=[v.glowBlur],v.blur=new it({strength:0,quality:4}),v.rgb=new ze,v.sweep=new Q,v.sweep.addChild(v.band),v.sweep.mask=v.mask2,v.addChild(v.glowS,v.logo,v.mask2,v.sweep),v});if(x){for(const O of[g.glowS,g.logo,g.mask2])O.texture=x;const v=o.size/Math.max(1,x.width),y=j((a-l)/Math.max(.01,d-l)),k=v*(1+.1*(1-h))*(1+o.drift*y)*(1+o.exitScale*f),M=j(h*(1-f));g.position.set(o.x,o.y);for(const O of[g.glowS,g.logo,g.mask2])O.scale.set(k);g.logo.alpha=M,g.glowS.alpha=j(M*o.glow*.55),g.mask2.alpha=1;const w=o.focus*(1-h)+o.exitBlur*f;g.blur.strength=Math.max(.01,w);const C=o.glitch*10*Math.exp(-a/.22)*(a<l*1.6?1:0),_=te(Math.floor(a*40))>.5?1:-.6;g.rgb.red={x:C*_,y:0},g.rgb.blue={x:-C*_,y:C*.2};const T=[];w>.05&&T.push(g.blur),C>.05&&T.push(g.rgb),g.logo.filters=T.length?T:null;const F=j((a-o.sweepAt)/.8),A=x.width*k,z=x.height*k;g.sweep.visible=o.sweep&&F>0&&F<1&&M>.02,g.sweep.visible&&(g.band.width=A*.42,g.band.height=Math.hypot(A,z)*1.3,g.band.rotation=o.sweepAngle*Math.PI/180,g.band.x=X(-A*.8,A*.8,ut("power2.inOut",F)),g.band.alpha=.95*M),g.visible=M>.001,g.visible&&e.push(g)}const S=o.fadeIn>0?1-ut("power1.out",j(c/o.fadeIn)):0;return{blur:o.blur*(1-b)*m,dim:Math.max(o.dim*(1-b)*m,S)}}destroy(){for(const t of this.pool.values())t.destroy({children:!0});for(const t of this.filters.values())t.destroy();for(const t of this.gen.values())t.destroy(!0);for(const t of this.textures.values())t!==this.scene.texture&&t.destroy(!1);this.bandTex.destroy(!0),this.softDot.destroy(!0)}}const It=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),un=r=>+(+r).toFixed(4),dt=Number.isFinite;function Zn(r){return String(r??"").normalize("NFC").replace(/\\n/g,`
`).replace(/\t/g," ").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,"").split(`
`).map(t=>t.replace(/\s+/g," ").trim()).filter(Boolean).slice(0,3).join(`
`)}function va(r){if(!r||typeof r!="object")return;const t={};return dt(r.scroll)&&(t.scroll=It(r.scroll,.02,3)),typeof r.ease=="string"&&(t.ease=Us(r.ease,"power3.inOut")),dt(r.size)&&(t.size=It(r.size,.4,2.5)),/^#[0-9a-f]{6}$/i.test(r.color)&&(t.color=r.color.toLowerCase()),r.bold===!0&&(t.bold=!0),dt(r.spacing)&&(t.spacing=It(r.spacing,-10,40)),["words","stutter"].includes(r.reveal)&&(t.reveal=r.reveal),Object.keys(t).length?t:void 0}function wa(r,t,e,n){if(!Array.isArray(r))return;const s=Lt(t).length,o=r.filter(i=>i&&dt(Number(i.t))).map(i=>{const c=It(Number(i.t),0,n),a=Number(i.end);return{t:un(c),...dt(a)&&a>c?{end:un(Math.min(a,n))}:{}}});if(!o.length||o.length!==s)return o.length?o:void 0;for(let i=1;i<o.length;i++)o[i].t<o[i-1].t&&(o[i].t=o[i-1].t);return o}function Nl(r,t){const e=t>0?t:1/0,n=(Array.isArray(r)?r:[]).filter(i=>i&&dt(Number(i.t??i.start))).map((i,c)=>({c:i,i:c,t:It(Number(i.t??i.start),0,e)})).sort((i,c)=>i.t-c.t||i.i-c.i),s=new Array(n.length);let o=null;for(let i=n.length-1;i>=0;i--)s[i]=o,n[i].c.role!=="bg"&&(o=n[i].t);return n.map(({c:i,t:c},a)=>{const l=Zn(i.textEn??i.text).slice(0,500),u=s[a]==null?null:{t:s[a]},d=Number(i.end),h=dt(d)&&d>c?Math.min(d,e):Math.min(e,u?.t??e,i.role==="bg"?c+4:1/0),f={...i,id:typeof i.id=="string"&&i.id?i.id.slice(0,100):globalThis.crypto.randomUUID(),t:c,start:c,end:Math.max(c,h),text:l};delete f.textEn;const p=Zn(i.sub).split(`
`).slice(0,2).join(`
`).slice(0,300);p?f.sub=p:delete f.sub,f.kind=String(i.kind||"phrase").slice(0,40),f.confidence=It(Number(i.confidence)||0),f.provenance=String(i.provenance||"imported").slice(0,100),f.reviewed=i.reviewed===!0,i.pinned===!0?f.pinned=!0:delete f.pinned;const b=va(i.style);b?f.style=b:delete f.style;const m=wa(i.words,l,c,e);m?f.words=m:delete f.words,i.role==="bg"?f.role="bg":delete f.role,i.singer==="2"||i.singer===2?f.singer="2":delete f.singer,i.stanza===!0||i.breakBefore===!0?f.stanza=!0:delete f.stanza,delete f.breakBefore,dt(Number(i.conf))?f.conf=+It(Number(i.conf)).toFixed(3):delete f.conf;const x=gs(i.align);return x?f.align=x:delete f.align,f})}const Sa=r=>Array.isArray(r.words)&&r.words.length===Lt(r.text).length&&r.words.every(t=>dt(t.t));function Ma(r){let t=2166136261;const e=n=>{t=Math.imul(t^(n|0),16777619)>>>0};for(const n of r){e(Math.round(n.t*1e4)),e(Math.round((n.end??-1)*1e4)),e(n.role==="bg"?7:n.singer==="2"?5:3);const s=String(n.text??"");e(s.length);for(let c=0;c<s.length;c++)e(s.charCodeAt(c));const o=n.words;if(Array.isArray(o)){e(o.length);for(const c of o)e(Math.round((c?.t??-1)*1e4)),e(Math.round((c?.end??-1)*1e4))}const i=n.style;i&&(e(Math.round((i.scroll??0)*1e3)),e(i.reveal==="stutter"?2:i.reveal?1:0),e(String(i.ease??"").length)),n.sub&&e(String(n.sub).length)}return t=(t^r.length)>>>0,t}function wn(r,t,e,n){const s=Ma(t)+"/"+e,o=r.get(t);if(o&&o.sig===s)return o.v;const i=n();return r.set(t,{sig:s,v:i}),i}function es(r,t,e,n){const s=r.style?.reveal;if(!s||e>(r.end??r.t+8)+.2)return r.text;if(e<r.t)return"";const o=Ht(r,t,n),i=Ne(r.text);let c=0;for(;c<o.length&&o[c].t<=e;)c++;return!c||!i.length?"":s==="stutter"?i[Math.min(c,i.length)-1].w:r.text.slice(0,i[Math.min(c,i.length)-1].b)}const ka=new WeakMap;function ns(r){return r.some(t=>t.role==="bg")?wn(ka,r,"",()=>_a(r)):r}function _a(r){const t=[],e=new Map,n=r.filter(s=>s.role!=="bg");for(const s of r){if(s.role!=="bg"){t.push(s);continue}let o=null;for(const i of n){if(i.t>s.t+.05)break;i.end>s.t+.05&&(o=i)}o?(e.has(o)||e.set(o,[]),e.get(o).push(s)):t.push(s)}return t.map(s=>e.has(s)?{...s,echoes:e.get(s)}:s)}const Ca=r=>r.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,"").toUpperCase();function Ta(r,t=2){const e=String(r??"").trim().split(/\s+/).filter(Boolean);if(e.length<t)return null;const n=e.map(Ca);return n[0]&&n.every(s=>s===n[0])?e:null}function Ll(r,t=2,e=()=>globalThis.crypto.randomUUID()){const n=Ta(r.text);if(!n||n.length<=t||!Sa(r))return null;const s=[];for(let o=0;o<n.length;o+=t){const i=r.words.slice(o,o+t),c=i.at(-1),a=r.words[o+t],l={...r,id:o?e():r.id,t:i[0].t,start:i[0].t,text:n.slice(o,o+t).join(" "),words:i.map(u=>({...u})),end:un(dt(c.end)?c.end:a?.t??r.end)};o&&(delete l.stanza,delete l.sub),s.push(l)}return s.at(-1).end=Math.max(s.at(-1).end,r.end),s}function $l(r,t){const e=r.metadata??{};return{lyrics:r.lyrics??[],sections:r.sections??[],bpm:r.bpm,beatOffset:r.beatOffset,lyricOffset:r.lyricOffset||0,meta:{title:e.displayTitle||e.title||"",artist:e.artist||"",album:e.album||"",feat:e.feat||"",year:e.year||"",credits:e.credits||""},media:{duration:t}}}const Aa=["intro","verse","pre","chorus","bridge","drop","break","outro"];function Hl(r,t){const e=t>0?t:1/0,n=(Array.isArray(r)?r:[]).filter(s=>s&&dt(Number(s.start))).map(s=>({id:typeof s.id=="string"&&s.id?s.id.slice(0,100):"s-"+Math.round(Number(s.start)*1e3),start:It(Number(s.start),0,e),end:It(dt(Number(s.end))?Number(s.end):e,0,e),kind:Aa.includes(s.kind)?s.kind:"verse",label:typeof s.label=="string"?s.label.normalize("NFC").slice(0,40):""})).sort((s,o)=>s.start-o.start);for(let s=0;s<n.length;s++){const o=n[s+1];o?n[s].end=o.start:dt(e)&&(n[s].end=Math.max(n[s].end,e))}return n.filter(s=>s.end-s.start>.2)}const Vl=(r,t)=>(r??[]).find(e=>t>=e.start&&t<e.end)??null,Fa=new WeakMap,Pn=new WeakMap;let za=0;const Ia=r=>{if(!r||typeof r!="object")return 0;let t=Pn.get(r);return t||(t=++za,Pn.set(r,t)),t};function Re(r,t=0,e){return wn(Fa,r,t+"/"+Ia(e),()=>Oa(r,t,e))}function Oa(r,t,e){const n=[],s=[];return r.forEach((o,i)=>{o.role!=="bg"&&n.push({t:o.t+t,strength:1});const c=Ht(o,r[i+1],e);for(const a of c)s.push({t:a.t+t,strength:o.role==="bg"?.55:.85})}),s.sort((o,i)=>o.t-i.t),{line:n,word:s}}const se=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Wa=[["sine.inOut","부드럽게"],["power2.out","천천히 멈춤"],["power3.inOut","강한 S"],["power1.inOut","약한 S"],["linear","일정한 속도"]],pt=(r,t,e,n,s,o,i,c)=>({k:r,l:t,t:"n",d:e,min:n,max:s,step:o,g:i,note:c}),Ke=(r,t,e,n,s,o)=>({k:r,l:t,t:"s",d:e,o:n,g:s,note:o}),tr=(r,t,e,n,s)=>({k:r,l:t,t:"b",d:e,g:n,note:s}),ql=[["time","타이밍"],["gap","간주 · 등장 · 끝"],["look","강조"]],Sn=[pt("lead","가사 표시 앞당김 (ms)",0,-300,600,5,"time","보이는 가사만 앞당깁니다. 가사 시간·타임라인은 그대로, 출력에 적용됩니다. 헤드셋 지연은 🎧 칩(미리보기 전용)에서 따로 맞춥니다."),pt("arrive","줄 시작에 와 있는 정도",.85,.3,1,.01,"time","1 = 예전 방식(줄 시작 순간에 스크롤이 끝남). 낮을수록 일찍 출발해 박에 앉습니다."),pt("rest","짧은 간주에서 현재 줄 낮추기",.45,0,1,.01,"gap","줄이 끝나고 다음 줄까지 비면 띠·글자를 낮춰 쉬는 느낌을 줍니다."),pt("restMin","쉬기 시작하는 빈 시간 (초)",2.5,.8,10,.1,"gap"),tr("gaps","긴 간주에는 가사를 비움",!0,"gap","간주 최소 길이 이상 비면 목록이 떠났다가 다음 줄 전에 돌아옵니다."),pt("gapMin","긴 간주 최소 길이 (초)",9,3,40,.5,"gap"),Ke("outMode","떠나는 방식 (간주 · 마지막 줄 뒤)","rise",[["stay","그대로 머무름"],["rise","천천히 위로 올라감"],["sink","아래로 가라앉음"],["fade","제자리에서 사라짐"]],"gap"),pt("outDelay","떠나기 시작 (줄 끝 뒤, 초)",1.4,0,12,.1,"gap"),pt("outDur","떠나는 길이 (초)",2.6,.3,15,.1,"gap"),pt("outDist","이동 거리 (줄)",4,0,12,.5,"gap"),Ke("outEase","떠나는 움직임","sine.inOut",Wa,"gap"),Ke("inMode","등장 (첫 줄 · 간주 뒤)","rise",[["show","미리 보임 (예전 방식)"],["rise","아래에서 올라옴"],["fall","위에서 내려옴"],["fade","제자리에서 나타남"]],"gap"),pt("inLead","등장 시작 (줄 몇 초 전)",1.1,0,8,.1,"gap"),pt("inDur","등장 길이 (초)",.9,.1,6,.05,"gap"),pt("inDist","등장 거리 (줄)",2,0,10,.5,"gap"),pt("wordPop","단어 시작 강조",.35,0,1,.01,"look","단어가 불릴 때 현재 줄이 살짝 밝아지고 커집니다 (채움 아님). 단어 시간이 없으면 추정값을 씁니다."),tr("echoes","배경 보컬을 리드 아래에 작게",!0,"look","겹치는 배경 보컬 줄을 따로 스크롤하지 않고 리드 줄 아래에 붙입니다.")];Object.fromEntries(Sn.map(r=>[r.k,r]));const rs=Object.fromEntries(Sn.map(r=>[r.k,r.d])),Ba={...rs,lead:0,arrive:1,rest:0,gaps:!1,outMode:"stay",inMode:"show",wordPop:0,echoes:!0};function Ea(r){if(!r||typeof r!="object")return;const t={v:1};for(const e of Sn){const n=r[e.k];if(n!=null)if(e.t==="n"&&Number.isFinite(Number(n))){const s=se(Number(n),e.min,e.max);s!==e.d&&(t[e.k]=s)}else(e.t==="b"&&typeof n=="boolean"&&n!==e.d||e.t==="s"&&e.o.some(s=>s[0]===n)&&n!==e.d)&&(t[e.k]=n)}return t}const ss=r=>r&&typeof r=="object"?{...rs,...Ea(r)}:{...Ba};function is(r,t,e,{arrive:n=1,reduced:s=!1}={}){let o=0,i=r.length-1,c=-1;for(;o<=i;){const d=o+i>>1;r[d].t<=t?(c=d,o=d+1):i=d-1}const a=r[c+1];if(a){const d=a.style,h=c>=0?r[c].t:-1/0,f=Math.min(s?Math.min(.12,e):d?.scroll??e,c>=0?(a.t-h)*.7:1/0),p=a.t-f*n;if(t>=p){const b=ut(d?.ease??"power3.inOut",se((t-p)/Math.max(.001,f)));return Math.max(0,c)+(c>=0?b:0)}}if(c<0)return 0;const l=r[c],u=r[c-1];if(u&&n<1){const d=l.style,h=Math.min(s?Math.min(.12,e):d?.scroll??e,(l.t-u.t)*.7),f=l.t-h*n;if(t<f+h)return c-1+ut(d?.ease??"power3.inOut",se((t-f)/Math.max(.001,h)))}return c}const Da=new WeakMap;function Ra(r,t){return wn(Da,r,t.gaps+"/"+t.gapMin,()=>xs(r.filter(e=>e.role!=="bg").map(e=>({t:e.t,end:e.end})),{gaps:t.gaps,gapMin:t.gapMin}))}function os(r,t,e,n){const s={y:0,alpha:1,rest:0,pop:0};if(!r.length)return s;if(e.outMode!=="stay"||e.inMode!=="show"){const o=Ra(r,e),i=ms(t,o,{...e,outFade:1});s.y=i.y,s.alpha=i.alpha}if(e.rest>0){let o=0,i=r.length-1,c=-1;for(;o<=i;){const u=o+i>>1;r[u].t<=t?(c=u,o=u+1):i=u-1}const a=r[c],l=r.slice(c+1).find(u=>u.role!=="bg");if(a&&a.role!=="bg"){const u=a.end;if((l?.t??1/0)-u>=e.restMin&&t>u){const h=se((t-u-.25)/.5),f=l?se((l.t-.45-t)/.45):1;s.rest=e.rest*Math.min(h,f)}}}if(e.wordPop>0&&n?.length){let o=0,i=n.length-1,c=-1;for(;o<=i;){const a=o+i>>1;n[a].t<=t?(c=a,o=a+1):i=a-1}if(c>=0){const a=t-n[c].t;s.pop=e.wordPop*(n[c].strength??1)*se(a/.035)*Math.exp(-a/.16)}}return s}const vt=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Ye=r=>{const t=Math.sin(r*127.13+43.2)*43758.5453;return t-Math.floor(t)},he=740;let Yt={key:"",text:"",size:32},je=null;function Ga(r,t){const e=(o=>(je??=new OffscreenCanvas(8,8).getContext("2d"),je.font="700 32px "+Te,je.measureText(o).width));if(e(r)<=he)return{text:r,size:32};const n=bs(r,he,e,2,{slack:1.25});if(n.length===2){const o=Math.max(...n.map(e));return{text:n.join(`
`),size:Math.max(22,Math.round(32*Math.min(.9,he/o)))}}const s=Math.max(22,Math.floor(32*he/e(r)));return{text:s>22?r:ys(r,he*32/22,e),size:s}}const Te='Pretendard, "Yu Gothic UI", Meiryo, "Malgun Gothic", "Apple SD Gothic Neo", Arial, sans-serif',Ua={light:"",panel:"#000000",panelAlpha:.42,strip:"",stripAlpha:.34,text:"#ffffff",textDim:"#ffffff",textStroke:"#000000",ridge:"#060606",shadow:"#000000",shadowAlpha:.35,border:"#000000",borderAlpha:0,shade:"#000000",shadeAlpha:.2,bgTint:"#ffffff",dust:"#ffffff",vignette:"#000000",vignetteAlpha:.42,sweep:""},Na={kickShake:1,kickFlash:1,bgZoom:1.7,bgPunch:1,sway:1,combHeight:1,specks:1,titleShow:!0,artistShow:!0,lineSize:1,linePitch:1,scrollTime:.18};function La(r){const t={};t.layer=new Q,r.fxBack.parent.addChildAt(t.layer,r.fxBack.parent.getChildIndex(r.fxBack)),t.specks=[];for(let e=0;e<90;e++){const n=new K(r.fx.softDot);n.anchor.set(.5),n.blendMode="add",t.layer.addChild(n),t.specks.push(n)}t.flash=new K(r.fx.softDot),t.flash.anchor.set(.5),t.flash.blendMode="screen",t.flash.tint=16777215,r.back.addChild(t.flash),t.motion=new fr({velocity:{x:0,y:0},kernelSize:15}),t.title=new Mt({text:"",style:{fontFamily:Te,fontSize:32,fontWeight:"700",fill:16777215,dropShadow:{color:16742973,alpha:.85,blur:9,distance:0}},resolution:2}),t.title.anchor.set(0,.5),r.panel.addChild(t.title),t.artist=new Mt({text:"",style:{fontFamily:Te,fontSize:30,fontWeight:"500",fill:16777215},resolution:2}),t.artist.anchor.set(.5),r.lines.addChild(t.artist),t.lines=[];for(let e=0;e<17;e++){const n=new Mt({text:"",style:{fontFamily:Te,fontSize:31,fontWeight:"500",fill:16777215,align:"center",lineHeight:55,dropShadow:{color:0,alpha:.55,blur:3,distance:1,angle:Math.PI/2}},resolution:2});n.anchor.set(.5,0),r.lines.addChild(n),t.lines.push(n)}return r.ikxe=t,t}function $a(r,t){let e=0,n=r.length;for(;e<n;){const s=e+n>>1;r[s].t<=t?e=s+1:n=s}return e-1}function Ha(r,t,e,n,s,o,i){const c=t.hz||60,a=t.spectrum.length,l=vt(Math.floor(e*c),0,a-1),u=Math.min(58,t.spectrum[0].length),d=m=>{let x=0;for(let g=0;g<=7&&l-g>=0;g++)x=Math.max(x,t.spectrum[l-g][m]*Math.exp(-g/(c*.1)));return x},h=150,f=750/h,p=2.1,b=o.combHeight;r.rect(-378,-378,756,756);for(let m=0;m<4;m++){const x=new Float32Array(h);for(let S=0;S<h;S++){const y=((S+.5)/h*.85+m*.29)%1,k=Math.floor(Math.pow(y,1.6)*(u-1));x[S]=d(k)}const g=new Float32Array(h);for(let S=0;S<h;S++){let v=0,y=0;for(let k=-7;k<=7;k++){const M=S+k;if(M<0||M>=h)continue;const w=Math.exp(-(k*k)/18);v+=x[M]*w,y+=w}g[S]=v/y}for(let S=0;S<h;S++){const v=(S+.5)/h,y=Math.pow(Math.sin(Math.PI*v),.35),k=.55+.45*Math.sin(v*Math.PI*2*(1+m*.5)+m*1.7+e*.4),M=n.bassSweep?.length?bn(n.bassSweep,m===0||m===1?v:1-v)*80:0,w=(3+y*(Math.pow(g[S],1.35)*70*k+n.bass*14*k+s*42*k+M))*b,C=-375+S*f+(f-p)/2;m===0?r.rect(C,-378-w,p,w):m===1?r.rect(378,C,w,p):m===2?r.rect(-C-p,378,p,w):r.rect(-378-w,-C-p,w,p)}}r.fill({color:i})}function Va(r,t,e,n,s,o,i,c){const a=r.ikxe??La(r),l={...Na,...e.ikxe??{}},u=i.reduced?.15:1,d=o.kick??[],h=$a(d,t-(i.syncOffset||0)/1e3),f=h>=0?d[h]:null,p=f?t-(i.syncOffset||0)/1e3-f.t:9,b=f?vt((f.strength??.8)*1.15,.35,1):0,m=h%2?1:-1,x=vt(p/.045),g=p<1.2?b*x*Math.exp(-p/.17):0,S=p<1?b*vt(p/.025)*Math.exp(-p/.11)*Math.cos(2*Math.PI*6.5*p):0;r.world.position.set(730,535),r.world.rotation=0,r.world.scale.set(1);const v=2100*l.bgZoom*(1+.055*l.bgPunch*g*u);Ge(r.background,v),r.background.x=960+Math.sin(t*.09)*30*u+m*22*l.bgPunch*g*u,r.background.y=560+Math.sin(t*.12)*20*u,r.background.rotation=0,r.background.tint=16777215,r.shade.alpha=r.shadeAlpha??.2;const y=vt(g*l.kickFlash);r.baseAdjust={brightness:.78+1.15*y,saturation:1-.38*y,contrast:1+.1*y,gamma:1+.35*y},a.flash.position.set(960,540),a.flash.width=3400,a.flash.height=2400,a.flash.alpha=.55*y,r.light.alpha=0;const M=((1.3+1.6*Math.sin(t*.7)+.7*Math.sin(t*1.9+1))*l.sway+m*6*S*l.kickShake)*Math.PI/180*u;r.artGroup.rotation=M,r.artGroup.scale.set(1+.015*y*l.kickShake),r.artGroup.x=490+Math.sin(t*.53)*7*l.sway*u+m*16*S*l.kickShake*u,r.artGroup.y=540+Math.sin(t*.41+2)*7*l.sway*u-6*Math.abs(S)*l.kickShake*u;const w=m*6*l.kickShake*b*Math.exp(-p/.11)*(-2*Math.PI*6.5*Math.sin(2*Math.PI*6.5*p))*Math.PI/180,C=Math.abs(w)*.016*380*u;C>.6&&p<.5&&!i.reduced?(a.motion.velocity={x:C*Math.cos(M),y:C*Math.sin(M)*.4},r.coverBase=[a.motion]):r.coverBase=null,r.bloom.bloomScale=.06*i.glow,r.bloom.brightness=1,r.smear.enabled=!1,r.rgb.red={x:0,y:0},r.rgb.blue={x:0,y:0},r.bars.clear(),r.bars.visible=i.spectrum,i.spectrum&&Ha(r.bars,n,t,s,g,l,parseInt(r.pal.ridge.slice(1),16));const _=i.particles===!1?0:l.specks;a.layer.visible=_>0,_>0&&a.specks.forEach((q,Y)=>{const H=.25+Ye(Y+3)*.75;q.x=(Ye(Y+11)*2100+t*(6+H*16)*u)%2100-90,q.y=(Ye(Y+29)*1240+t*(10+H*22)*u)%1240-80;const lt=(3+H*H*16)*(1+.35*y);q.width=q.height=lt,q.alpha=vt((.18+.5*H)*(.65+.35*Math.sin(t*1.7+Y*2.1))*_),q.tint=parseInt(r.pal.dust.slice(1),16)}),r.dust.clear();const T=ss(e.lyricMotion),F=e.lyrics,A=T.echoes?ns(F):F,z=t-(e.lyricOffset||0)/1e3+T.lead/1e3,O=i.subShow!==!1,B=`
`,G=q=>q?(q.text||" ")+(O&&q.sub?B+q.sub:""):" ",E=q=>q?G(q).split(B).length:1,R=ge(A,z),$=i.animateLyrics===!1?Math.max(0,R):is(A,z,l.scrollTime,{arrive:T.arrive}),L=os(A,z,T,T.wordPop>0?Re(F,0,n).word:null),W=55*l.linePitch,N=31*i.text*l.lineSize,D=Math.floor($),Z=$-D,tt=q=>{let Y=0;if(q>=D)for(let H=D;H<q;H++)Y+=E(A[H]);else for(let H=q;H<D;H++)Y-=E(A[H]);return Y},Qt=A[D],bt=E(Qt),at=Z*bt+(bt-1)/2*(1-Z)+(E(A[D+1])-1)/2*Z-L.y,be=Math.max(1,Math.round(bt*(1-Z)+E(A[D+1])*Z));r.strip.clear().rect(1026,540-be*W/2-8,764,be*W+16).fill({color:r.stripColor,alpha:(r.pal.stripAlpha+s.mids*.03)*(1-.45*L.rest)*(.35+.65*L.alpha)});for(let q=0;q<a.lines.length;q++){const Y=D+q-7,H=a.lines[q],lt=A[Y];if(H.visible=!!lt,!lt)continue;const ae=tt(Y)-at,le=540+(ae-.5)*W,Le=E(lt),ot=ae+(Le-1)/2,Dt=lt.style?.reveal?(es(lt,A[Y+1],z,n)||" ")+(O&&lt.sub?B+lt.sub:""):G(lt);H.text!==Dt&&(H.text=Dt);const Tt=lt.style,At=vt(1-Math.abs(Y-$)),Jt=At*(1-L.rest),ce=lt.role==="bg"?.85:1;H.style.fontSize=Math.round(N*(Tt?.size??1)*ce),H.style.lineHeight=W,H.style.fontWeight=Jt>.5||Tt?.bold?"700":"500",H.style.letterSpacing=Tt?.spacing??0,H.position.set(1408,le);const ye=Math.min(1,720/Math.max(1,H.width/H.scale.x));H.scale.set(ye*(1+L.pop*.06*At*At));const ve=Math.abs(ot);H.alpha=vt(1.05-Math.max(0,ve-2.2)*.16-L.rest*.3*(1-At))*vt((7.3-ve)/1.2)*L.alpha*(ce<1?.85:1),H.tint=Tt?.color?parseInt(Tt.color.slice(1),16):Jt>.5?r.textTint:r.dimTint}const Vt=e.metadata?.displayTitle??e.metadata?.title??"";a.title.visible=l.titleShow&&!!Vt,Yt.key!==Vt&&(Yt={key:Vt,...Ga(Vt)}),a.title.text!==Yt.text&&(a.title.text=Yt.text),a.title.style.fontSize!==Yt.size&&(a.title.style.fontSize=Yt.size,a.title.style.lineHeight=Math.round(Yt.size*1.12)),a.title.position.set(1031,128),a.title.style.dropShadow.color=r.coverAccent??16742973;const yt=e.metadata?.artist??"";if(a.artist.visible=l.artistShow&&!!yt&&!!A.length,a.artist.visible){a.artist.text!==yt&&(a.artist.text=yt);const q=tt(0)-at-4;a.artist.position.set(1408,540+q*W),a.artist.alpha=vt(.55*vt((7-Math.abs(q))/1.2))*L.alpha,a.artist.style.fontSize=Math.round(N*.97)}return r.sweep.clear(),{active:ge(F,z-T.lead/1e3),position:$}}const qa=[["scroll","클래식 스크롤"],["impact","임팩트 · 보컬 촙"],["stack","단어 스택"],["minimal","미니멀 두 줄"]],er=r=>qa.some(t=>t[0]===r),pe=(r,t=0,e=1)=>Math.min(e,Math.max(t,r));function Ka(r,t){let e=0,n=r.length-1,s=-1;for(;e<=n;){const o=e+n>>1;r[o].t<=t?(s=o,e=o+1):n=o-1}for(;s>=0&&r[s].role==="bg";)s--;return s}const Ya=(r,t)=>{for(let e=t+1;e<r.length;e++)if(r[e].role!=="bg")return r[e];return null},nr=new WeakMap;function ja(r,t,e){const n=(t?.t??"")+"|"+r.t+"|"+r.end+"|"+r.text,s=nr.get(r);if(s&&s.key===n&&s.a===e)return s.v;const o=Ht(r,t,e);return nr.set(r,{key:n,a:e,v:o}),o}const rr=(r,t=.11)=>r>=0&&Number.isFinite(r)?pe(r/.018)*Math.exp(-r/t):0;function Xa(r,t,e,{hold:n=1.6}={}){const s=Ka(r,t);if(s<0)return{i:-1,cue:null,next:r.find(b=>b.role!=="bg")??null,words:[],shown:0,lastAge:1/0,alpha:0,enter:0,exit:0,prev:null,prevAge:1/0};const o=r[s],i=Ya(r,s),c=ja(o,i,e),a=c.map(p=>({text:p.w,t:p.t,end:p.end,age:t-p.t,on:p.t<=t+1e-6}));let l=0;for(;l<a.length&&a[l].on;)l++;const u=Math.max(o.end??c.at(-1)?.end??o.t+2,c.at(-1)?.end??0),d=t-(u+n),h=i&&i.t-t<.05?1:1-pe(d/.45);let f=null;for(let p=s-1;p>=0;p--)if(r[p].role!=="bg"){f=r[p];break}return{i:s,cue:o,next:i,words:a,shown:l,lastAge:l?t-a[l-1].t:1/0,alpha:h,enter:pe((t-o.t)/.32),exit:pe(d/.45),prev:f,prevAge:t-o.t}}function Qa(r,t=6){const e=r.words.slice(0,Math.max(1,r.shown));return e.slice(Math.max(0,e.length-t))}function Ja(r,t){const e=er(r)?r:"scroll";let n=null,s=0;for(const o of t??[])o.clip?.type==="lyricDesign"&&o.mix>s&&er(o.params?.design)&&(n=o.params.design,s=o.mix);return!n||n===e?{base:e,over:null,mix:0}:{base:e,over:n,mix:pe(s)}}const Za=new URL(""+new URL("r3dshift-logo-CM4wIaag.png",import.meta.url).href,import.meta.url).href;Ns.parseEase("power3.inOut");const Kl={bassDrive:1,look:"fidelity",autoSync:!0,syncOffset:0,sectionGain:1,worldGain:1,impactGain:1,optics:1,mass:1,flow:.55,grade:.8,geometry:"joined",animateLyrics:!0,cinema:1,bass:1,camera:.7,glow:.65,text:1,scroll:.48,spectrum:!0,particles:!0,lyrics:!0,reduced:!1,subShow:!0,subScale:.58,subOpacity:.85,subPlace:"below",subColor:""};function ge(r,t){let e=0,n=r.length-1,s=-1;for(;e<=n;){let o=e+n>>1;r[o].t<=t?(s=o,e=o+1):n=o-1}return s}const hn={light:"",panel:"#010612",panelAlpha:.62,strip:"#c5ddff",stripAlpha:.23,text:"#ffffff",textDim:"#c0cbd8",textStroke:"#071226",ridge:"#030407",shadow:"#010612",shadowAlpha:.65,border:"#d5edff",borderAlpha:0,shade:"#04132c",shadeAlpha:.35,bgTint:"#ffffff",dust:"#e5f5ff",vignette:"#000614",vignetteAlpha:.63,sweep:""},Pa={v3:new WeakMap,ikxe:new WeakMap},tl=r=>r?.template==="ikxe"?Ua:hn;function el(r){const t=r.colors,e=r.template==="ikxe"?"ikxe":"v3",n=Pa[e];if(t&&n.has(t))return n.get(t);const s=tl(r),o={...s};for(const[i,c]of Object.entries(s)){const a=t?.[i];typeof c=="number"?Number.isFinite(a)&&(o[i]=Math.max(0,Math.min(1,a))):/^#[0-9a-f]{6}$/i.test(a??"")&&(o[i]=a.toLowerCase())}return t&&n.set(t,o),o}const nl=(r,t,e)=>{if(!/^#[0-9a-f]{6}$/i.test(t))return r;if(!/^#[0-9a-f]{6}$/i.test(r))return e>.5?t:r;const n=parseInt(r.slice(1),16),s=parseInt(t.slice(1),16),o=i=>Math.round((n>>i&255)+((s>>i&255)-(n>>i&255))*e);return"#"+(o(16)<<16|o(8)<<8|o(0)).toString(16).padStart(6,"0")};function sr(r,t,e){if(e=Math.round(Math.max(0,Math.min(1,e))*60)/60,e<=0)return r;const n={...r};for(const s of Object.keys(hn)){const o=t?.[s];o==null||o===""||(typeof hn[s]=="number"?Number.isFinite(o)&&(n[s]=(r[s]??o)+(o-(r[s]??o))*e):n[s]=nl(r[s]||o,o,e))}return n}const ir={blue:7786495,violet:11969279,pink:16751307,green:9365447,red:16734810,gold:16762967},or=(r,t)=>Math.round((r>>16&255)*t)<<16|Math.round((r>>8&255)*t)<<8|Math.round((r&255)*t),Xe=r=>{const t=Math.sin(r*127.13+43.2)*43758.5453;return t-Math.floor(t)};function rl(r,t,e){const n=r.fx?.autoSync!==!1;return{kick:r.kickEvents??(n?t.creatorScore?.kickEvents:t.kickEvents)??[],snare:r.snareEvents??t.creatorScore?.snareEvents??[],hat:r.hatEvents??t.creatorScore?.hatEvents??[],drop:r.drops??t.drops??[],get line(){return Re(r.lyrics??[],(r.lyricOffset||0)/1e3,t).line},get word(){return Re(r.lyrics??[],(r.lyricOffset||0)/1e3,t).word},bpm:r.bpm,beatOffset:r.beatOffset,bass:e?.bass??0}}let sl;function il(){return sl??=Promise.all([["Regular",400],["SemiBold",600],["Bold",700]].map(async([r,t])=>{try{const e=new FontFace("Pretendard",`url(./fonts/Pretendard-${r}.woff2)`,{weight:String(t)});document.fonts.add(await e.load())}catch{}}))}function Ge(r,t){const e=r.texture,n=(e?.width||1)/(e?.height||1);r.width=t*Math.max(1,n),r.height=t*Math.max(1,1/n)}const ar=new WeakMap;function Ae(r){if(!r?.source)return r;const t=r.width,e=r.height;if(Math.abs(t-e)<2)return r;let n=ar.get(r);if(n)return n;const s=Math.min(t,e);return n=new mt({source:r.source,frame:new Oe(r.frame.x+(t-s)/2,r.frame.y+(e-s)/2,s,s)}),ar.set(r,n),n}async function ol(r){const t=new Image;return t.src=r,await t.decode(),t}class as{async init(t,e,n=1920,s={}){this.baked=new Map,await Promise.all([il(),ia("./"),Ts().catch(()=>null)]),this.app=new Ls,await this.app.init({canvas:t,width:n,height:n*9/16,preference:"webgl",antialias:!0,autoStart:!1,background:"#03091a",preserveDrawingBuffer:!s.preview,powerPreference:"high-performance",resolution:1}),this.app.stop(),this.root=new Q,this.app.stage.addChild(this.root),this.resize(n),this.content=new Q,this.root.addChild(this.content),this.world=new Q,this.world.pivot.set(730,535),this.content.addChild(this.world),this.backWrap=new Q,this.world.addChild(this.backWrap),this.back=new Q,this.backWrap.addChild(this.back),this.bgBlur=new it({strength:5,quality:3}),this.bgAdjust=new ke,this.bgAdjust.enabled=!1,this.background=new K,this.background.anchor.set(.5),this.background.position.set(960,540),this.bgBlur.enabled=!1,this.background.filters=[this.bgBlur],this.back.addChild(this.background),this.backgroundB=new K,this.backgroundB.anchor.set(.5),this.backgroundB.filters=[this.bgBlur],this.backgroundB.visible=!1,this.back.addChild(this.backgroundB),this.backFx=new K(mt.WHITE),this.backFx.visible=!1,this.back.addChild(this.backFx),this.shade=new V().rect(-180,-180,2280,1440).fill({color:267052,alpha:.35}),this.back.addChild(this.shade),this.bgFill=new K,this.bgFill.anchor.set(.5),this.bgFill.visible=!1,this.bgMain=new K,this.bgMain.anchor.set(.5),this.bgMain.visible=!1,this.backWrap.addChild(this.bgFill,this.bgMain);const o=document.createElement("canvas");o.width=o.height=512;const i=o.getContext("2d"),c=i.createRadialGradient(256,256,0,256,256,256);c.addColorStop(0,"#e0f7ff"),c.addColorStop(.12,"#75c9ffb0"),c.addColorStop(.5,"#3176d83a"),c.addColorStop(1,"#102cff00"),i.fillStyle=c,i.fillRect(0,0,512,512),this.light=new K(mt.from(o)),this.light.anchor.set(.5),this.light.position.set(920,620),this.light.width=1450,this.light.height=1200,this.light.blendMode="screen",this.world.addChild(this.light),this.atmosphere=new ea(this.back),this.world.addChild(this.atmosphere.layer),this.dust=new V,this.world.addChild(this.dust),this.fxBack=new Q,this.world.addChild(this.fxBack),this.artGroup=new Q,this.artGroup.position.set(490,540),this.world.addChild(this.artGroup),this.shadow=new V().rect(-385,-385,770,770).fill({color:67090,alpha:.65}),this.shadow.filters=[new it({strength:18,quality:3})],this.artGroup.addChild(this.shadow),this.shadow.cacheAsTexture?.(!0),this.bars=new V,this.artGroup.addChild(this.bars),this.coverHolder=new Q,this.artGroup.addChild(this.coverHolder),this.cover=new K,this.cover.anchor.set(.5),this.coverHolder.addChild(this.cover),this.coverB=new K,this.coverB.anchor.set(.5),this.coverB.visible=!1,this.coverHolder.addChild(this.coverB),this.coverMask=new V().rect(-375,-375,750,750).fill(16777215),this.coverMask.visible=!1,this.artGroup.addChild(this.coverMask),this.bloom=new Ue({threshold:.78,bloomScale:.15,brightness:1,blur:4,quality:3}),this.rgb=new ze({red:{x:0,y:0},green:{x:0,y:0},blue:{x:0,y:0}}),this.smear=new it({strength:1,quality:1}),this.smear.enabled=!1,this.coverHolder.filters=[this.bloom,this.smear,this.rgb],this.border=new V().rect(-375,-375,750,750).stroke({width:1,color:14020095,alpha:.28}),this.artGroup.addChild(this.border),this.panel=new Q,this.content.addChild(this.panel),this.panelBg=new V().rect(1026,151,764,770).fill({color:67090,alpha:.62}),this.panel.addChild(this.panelBg),this.strip=new V,this.panel.addChild(this.strip),this.lines=new Q,this.panel.addChild(this.lines),this.mask=new V().rect(1026,151,764,770).fill(16777215),this.panel.addChild(this.mask),this.lines.mask=this.mask,this.texts=[];for(let l=0;l<13;l++){const u=new Mt({text:"",style:{fontFamily:"Arial, sans-serif",fontSize:43,fontWeight:"600",fill:16777215,align:"center",stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.9,blur:3,distance:2,angle:Math.PI/2}},resolution:2});u.anchor.set(.5),this.lines.addChild(u),this.texts.push(u)}this.subs=[];for(let l=0;l<13;l++){const u=new Mt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:25,fontWeight:"600",fill:16777215,align:"center",lineHeight:30,stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.85,blur:3,distance:2,angle:Math.PI/2}},resolution:2});u.anchor.set(.5,0),this.lines.addChild(u),this.subs.push(u)}this.echoTexts=[];for(let l=0;l<13;l++){const u=new Mt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:22,fontStyle:"italic",fontWeight:"600",fill:16777215,align:"center",stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.85,blur:3,distance:2,angle:Math.PI/2}},resolution:2});u.anchor.set(.5,0),u.visible=!1,this.lines.addChild(u),this.echoTexts.push(u)}const a=()=>({fontFamily:"Pretendard, Arial, sans-serif",fontSize:96,fontWeight:"800",fill:16777215,align:"center",lineHeight:104,stroke:{color:463398,width:3},dropShadow:{color:0,alpha:.85,blur:6,distance:3,angle:Math.PI/2}});this.dz=[0,1].map(()=>Array.from({length:8},()=>{const l=new Mt({text:"",style:a(),resolution:1.5});return l.anchor.set(.5),l.visible=!1,this.lines.addChild(l),l})),this.sweep=new V,this.panel.addChild(this.sweep),this.nfTitle=new Mt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:64,fontWeight:"800",fill:16777215,letterSpacing:2,dropShadow:{color:0,alpha:.85,blur:5,distance:2,angle:Math.PI/2}},resolution:2}),this.nfArtist=new Mt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:30,fontWeight:"500",fill:16777215,letterSpacing:4,dropShadow:{color:0,alpha:.85,blur:4,distance:2,angle:Math.PI/2}},resolution:2}),this.nfRule=new V;for(const l of[this.nfTitle,this.nfArtist,this.nfRule])l.visible=!1,this.panel.addChild(l);return this.vignette=new K(this.vignetteTexture("#000614",.63)),this.vignette.width=1920,this.vignette.height=1080,this.content.addChild(this.vignette),this.fx=new ya(this),this.content.addChild(this.fx.mid),this.root.addChild(this.fx.top),this.logoImage=await ol(Za).catch(()=>null),await this.setCover(e),this}async setCover(t){const e=new Image;e.src=t,await e.decode(),this.coverColors(e);const n=this.texture;this.texture=mt.from(e),this.cover.texture=Ae(this.texture),this.cover.width=this.cover.height=750,this.background.texture=this.bake(this.texture),n&&(this.baked.get(n)?.destroy(!0),this.baked.delete(n),n.destroy(!0))}coverColors(t){try{const e=document.createElement("canvas");e.width=e.height=40;const n=e.getContext("2d",{willReadFrequently:!0});n.drawImage(t,0,0,40,40);const s=n.getImageData(0,0,40,40).data;let o=0,i=0,c=0,a=0;for(let b=0;b<s.length;b+=4){const m=s[b],x=s[b+1],g=s[b+2],S=Math.max(m,x,g),v=Math.min(m,x,g),y=S?(S-v)/S:0,k=y*y*(S/255);o+=m*k,i+=x*k,c+=g*k,a+=k}a<1&&(o=i=c=180,a=1),o/=a,i/=a,c/=a;const l=Math.max(o,i,c,1),u=235/l,d=o*u,h=i*u,f=c*u,p=(b,m,x)=>Math.round(b+(m-b)*x);this.coverAccent=Math.round(d)<<16|Math.round(h)<<8|Math.round(f),this.coverStrip=p(d,200,.35)<<16|p(h,170,.35)<<8|p(f,160,.35)}catch{this.coverAccent=16742973,this.coverStrip=11568499}}bake(t){if(!t)return t;let e=this.baked.get(t);if(e)return e;const n=new K(t);return n.filters=[new it({strength:Math.max(.5,5*t.width/2100),quality:3})],e=ei.create({width:t.width,height:t.height}),this.app.renderer.render({container:n,target:e,clear:!0}),n.destroy({texture:!1}),this.baked.set(t,e),e}resize(t){this.app.renderer.resize(t,t*9/16),this.root?.scale.set(t/1920)}vignetteTexture(t,e){const n=document.createElement("canvas");n.width=960,n.height=540;const s=n.getContext("2d"),o=s.createRadialGradient(480,260,190,480,270,580),i=Math.round(Math.max(0,Math.min(1,e))*255).toString(16).padStart(2,"0");return o.addColorStop(0,t+"00"),o.addColorStop(1,t+i),s.fillStyle=o,s.fillRect(0,0,960,540),mt.from(n)}applyPalette(t,e=!1){const n=JSON.stringify(t);if(n===this._paletteKey)return;this._paletteKey=n;const s=o=>parseInt(o.slice(1),16);if(this._palInit||(this._palInit=!0,this.shade.clear().rect(-180,-180,2280,1440).fill({color:16777215}),this.shadow.cacheAsTexture?.(!1),this.shadow.clear().rect(-385,-385,770,770).fill({color:16777215}),this.shadow.cacheAsTexture?.(!0),this.border.clear().rect(-374,-374,748,748).stroke({width:2,color:16777215}),this.panelBg.clear().rect(1026,151,764,770).fill({color:16777215}),this._vigWhite=this.vignetteTexture("#ffffff",1),this.vignette.texture?.destroy(!0),this.vignette.texture=this._vigWhite,this.vignette.width=1920,this.vignette.height=1080),this.shade.tint=s(t.shade),this.shadeAlpha=t.shadeAlpha,this.shadow.tint=s(t.shadow),this.shadow.alpha=t.shadowAlpha,this.border.tint=s(t.border),this.border.alpha=t.borderAlpha,this.panelBg.tint=s(t.panel),this.panelBg.alpha=t.panelAlpha,this.vignette.tint=s(t.vignette),this.vignette.alpha=t.vignetteAlpha,!e&&this._strokeKey!==t.textStroke){this._strokeKey=t.textStroke;for(const o of this.texts)o.style.fill=16777215,o.style.stroke={color:s(t.textStroke),width:2}}this.textTint=s(t.text),this.dimTint=s(t.textDim)}paletteAt(t,e,n,s){this._blending=!1;let o={...el(t)};const i=this.fx.swapState(t,s,{muted:new Set(t.trackState?.filter(c=>c?.muted).map(c=>c.index)??[])});if(i&&i.clip.params.autoColors!==!1){const c=n.assetImages?.[i.clip.params.image];if(c){const a=Mn(c).colors,l=i.prev?.params.autoColors!==!1?n.assetImages?.[i.prev?.params.image]:null,u=l?{...o,...Mn(l).colors}:o;o=sr(u,a,i.p),i.p>0&&i.p<1&&(this._blending=!0)}}for(const c of e)c.def.kind==="globals"&&(o=sr(o,c.params,c.mix),c.mix>0&&c.mix<1&&(this._blending=!0));return o}ridgeFor(t){return this._ridgeSrc!==t.ridge&&(this._ridgeSrc=t.ridge,this._ridge=Jr(t.ridge)),this._ridge}applyAccent(t){this.light.tint=t,this.accent=t}renderAt(t,e,n){const s=No(n,t),o=rl(e,n,s),i=new Set(e.trackState?.filter(W=>W?.muted).map(W=>W.index)??[]),c=As(e,t,o),a=this.fx.lookFx(e.fx,c),l=this.paletteAt(e,c,n,t);this.themeColor=l.light?parseInt(l.light.slice(1),16):ir[e.theme]??(/^#[0-9a-f]{6}$/i.test(e.theme)?parseInt(e.theme.slice(1),16):ir.blue);let u=this.themeColor;const d=this.fx.swapState(e,t,{muted:i});if(d){const W=D=>parseInt(D.slice(1),16),N=d.prev?.params.applyColor?W(d.prev.params.accent):this.themeColor;if(d.clip.params.applyColor){const D=W(d.clip.params.accent),Z=d.p,tt=(Qt,bt,at)=>Math.round((Qt>>at&255)+((bt>>at&255)-(Qt>>at&255))*Z)<<at;u=tt(N,D,16)|tt(N,D,8)|tt(N,D,0)}else u=N}this.accent=u,s.bass=et(s.bass*(a.bassDrive??1),0,3);{const W=Ko(c);s.bassSweep=W.list,s.bass=et(s.bass+W.push,0,3),s.kick=s.kick??0}const h=a.autoSync,f=o.kick;if(h){s.hatEvents=o.hat;const W=Qr(f,t-a.syncOffset/1e3,!0);s.kick=W.motion,s.onset=W.light,s.perimeterAccent=na(t,[],o.snare,s.hatEvents).accent,s.drop*=a.sectionGain,s.prepare*=a.sectionGain}if(e.template==="ikxe")return this.renderTemplate(t,e,n,s,o,a,c);if(this.baseAdjust=null,this.coverBase=null,this.ikxe){const W=this.ikxe;W.layer.visible=!1,W.flash.alpha=0,W.title.visible=!1,W.artist.visible=!1,W.lines.forEach(N=>{N.visible=!1})}const p=a.reduced?.12:1,b=s.kick*a.bass*p,m=s.drop*p,x=(t-e.beatOffset)*e.bpm/60%1,g=!h&&t>=e.beatOffset?Math.exp(-Math.max(0,x)*9)*s.bass*.18:0,S=(b+g)*.012+m*.025-s.prepare*.007*p;this.bgBlur.strength=0,this.bgBlur.enabled=!1,Ge(this.background,2100*(1+S*.55)),this.background.x=960+Math.sin(t*.13)*24*p+m*9,this.background.y=605+Math.sin(t*.17)*15*p,this.background.rotation=Math.sin(t*.09)*.008*p;const v=l;this.applyPalette(v,this._blending),this.pal=v,this.light.tint=u,this.light.alpha=(.19+s.mids*.16+m*.28)*a.glow,this.light.x=920+Math.sin(t*.12)*100*p,this.light.y=560+Math.cos(t*.18)*80*p,this.artGroup.scale.set(1+S),this.artGroup.rotation=Math.sin(t*.27)*.004*a.camera*p+Math.sin(t*37)*s.onset*.0014*a.camera*p,this.artGroup.x=490+Math.sin(t*.2)*4*p,this.artGroup.y=540+Math.sin(t*.31)*4*p,Object.hasOwn(yn,a.look);const y=c.findLast?.(W=>W.clip.type==="bgClassic"),k=y?{...a,look:y.params.style,cinema:y.params.strength*y.mix,glow:a.glow*y.params.glow,particles:y.params.motes}:{...a,look:"original",cinema:0},M=this.atmosphere.update(t,k,n,s,y?{colorize:y.params.colorize,dark:y.params.dark,mid:y.params.mid,tint:y.params.tint}:null);this.artGroup.scale.x+=M.push,this.artGroup.scale.y+=M.push,this.artGroup.rotation+=M.tilt,this.artGroup.x+=M.x,this.artGroup.y+=M.y,this.bloom.bloomScale=(.08+b*.16+m*.24)*a.glow;const w=(s.onset*.55+m*1.7)*a.camera*p;this.rgb.red={x:w,y:0},this.rgb.blue={x:-w,y:0};let C;if(this.shade.alpha=this.shadeAlpha??.35,C=Qo(this,t,a,n,s,f),this.bars.clear(),this.bars.visible=a.spectrum,a.spectrum&&Xo(this.bars,n,t,s,a,C,this.ridgeFor(e),parseInt(this.pal.ridge.slice(1),16)),this.dust.clear(),a.particles)for(let W=0;W<80;W++){const N=.2+Xe(W+80)*.8,D=(Xe(W+10)*2050+t*(2+N*5)*p)%2050-65,Z=(Xe(W+100)*1180-t*(1+N*3)*p+11800)%1180-50,tt=(.06+s.highs*.15)*N*(.7+.3*Math.sin(t*2+W));this.dust.circle(D,Z,.5+N*1.7).fill({color:parseInt(this.pal.dust.slice(1),16),alpha:tt})}const _=ss(e.lyricMotion),T=_.echoes?ns(e.lyrics):e.lyrics,F=t-(e.lyricOffset||0)/1e3+_.lead/1e3;let A=0;if(a.subShow!==!1){const W=Math.max(0,Math.floor(ge(T,F)));for(let N=W-7;N<=W+7;N++){const D=T[N];D?.sub&&(A=Math.max(A,D.sub.split(`
`).length))}}const z=108*(1+(A?.12+.14*A:0));this.rowH=z;const O=this.drawTitle(e,a,T,F),B=Ja(a.lyricDesign,c),G=((B.base==="scroll"?1-B.mix:0)+(B.over==="scroll"?B.mix:0))*(1-O);this.strip.clear().rect(1026,540-z/2,764,z).fill({color:parseInt(this.pal.strip.slice(1),16),alpha:(this.pal.stripAlpha+s.mids*.035)*G});const E=a.animateLyrics===!1?Math.max(0,ge(T,F)):is(T,F,a.reduced?.12:a.scroll,{arrive:_.arrive,reduced:a.reduced}),R=Math.floor(E),$=os(T,F,_,_.wordPop>0?Re(e.lyrics,0,n).word:null);for(let W=0;W<this.texts.length;W++){const N=R+W-6,D=this.texts[W],Z=T[N],tt=this.echoTexts[W];if(D.visible=!!Z,!Z){this.subs[W].visible=!1,tt.visible=!1;continue}const Qt=N-E+$.y,bt=Math.abs(N-E),at=Math.pow(et(1-bt),2)*(1-$.rest),be=$.pop*Math.pow(et(1-bt),2),Vt=es(Z,T[N+1],F,n)||" ";D.text!==Vt&&(D.text=Vt);const yt=Z.style;D.style.fontSize=Math.round(43*a.text*(yt?.size??1)),D.style.fontWeight=yt?.bold?at>.5?"900":"700":at>.5?"700":"500",D.style.letterSpacing=yt?.spacing??0;const q=540+Qt*z,Y=this.subs[W],H=a.subShow!==!1&&Z.sub?Z.sub:"";if(Y.visible=!!H,H){const ot=43*a.text*(yt?.size??1),Dt=Math.round(ot*(a.subScale??.58)),Tt=H.split(`
`).length,At=Dt*1.18,Jt=ot*1.02+6+Tt*At,ce=a.subPlace==="above";Y.text!==H&&(Y.text=H),Y.style.fontSize!==Dt&&(Y.style.fontSize=Dt,Y.style.lineHeight=At);const ye=ce?q+Jt/2-ot*.51:q-Jt/2+ot*.51;D.position.set(1408,ye),Y.position.set(1408,ce?q-Jt/2:ye+ot*.51+6);const ve=Math.min(1,704/Math.max(1,Y.width/Y.scale.x));Y.scale.set(ve)}else D.position.set(1408,q);const lt=Math.min(1,704/Math.max(1,D.width/D.scale.x)),ae=Z.role==="bg"?.8:1;D.scale.set(lt*(.97+at*.03+be*.05)*ae),D.alpha=et(.94-bt*.17-$.rest*.25*(1-et(bt)),.08,1)*et((3.55-bt)/.8)*$.alpha*(ae<1?.85:1)*G*(a.nfTitle==="top"&&e.metadata?.title?et((q-262)/70):1),D.visible=D.alpha>.002;const le=Z.echoes,Le=!!le&&le.some(ot=>F>=ot.t-.12&&F<=ot.end+.35);if(tt.visible=Le&&a.subShow!==!1&&G>.002,tt.visible){const ot=le.map(At=>At.text.replace(/\n/g," ")).join("  ·  ");tt.text!==ot&&(tt.text=ot);const Dt=43*a.text*(yt?.size??1),Tt=H?Y.position.y+Y.height+4:D.position.y+Dt*.55;tt.position.set(1408,Tt),tt.scale.set(Math.min(1,704/Math.max(1,tt.width/tt.scale.x))*(a.subScale??.58)/.58),tt.alpha=D.alpha*.9,tt.tint=this.textTint}if(D.tint=yt?.color?or(parseInt(yt.color.slice(1),16),at>.4?1:.72):at>.4?this.textTint:this.dimTint,H){const ot=/^#[0-9a-f]{6}$/i.test(a.subColor||"")?parseInt(a.subColor.slice(1),16):this.dimTint;this.subs[W].tint=at>.4?ot:or(ot,.8),this.subs[W].alpha=D.alpha*(a.subOpacity??.85)}}if(v.bgTint!=="#ffffff"){const W=parseInt(v.bgTint.slice(1),16),N=this.background.tint;this.background.tint=Math.round((N>>16&255)*(W>>16&255)/255)<<16|Math.round((N>>8&255)*(W>>8&255)/255)<<8|Math.round((N&255)*(W&255)/255)}this.sweep.clear();const L=t*.16%1*950-100;!a.reduced&&G>.002&&this.sweep.rect(1026+et(L,0,760),540-(this.rowH??108)/2,Math.min(80,764-et(L,0,760)),1).fill({color:v.sweep?parseInt(v.sweep.slice(1),16):u,alpha:s.onset*.25*a.glow*G});{const W=B.base!=="scroll"||B.over&&B.over!=="scroll"?Xa(T,F,n):null,N=c.findLast?.(D=>D.clip.type==="lyricDesign"&&D.params?.design===B.over)?.params;this.drawDesign(this.dz[0],B.base,B.base==="scroll"?0:1-B.mix,W,s,a,null,F),this.drawDesign(this.dz[1],B.over,B.over&&B.over!=="scroll"?B.mix:0,W,s,a,N,F)}return this.fx.ctx=o,this.fx.apply(t,e,n,c,s),this.app.renderer.render(this.app.stage),{active:ge(e.lyrics,F-_.lead/1e3),position:E,clips:c,...s}}drawTitle(t,e,n,s){const o=this.nfTitle,i=this.nfArtist,c=this.nfRule;o.visible=i.visible=c.visible=!1,c.clear();const a=e.nfTitle??"off",l=t.metadata??{},u=String(l.displayTitle??l.title??"").trim(),d=String(l.artist??"").trim();if(a==="off"||!u||e.lyrics===!1)return 0;const h=(x,g,S)=>{x.text!==g&&(x.text=g),x.style.fontSize!==S&&(x.style.fontSize=S),x.visible=!0,x.scale.set(Math.min(1,700/Math.max(1,x.width/x.scale.x)))};if(a==="top")return h(o,u,30),o.anchor.set(0,.5),o.position.set(1056,190),o.alpha=.95,o.tint=this.textTint,d&&(h(i,d.toUpperCase(),17),i.anchor.set(0,.5),i.position.set(1058,220),i.alpha=.7,i.tint=this.dimTint),c.visible=!0,c.rect(1056,240,Math.min(700,Math.max(60,o.width*.35)),2).fill({color:this.textTint,alpha:.55}),0;const f=n.find(x=>x.role!=="bg"),p=f?f.t-.5:1/0,b=et((p-s)/.6)*et(s/.8);if(b<=.002)return 0;h(o,u,64),o.anchor.set(.5),o.position.set(1408,505-(1-b)*14),o.alpha=b,o.tint=this.textTint,d&&(h(i,d.toUpperCase(),26),i.anchor.set(.5),i.position.set(1408,505+o.height/2+30),i.alpha=b*.75,i.tint=this.dimTint),c.visible=!0;const m=Math.min(520,o.width*.5)*(.4+.6*b);return c.rect(1408-m/2,505-o.height/2-22,m,2).fill({color:this.textTint,alpha:.6*b}),et(b*1.4)}drawDesign(t,e,n,s,o,i,c,a){for(const x of t)x.visible=!1;const l=n*(s?.alpha??0)*(i.lyrics===!1?0:1);if(l<.002||!s?.cue)return;c={size:1,punch:1,shake:.6,ghost:!0,accent:null,...c??{}};const u=/^#[0-9a-f]{6}$/i.test(c.accent||"")&&c.accent.toLowerCase()!=="#ffffff"?parseInt(c.accent.slice(1),16):this.textTint,d=(x,g,S=.5)=>(x.text!==g&&(x.text=g),x.anchor.set(S,.5),x.style.align=S?"center":"left",x.visible=!0,x.rotation=0,x),h=680,f=i.text*c.size,p=i.reduced?0:et(o.kick??0)*c.shake,b=x=>1-Math.pow(1-et(x),3),m=x=>/[a-z]/i.test(x)&&!/[가-힣]/.test(x)?x.toUpperCase():x;if(e==="impact"){const x=s.words.slice(0,s.shown).map(_=>_.text).join(" ");if(!x)return;const g=1.25*f,S=t[7];S.text!==m(s.cue.text)&&(S.text=m(s.cue.text)),S.style.wordWrap=!0,S.style.wordWrapWidth=h/g,S.visible=!1;const v=S.width/S.scale.x||1,y=S.height/S.scale.y||1,k=Math.min(g,h/v,520/y),M=1,w=t[0];d(w,m(x)),w.style.wordWrap=!0,w.style.wordWrapWidth=h/g;const C=rr(s.lastAge)*c.punch;if(w.scale.set(k*(1+.08*C)*(.9+.1*b(s.enter))),w.position.set(1408+Math.sin(a*91.7)*9*p,540+Math.cos(a*77.3)*6*p-10*C),w.alpha=l,w.tint=C>.25?u:this.textTint,c.ghost&&s.shown&&s.lastAge<.5){const _=t[1],T=s.words[s.shown-1];d(_,m(T.text)),_.style.wordWrap=!1,_.scale.set(k*M*(1.05+.7*b(s.lastAge/.45))),_.position.set(1408,540),_.alpha=l*.42*Math.exp(-s.lastAge/.13),_.tint=u}if(s.prev&&s.prevAge<.3){const _=t[2],T=b(s.prevAge/.28);d(_,m(s.prev.text)),_.style.wordWrap=!0,_.style.wordWrapWidth=h/k,_.style.wordWrapWidth=h/g,_.scale.set(Math.min(g,h/(_.width/_.scale.x||1),520/(_.height/_.scale.y||1))*(1-.12*T)),_.position.set(1408,540-150*T),_.alpha=l*(1-T)*.8,_.tint=this.dimTint}return}if(e==="stack"){const x=Qa(s,6);if(!s.shown)return;const g=x.map((k,M)=>{const w=d(t[M],m(k.text));w.style.wordWrap=!1;const C=w.width/w.scale.x||1,_=et(h/C,.34,1.15)*f*.95,T=b(k.age/.2);return{x:w,s:_,a:T,w:k,h:96*_*1.02*T}}),S=g.reduce((k,M)=>k+M.h,0),v=Math.min(1,640/Math.max(1,S));let y=540-S*v/2;g.forEach((k,M)=>{const w=k.s*v,C=k.h*v,_=M===g.length-1,T=_?rr(k.w.age)*c.punch:0;k.x.scale.set(w*(1+.06*T)),k.x.position.set(1408+70*(1-k.a)+(_?Math.sin(a*88)*7*p:0),y+C/2),y+=C,k.x.alpha=l*k.a*(_?1:.78),k.x.tint=_&&k.w.age<.35?u:M%2?this.dimTint:this.textTint});return}if(e==="minimal"){const x=b(s.enter),g=d(t[0],s.cue.text,0),S=.46*f;if(g.style.wordWrap=!0,g.style.wordWrapWidth=h/S,g.style.align="left",g.scale.set(S*Math.min(1,300/Math.max(1,g.height/g.scale.y*S))),g.position.set(1066,520+26*(1-x)),g.alpha=l*x,g.tint=this.textTint,s.next&&s.next.t-a<10){const v=d(t[1],s.next.text,0),y=.3*f;v.style.wordWrap=!0,v.style.wordWrapWidth=h/y,v.style.align="left",v.scale.set(y),v.position.set(1066,520+g.height/2+34+v.height/2),v.alpha=l*.36*x,v.tint=this.dimTint}if(s.prev&&s.prevAge<.35){const v=d(t[2],s.prev.text,0),y=b(s.prevAge/.32);v.style.wordWrap=!0,v.style.wordWrapWidth=h/S,v.style.align="left",v.scale.set(S*Math.min(1,300/Math.max(1,v.height/v.scale.y*S))),v.position.set(1066,520-70*y),v.alpha=l*(1-y),v.tint=this.dimTint}}}renderTemplate(t,e,n,s,o,i,c){const a=this.paletteAt(e,c,n,t);this.applyPalette(a,this._blending),this.pal=a,this.stripColor=a.strip?parseInt(a.strip.slice(1),16):this.coverStrip??11568499;for(const f of[...this.texts,...this.subs,...this.echoTexts,...this.dz.flat(),this.nfTitle,this.nfArtist,this.nfRule])f.visible=!1;this.bgBlur.strength=0,this.bgBlur.enabled=!1;const l=Va(this,t,e,n,s,o,i),u=c.findLast?.(f=>f.clip.type==="bgClassic"),d=u?{...i,look:u.params.style,cinema:u.params.strength*u.mix,glow:i.glow*u.params.glow,particles:u.params.motes}:{...i,look:"original",cinema:0},h=this.atmosphere.update(t,d,n,s,u?{colorize:u.params.colorize,dark:u.params.dark,mid:u.params.mid,tint:u.params.tint}:null);return this.artGroup.scale.x+=h.push,this.artGroup.scale.y+=h.push,this.artGroup.rotation+=h.tilt,this.artGroup.x+=h.x,this.artGroup.y+=h.y,a.bgTint!=="#ffffff"&&(this.background.tint=parseInt(a.bgTint.slice(1),16)),this.fx.ctx=o,this.fx.apply(t,e,n,c,s),this.app.renderer.render(this.app.stage),{active:l.active,position:l.position,clips:c,...s}}destroy(){for(const t of this.baked.values())t.destroy(!0);this.fx.destroy(),this.back.filters=null,this.atmosphere.destroy(),this.app.destroy(!1,{children:!0,texture:!1})}}const ls={mp4:{label:"MP4 · H.264 + AAC (가장 호환)",container:"mp4",video:"avc",audio:"aac",ext:"mp4",mime:"video/mp4"},"mp4-hevc":{label:"MP4 · H.265/HEVC + AAC (같은 용량에 더 선명)",container:"mp4",video:"hevc",audio:"aac",ext:"mp4",mime:"video/mp4"},"mp4-av1":{label:"MP4 · AV1 + AAC (가장 효율, 느림)",container:"mp4",video:"av1",audio:"aac",ext:"mp4",mime:"video/mp4"},webm:{label:"WebM · VP9 + Opus",container:"webm",video:"vp9",audio:"opus",ext:"webm",mime:"video/webm"}},oe={standard:{label:"표준 (작은 용량)",q:26,bpp:.12,audio:192e3},high:{label:"높음 (권장)",q:20,bpp:.3,audio:256e3},veryhigh:{label:"매우 높음",q:16,bpp:.55,audio:32e4},max:{label:"최고 (용량 매우 큼)",q:12,bpp:.95,audio:32e4}},al={avc:51,hevc:51,vp9:63,av1:63,vp8:63};function cs(r,t,e,n,s=!0){const o=oe[t]??oe.high,i=Math.round(e*9/16),c=Math.round(Math.min(3e8,Math.max(4e6,o.bpp*e*i*n))),a=Math.round(o.q*al[r]/51);return s?new Ie({quantizer:a,bitrate:c}):new Ie({bitrate:c,bitrateMode:"variable"})}function Yl(r,t,e){const n=oe[r]??oe.high;return Math.round(Math.min(3e8,Math.max(4e6,n.bpp*t*Math.round(t*9/16)*e)))}async function ll(r=1920,t=60,e=2,n=44100,s="high"){const o=Math.round(r*9/16),i={},c=(oe[s]??oe.high).audio,a=async(u,d)=>{for(const h of d)if(await zs(u,{numberOfChannels:e,sampleRate:n,quality:new Ie({bitrate:h})}).catch(()=>!1))return h;return 0},l={aac:await a("aac",[...new Set([c,192e3,16e4,128e3])]),opus:await a("opus",[32e4,256e3,192e3,128e3])};i.audioBitrate=l;for(const[u,d]of Object.entries(ls)){const h=await Fs(d.video,{width:r,height:o,frameRate:t,quality:cs(d.video,s,r,t,!1)}).catch(()=>!1);i[u]=!!(h&&l[d.audio])}return i.mp4||=!1,i.webm||=!1,i}function cl(r,t){return t[r]?r:["mp4","webm","mp4-hevc","mp4-av1"].find(e=>t[e])??null}async function jl({project:r,analysis:t,audioBuffer:e,coverURL:n,start:s,end:o,width:i,fps:c,format:a,quality:l="high",audioCodec:u="aac",dither:d=!0,signal:h,onProgress:f=()=>{},fileHandle:p}){const b=await ll(i,c,e.numberOfChannels,e.sampleRate,l);if(a=cl(a,b),!a)throw new Error("현재 브라우저에 이 해상도로 사용할 수 있는 WebCodecs 인코더가 없습니다. 해상도를 낮춰보세요.");let x={...ls[a]};u==="pcm"?x={...x,container:"mov",audio:"pcm-s24",ext:"mov",mime:"video/quicktime"}:(u==="opus"||x.container==="webm")&&(x={...x,audio:"opus"});let g,S,v;try{const y=document.createElement("canvas");g=await new as().init(y,n,i);let k=null;d&&(k=new si({noise:.012,seed:.5}),g.root.filters=[k]),p&&(v=await p.createWritable());const M=v?new Is(v,{chunked:!0}):new Os;S=new Ws({format:x.container==="mp4"?new Bs({fastStart:v?!1:"in-memory"}):x.container==="mov"?new Es({fastStart:v?!1:"in-memory"}):new Ds,target:M});const w=O=>new Rs(y,{codec:x.video,quality:cs(x.video,l,i,c,O),keyFrameInterval:2});let C;try{C=w(!0),S.addVideoTrack(C,{frameRate:c})}catch{C=w(!1),S.addVideoTrack(C,{frameRate:c})}const _=new Gs({codec:x.audio,quality:new Ie({bitrate:b.audioBitrate[x.audio]||192e3})});S.addAudioTrack(_),await S.start();const T=o-s,F=Math.ceil(T*c),A=e.sampleRate;let z=0;for(let O=0;O<F;O++){if(h.aborted)throw new DOMException("취소됨","AbortError");const B=O/c;if(B>=z-1e-6){const G=Math.round((s+z)*A),E=Math.min(e.length,Math.round((s+Math.min(T,z+1))*A));if(E>G){const R=new AudioBuffer({numberOfChannels:e.numberOfChannels,length:E-G,sampleRate:A});for(let $=0;$<R.numberOfChannels;$++)R.copyToChannel(e.getChannelData($).subarray(G,E),$);await _.add(R)}z=Math.min(T,z+1)}k&&(k.seed=O*.6180339887%1*.98+.01),g.renderAt(s+B,r,t),await C.add(B,1/c),O%12===0&&(f(O/F,x.ext),await new Promise(G=>setTimeout(G,0)))}return C.close(),_.close(),await S.finalize(),f(1,x.ext),{blob:v?null:new Blob([M.buffer],{type:x.mime}),format:x.ext,formatKey:a,width:i,height:Math.round(i*9/16),fps:c,duration:T,frames:F}}catch(y){try{await S?.cancel()}catch{}try{v&&!v.locked&&await v.abort()}catch{}throw y}finally{g?.destroy()}}async function Xl({project:r,analysis:t,audioBuffer:e,coverURL:n,start:s,end:o,width:i,fps:c,signal:a,onProgress:l}){const u=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(y=>globalThis.MediaRecorder?.isTypeSupported(y));if(!u)throw Error("이 브라우저는 WebM 녹화도 지원하지 않습니다. Chrome 또는 Edge에서 실행하세요.");const d=document.createElement("canvas"),h=await new as().init(d,n,i),f=new AudioContext,p=f.createMediaStreamDestination(),b=f.createBufferSource();b.buffer=e,b.connect(p);const m=d.captureStream(c);m.addTrack(p.stream.getAudioTracks()[0]);const x=new MediaRecorder(m,{mimeType:u,videoBitsPerSecond:16e6,audioBitsPerSecond:256e3}),g=[];let S,v=!1;try{await f.resume(),h.renderAt(s,r,t);const y=new Promise((w,C)=>{x.ondataavailable=_=>{_.data.size&&g.push(_.data)},x.onstop=w,x.onerror=_=>C(_.error||Error("녹화 실패"))});x.start(500);const k=f.currentTime;b.start(0,s,o-s);const M=()=>{const w=f.currentTime-k;h.renderAt(s+Math.min(w,o-s),r,t),l(Math.min(1,w/(o-s)),"webm · 실시간"),a.aborted||w>=o-s?(v=a.aborted,b.stop(),x.stop()):S=requestAnimationFrame(M)};if(M(),await y,v)throw new DOMException("취소됨","AbortError");return{blob:new Blob(g,{type:u}),format:"webm",width:i,height:i*9/16,fps:c,duration:o-s,realtime:!0}}finally{cancelAnimationFrame(S),m.getTracks().forEach(y=>y.stop()),await f.close(),h.destroy()}}export{Vl as $,$n as A,Sa as B,Sn as C,Kl as D,tl as E,ls as F,ss as G,qa as H,Na as I,$l as J,Ta as K,Ul as L,ql as M,si as N,Ll as O,hn as P,oe as Q,Yo as R,as as S,ir as T,ll as U,Yl as V,cl as W,Gl as X,jl as Y,Xl as Z,Vo as _,Al as a,Fl as b,zl as c,Il as d,El as e,Wl as f,Rl as g,Cl as h,Ao as i,_l as j,Tl as k,Io as l,kl as m,Nl as n,et as o,Ol as p,Ea as q,Dl as r,Ml as s,Bl as t,Hl as u,Jr as v,Sl as w,Zn as x,To as y,el as z};
