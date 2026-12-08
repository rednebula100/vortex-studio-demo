import{h as Yt,u as ve,d as ne,c as Pn,a1 as Jr,p as Zr,a as Pr,b as ts,v as es,a2 as ns,a3 as rs,a0 as ss,O as os,R as is,D as xn}from"./tempo-DWE4T-Zs.js";import{J as bn,X as as,H as tr,d as $e,G as er,R as we,Z as nr,e as yn,u as fe,Y as ls,_ as cs,b as Bt,P as us,O as hs,c as fs,D as ds,M as rr,m as Et,l as ps,$ as gs,g as ms,h as xs,Q as Se,S as bs,j as ys,i as vs,k as ws,p as Ss,W as Ms,n as ks,o as _s}from"./transitions-CuZkJFkE.js";import{w as Tt,c as At,e as lt,B as nt,A as Fe,a as ge,v as Cs,g as Ts,b as As}from"./AdvancedBloomFilter-tIDNQBJc.js";import{I as bt,L as wt,N as St,K as Fs,a5 as zs,aa as Is,d as Dt,h as He,D as me,n as vn,R as Me,b as mt,C as vt,M as Os,w as sn,e as Ws,u as Bs,ab as Ve,ac as Es,E as te,T as qe,q as on,a as Gs,r as j,s as q}from"./Geometry-DyReUrkQ.js";import{a as an,F as ke,c as Xt,t as wn,d as Sn,G as H}from"./Graphics-Cwhtv7di.js";import{C as Mn}from"./CanvasPool-iVr5FBCX.js";import{c as Rs}from"./canvasUtils-DXBAx7P0.js";import{G as Ds}from"./colorToUniform-Z7ZaVqXX.js";import{B as Us,V as Ns}from"./ViewSystem-B8Q6uTcP.js";import{g as Ls}from"./getPo2TextureFromSource-CmdIEBE7.js";import{R as $s}from"./RenderTexture-D76e5f2U.js";import{v as Hs}from"./defaultFilter.vert-Dw338EcB.js";var Vs=`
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
`,kn=`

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
}`;const sr=class or extends bt{constructor(t={}){t={...or.defaultOptions,...t};const e=wt.from({vertex:{source:kn,entryPoint:"mainVertex"},fragment:{source:kn,entryPoint:"mainFragment"}}),n=St.from({vertex:Hs,fragment:Vs,name:"noise-filter"}),{noise:s,seed:i,...o}=t;super({...o,gpuProgram:e,glProgram:n,resources:{noiseUniforms:new Fs({uNoise:{value:1,type:"f32"},uSeed:{value:1,type:"f32"}})}}),this.noise=s,this.seed=i??Math.random()}get noise(){return this.resources.noiseUniforms.uniforms.uNoise}set noise(t){this.resources.noiseUniforms.uniforms.uNoise=t}get seed(){return this.resources.noiseUniforms.uniforms.uSeed}set seed(t){this.resources.noiseUniforms.uniforms.uSeed=t}};sr.defaultOptions={noise:.5};let qs=sr;class Ks extends zs{constructor(t,e){const{text:n,resolution:s,style:i,anchor:o,width:c,height:a,roundPixels:l,...h}=t;super({...h}),this.batched=!0,this._resolution=null,this._autoResolution=!0,this._didTextUpdate=!0,this._styleClass=e,this.text=n??"",this.style=i,this.resolution=s??null,this.allowChildren=!1,this._anchor=new Is({_onUpdate:()=>{this.onViewUpdate()}}),o&&(this.anchor=o),this.roundPixels=l??!1,c!==void 0&&(this.width=c),a!==void 0&&(this.height=a)}get anchor(){return this._anchor}set anchor(t){typeof t=="number"?this._anchor.set(t):this._anchor.copyFrom(t)}set text(t){t=t.toString(),this._text!==t&&(this._text=t,this.onViewUpdate())}get text(){return this._text}set resolution(t){this._autoResolution=t===null,this._resolution=t,this.onViewUpdate()}get resolution(){return this._resolution}get style(){return this._style}set style(t){t||(t={}),this._style?.off("update",this.onViewUpdate,this),t instanceof this._styleClass?this._style=t:this._style=new this._styleClass(t),this._style.on("update",this.onViewUpdate,this),this.onViewUpdate()}get width(){return Math.abs(this.scale.x)*this.bounds.width}set width(t){this._setWidth(t,this.bounds.width)}get height(){return Math.abs(this.scale.y)*this.bounds.height}set height(t){this._setHeight(t,this.bounds.height)}getSize(t){return t||(t={}),t.width=Math.abs(this.scale.x)*this.bounds.width,t.height=Math.abs(this.scale.y)*this.bounds.height,t}setSize(t,e){typeof t=="object"?(e=t.height??t.width,t=t.width):e??(e=t),t!==void 0&&this._setWidth(t,this.bounds.width),e!==void 0&&this._setHeight(e,this.bounds.height)}containsPoint(t){const e=this.bounds.width,n=this.bounds.height,s=-e*this.anchor.x;let i=0;return t.x>=s&&t.x<=s+e&&(i=-n*this.anchor.y,t.y>=i&&t.y<=i+n)}onViewUpdate(){this.didViewUpdate||(this._didTextUpdate=!0),super.onViewUpdate()}destroy(t=!1){this._style?.off("update",this.onViewUpdate,this),super.destroy(t),this.owner=null,this._bounds=null,this._anchor=null,(typeof t=="boolean"?t:t?.style)&&this._style.destroy(t),this._style=null,this._text=null}get styleKey(){return`${this._text}:${this._style.styleKey}:${this._resolution}`}}function Ys(r,t){let e=r[0]??{};return(typeof e=="string"||r[1])&&(Dt(He,`use new ${t}({ text: "hi!", style }) instead`),e={text:e,style:r[1]}),e}let Nt=null,_t=null;function js(r,t){Nt||(Nt=me.get().createCanvas(256,128),_t=Nt.getContext("2d",{willReadFrequently:!0}),_t.globalCompositeOperation="copy",_t.globalAlpha=1),(Nt.width<r||Nt.height<t)&&(Nt.width=vn(r),Nt.height=vn(t))}function _n(r,t,e){for(let n=0,s=4*e*t;n<t;++n,s+=4)if(r[s+3]!==0)return!1;return!0}function Cn(r,t,e,n,s){const i=4*t;for(let o=n,c=n*i+4*e;o<=s;++o,c+=i)if(r[c+3]!==0)return!1;return!0}function Xs(...r){let t=r[0];t.canvas||(t={canvas:r[0],resolution:r[1]});const{canvas:e}=t,n=Math.min(t.resolution??1,1),s=t.width??e.width,i=t.height??e.height;let o=t.output;if(js(s,i),!_t)throw new TypeError("Failed to get canvas 2D context");_t.drawImage(e,0,0,s,i,0,0,s*n,i*n);const a=_t.getImageData(0,0,s,i).data;let l=0,h=0,d=s-1,u=i-1;for(;h<i&&_n(a,s,h);)++h;if(h===i)return Me.EMPTY;for(;_n(a,s,u);)--u;for(;Cn(a,s,l,h,u);)++l;for(;Cn(a,s,d,h,u);)--d;return++d,++u,_t.globalCompositeOperation="source-over",_t.strokeRect(l,h,d-l,u-h),_t.globalCompositeOperation="copy",o??(o=new Me),o.set(l/n,h/n,(d-l)/n,(u-h)/n),o}class Qs{constructor(t=0,e=0,n=!1){this.first=null,this.items=Object.create(null),this.last=null,this.max=t,this.resetTtl=n,this.size=0,this.ttl=e}clear(){return this.first=null,this.items=Object.create(null),this.last=null,this.size=0,this}delete(t){if(this.has(t)){const e=this.items[t];delete this.items[t],this.size--,e.prev!==null&&(e.prev.next=e.next),e.next!==null&&(e.next.prev=e.prev),this.first===e&&(this.first=e.next),this.last===e&&(this.last=e.prev)}return this}entries(t=this.keys()){const e=new Array(t.length);for(let n=0;n<t.length;n++){const s=t[n];e[n]=[s,this.get(s)]}return e}evict(t=!1){if(t||this.size>0){const e=this.first;delete this.items[e.key],--this.size===0?(this.first=null,this.last=null):(this.first=e.next,this.first.prev=null)}return this}expiresAt(t){let e;return this.has(t)&&(e=this.items[t].expiry),e}get(t){const e=this.items[t];if(e!==void 0){if(this.ttl>0&&e.expiry<=Date.now()){this.delete(t);return}return this.moveToEnd(e),e.value}}has(t){return t in this.items}moveToEnd(t){this.last!==t&&(t.prev!==null&&(t.prev.next=t.next),t.next!==null&&(t.next.prev=t.prev),this.first===t&&(this.first=t.next),t.prev=this.last,t.next=null,this.last!==null&&(this.last.next=t),this.last=t,this.first===null&&(this.first=t))}keys(){const t=new Array(this.size);let e=this.first,n=0;for(;e!==null;)t[n++]=e.key,e=e.next;return t}setWithEvicted(t,e,n=this.resetTtl){let s=null;if(this.has(t))this.set(t,e,!0,n);else{this.max>0&&this.size===this.max&&(s={...this.first},this.evict(!0));let i=this.items[t]={expiry:this.ttl>0?Date.now()+this.ttl:this.ttl,key:t,prev:this.last,next:null,value:e};++this.size===1?this.first=i:this.last.next=i,this.last=i}return s}set(t,e,n=!1,s=this.resetTtl){let i=this.items[t];return n||i!==void 0?(i.value=e,n===!1&&s&&(i.expiry=this.ttl>0?Date.now()+this.ttl:this.ttl),this.moveToEnd(i)):(this.max>0&&this.size===this.max&&this.evict(!0),i=this.items[t]={expiry:this.ttl>0?Date.now()+this.ttl:this.ttl,key:t,prev:this.last,next:null,value:e},++this.size===1?this.first=i:this.last.next=i,this.last=i),this}values(t=this.keys()){const e=new Array(t.length);for(let n=0;n<t.length;n++)e[n]=this.get(t[n]);return e}}function Js(r=1e3,t=0,e=!1){if(isNaN(r)||r<0)throw new TypeError("Invalid max value");if(isNaN(t)||t<0)throw new TypeError("Invalid ttl value");if(typeof e!="boolean")throw new TypeError("Invalid resetTtl value");return new Qs(r,t,e)}function ir(r){return!!r.tagStyles&&Object.keys(r.tagStyles).length>0}function ar(r){return r.includes("<")}function Zs(r,t){return r.clone().assign(t)}function Ps(r,t){const e=[],n=t.tagStyles;if(!ir(t)||!ar(r))return e.push({text:r,style:t}),e;const s=[t],i=[];let o="",c=0;for(;c<r.length;){const a=r[c];if(a==="<"){const l=r.indexOf(">",c);if(l===-1){o+=a,c++;continue}const h=r.indexOf("<",c+1);if(h!==-1&&h<l){o+=a,c++;continue}const d=r.slice(c+1,l);if(d.startsWith("/")){const u=d.slice(1).trim();if(i.length>0&&i[i.length-1]===u){o.length>0&&(e.push({text:o,style:s[s.length-1]}),o=""),s.pop(),i.pop(),c=l+1;continue}else{o+=r.slice(c,l+1),c=l+1;continue}}else{const u=d.trim();if(n[u]){o.length>0&&(e.push({text:o,style:s[s.length-1]}),o="");const f=s[s.length-1],p=Zs(f,n[u]);s.push(p),i.push(u),c=l+1;continue}else{o+=r.slice(c,l+1),c=l+1;continue}}}else o+=a,c++}return o.length>0&&e.push({text:o,style:s[s.length-1]}),e}const to=[10,13],eo=new Set(to),no=[9,32,8192,8193,8194,8195,8196,8197,8198,8200,8201,8202,8287,12288],ro=new Set(no),so=[9,32];new Set(so);const oo=[45,8208,8211,8212,173],io=new Set(oo),ao=/(\r\n|\r|\n)/,lo=/(?:\r\n|\r|\n)/;function _e(r){return typeof r!="string"?!1:eo.has(r.charCodeAt(0))}function xt(r,t){return typeof r!="string"?!1:ro.has(r.charCodeAt(0))}function co(r){return typeof r!="string"?!1:io.has(r.charCodeAt(0))}function lr(r){return r==="normal"||r==="pre-line"}function cr(r){return r==="normal"}function kt(r){if(typeof r!="string")return"";let t=r.length-1;for(;t>=0&&xt(r[t]);)t--;return t<r.length-1?r.slice(0,t+1):r}function ur(r){const t=[],e=[];if(typeof r!="string")return t;for(let n=0;n<r.length;n++){const s=r[n],i=r[n+1];if(xt(s)||_e(s)){e.length>0&&(t.push(e.join("")),e.length=0),s==="\r"&&i===`
`?(t.push(`\r
`),n++):t.push(s);continue}e.push(s),co(s)&&i&&!xt(i)&&!_e(i)&&(t.push(e.join("")),e.length=0)}return e.length>0&&t.push(e.join("")),t}function hr(r,t,e,n){const s=e(r),i=[];for(let o=0;o<s.length;o++){let c=s[o],a=c,l=1;for(;s[o+l];){const h=s[o+l];if(!n(a,h,r,o,t))c+=h,a=h,l++;else break}o+=l-1,i.push(c)}return i}const uo=/\r\n|\r|\n/g;function ho(r,t,e,n,s,i,o,c,a){const l=Ps(r,t);if(cr(t.whiteSpace))for(let z=0;z<l.length;z++){const O=l[z];l[z]={text:O.text.replace(uo," "),style:O.style}}const d=[];let u=[];for(const z of l){const O=z.text.split(ao);for(let D=0;D<O.length;D++){const R=O[D];R===`\r
`||R==="\r"||R===`
`?(d.push(u),u=[]):R.length>0&&u.push({text:R,style:z.style})}}(u.length>0||d.length===0)&&d.push(u);const f=e?fo(d,t,n,i,c,a):d,p=[],b=[],m=[],x=[],g=[];let S=0;const v=t._fontString,y=o(v);y.fontSize===0&&(y.fontSize=t.fontSize,y.ascent=t.fontSize);let _="",M=!!t.dropShadow,w=t._stroke?.width||0;for(const z of f){let O=0,D=y.ascent,R=y.descent,G="";for(const E of z){const B=E.style._fontString,V=o(B);B!==_&&(n.font=B,_=B);const $=s(E.text,E.style.letterSpacing,n);O+=$,D=Math.max(D,V.ascent),R=Math.max(R,V.descent),G+=E.text;const J=E.style._stroke?.width||0;J>w&&(w=J),!M&&E.style.dropShadow&&(M=!0)}z.length===0&&(D=y.ascent,R=y.descent),p.push(O),b.push(D),m.push(R),g.push(G);const A=t.lineHeight||D+R;x.push(A+t.leading),S=Math.max(S,O)}const k=w,C=S+k+(t.dropShadow?t.dropShadow.distance:0);let T=0;for(let z=0;z<x.length;z++)T+=x[z];T=Math.max(T,x[0]+k);const F=T+(t.dropShadow?t.dropShadow.distance:0),I=t.lineHeight||y.fontSize;return{width:C,height:F,lines:g,lineWidths:p,lineHeight:I+t.leading,maxLineWidth:S,fontProperties:y,runsByLine:f,lineAscents:b,lineDescents:m,lineHeights:x,hasDropShadow:M}}function fo(r,t,e,n,s,i){const{letterSpacing:o,whiteSpace:c,wordWrapWidth:a,breakWords:l}=t,h=lr(c),d=a+o,u={};let f="";const p=(m,x)=>{const g=`${m}|${x.styleKey}`;let S=u[g];if(S===void 0){const v=x._fontString;v!==f&&(e.font=v,f=v),S=n(m,x.letterSpacing,e)+x.letterSpacing,u[g]=S}return S},b=[];for(const m of r){const x=po(m),g=b.length,S=T=>{let F=0,I=T;do{const{token:z,style:O}=x[I];F+=p(z,O),I++}while(I<x.length&&x[I].continuesFromPrevious);return F},v=T=>{const F=[];let I=T;do F.push({token:x[I].token,style:x[I].style}),I++;while(I<x.length&&x[I].continuesFromPrevious);return F};let y=[],_=0,M=!h,w=null;const k=()=>{w&&w.text.length>0&&y.push(w),w=null},C=()=>{if(k(),y.length>0){const T=y[y.length-1];T.text=kt(T.text),T.text.length===0&&y.pop()}b.push(y),y=[],_=0,M=!1};for(let T=0;T<x.length;T++){const{token:F,style:I,continuesFromPrevious:z}=x[T],O=p(F,I);if(h){const G=xt(F),A=w?.text[w.text.length-1]??y[y.length-1]?.text.slice(-1)??"",E=A?xt(A):!1;if(G&&E)continue}const D=!z,R=D?S(T):O;if(R>d&&D)if(_>0&&C(),l){const G=v(T);for(let A=0;A<G.length;A++){const E=G[A].token,B=G[A].style,V=hr(E,l,i,s);for(const $ of V){const J=p($,B);J+_>d&&C(),!w||w.style!==B?(k(),w={text:$,style:B}):w.text+=$,_+=J}}T+=G.length-1}else{const G=v(T);k(),b.push(G.map(A=>({text:A.token,style:A.style}))),M=!1,T+=G.length-1}else if(R+_>d&&D){if(xt(F)){M=!1;continue}C(),w={text:F,style:I},_=O}else if(z&&!l)!w||w.style!==I?(k(),w={text:F,style:I}):w.text+=F,_+=O;else{const G=xt(F);if(_===0&&G&&!M)continue;!w||w.style!==I?(k(),w={text:F,style:I}):w.text+=F,_+=O}}if(k(),y.length>0){const T=y[y.length-1];T.text=kt(T.text),T.text.length===0&&y.pop()}(y.length>0||b.length===g)&&b.push(y)}return b}function po(r){const t=[];let e=!1;for(const n of r){const s=ur(n.text);let i=!0;for(const o of s){const c=xt(o)||_e(o),a=i&&e&&!c;t.push({token:o,style:n.style,continuesFromPrevious:a}),e=!c,i=!1}}return t}const go={willReadFrequently:!0};function Tn(r,t,e,n,s){let i=e[r];return typeof i!="number"&&(i=s(r,t,n)+t,e[r]=i),i}function mo(r,t,e,n,s,i,o){const c=e.getContext("2d",go);c.font=t._fontString;let a=0,l="";const h=[],d=Object.create(null),{letterSpacing:u,whiteSpace:f}=t,p=lr(f),b=cr(f);let m=!p;const x=t.wordWrapWidth+u,g=ur(r);for(let v=0;v<g.length;v++){let y=g[v];if(_e(y)){if(!b){h.push(kt(l)),m=!p,l="",a=0;continue}y=" "}if(p){const M=xt(y),w=xt(l[l.length-1]);if(M&&w)continue}const _=Tn(y,u,d,c,n);if(_>x)if(l!==""&&(h.push(kt(l)),l="",a=0),s(y,t.breakWords)){const M=hr(y,t.breakWords,o,i);for(const w of M){const k=Tn(w,u,d,c,n);k+a>x&&(h.push(kt(l)),m=!1,l="",a=0),l+=w,a+=k}}else l.length>0&&(h.push(kt(l)),l="",a=0),h.push(kt(y)),m=!1,l="",a=0;else _+a>x&&(m=!1,h.push(kt(l)),l="",a=0),(l.length>0||!xt(y)||m)&&(l+=y,a+=_)}const S=kt(l);return S.length>0&&h.push(S),h.join(`
`)}const An={willReadFrequently:!0},Ft=class U{static get experimentalLetterSpacingSupported(){let t=U._experimentalLetterSpacingSupported;if(t===void 0){const e=me.get().getCanvasRenderingContext2D().prototype;t=U._experimentalLetterSpacingSupported="letterSpacing"in e||"textLetterSpacing"in e}return t}constructor(t,e,n,s,i,o,c,a,l,h){this.text=t,this.style=e,this.width=n,this.height=s,this.lines=i,this.lineWidths=o,this.lineHeight=c,this.maxLineWidth=a,this.fontProperties=l,h&&(this.runsByLine=h.runsByLine,this.lineAscents=h.lineAscents,this.lineDescents=h.lineDescents,this.lineHeights=h.lineHeights,this.hasDropShadow=h.hasDropShadow)}static measureText(t=" ",e,n=U._canvas,s=e.wordWrap){const i=`${t}-${e.styleKey}-wordWrap-${s}`;if(U._measurementCache.has(i))return U._measurementCache.get(i);if(ir(e)&&ar(t)){const v=ho(t,e,s,U._context,U._measureText,U._measureTextAdvance,U.measureFont,U.canBreakChars,U.wordWrapSplit),y=new U(t,e,v.width,v.height,v.lines,v.lineWidths,v.lineHeight,v.maxLineWidth,v.fontProperties,{runsByLine:v.runsByLine,lineAscents:v.lineAscents,lineDescents:v.lineDescents,lineHeights:v.lineHeights,hasDropShadow:v.hasDropShadow});return U._measurementCache.set(i,y),y}const c=e._fontString,a=U.measureFont(c);a.fontSize===0&&(a.fontSize=e.fontSize,a.ascent=e.fontSize,a.descent=0);const l=U._context;l.font=c;const d=(s?U._wordWrap(t,e,n):t).split(lo),u=new Array(d.length);let f=0;for(let v=0;v<d.length;v++){const y=U._measureText(d[v],e.letterSpacing,l);u[v]=y,f=Math.max(f,y)}const p=e._stroke?.width??0,b=e.lineHeight||a.fontSize,m=U._adjustWidthForStyle(f,e),x=Math.max(b,a.fontSize+p)+(d.length-1)*(b+e.leading),g=U._adjustHeightForStyle(x,e),S=new U(t,e,m,g,d,u,b+e.leading,f,a);return U._measurementCache.set(i,S),S}static _adjustWidthForStyle(t,e){const n=e._stroke?.width||0;let s=t+n;return e.dropShadow&&(s+=e.dropShadow.distance),s}static _adjustHeightForStyle(t,e){let n=t;return e.dropShadow&&(n+=e.dropShadow.distance),n}static _measureText(t,e,n){const{metricWidth:s,metrics:i,letterSpacingVal:o}=U._measureTextCore(t,e,n),c=-(i.actualBoundingBoxLeft??0);let l=(i.actualBoundingBoxRight??0)-c;return i.width>0&&(l+=o),Math.max(s,l)}static _measureTextAdvance(t,e,n){return U._measureTextCore(t,e,n).metricWidth}static _measureTextCore(t,e,n){let s=!1;U.experimentalLetterSpacingSupported&&(U.experimentalLetterSpacing?(n.letterSpacing=`${e}px`,n.textLetterSpacing=`${e}px`,s=!0):(n.letterSpacing="0px",n.textLetterSpacing="0px"));const i=n.measureText(t);let o=i.width,c=0;return o>0&&(s?c=-e:c=(U.graphemeSegmenter(t).length-1)*e,o+=c),{metricWidth:o,metrics:i,letterSpacingVal:c}}static _wordWrap(t,e,n=U._canvas){return mo(t,e,n,U._measureTextAdvance,U.canBreakWords,U.canBreakChars,U.wordWrapSplit)}static isBreakingSpace(t,e){return xt(t)}static canBreakWords(t,e){return e}static canBreakChars(t,e,n,s,i){return!0}static wordWrapSplit(t){return U.graphemeSegmenter(t)}static measureFont(t){if(U._fonts[t])return U._fonts[t];const e=U._context;e.font=t;const n=e.measureText(U.METRICS_STRING+U.BASELINE_SYMBOL),s=n.actualBoundingBoxAscent??0,i=n.actualBoundingBoxDescent??0,o={ascent:s,descent:i,fontSize:s+i};return U._fonts[t]=o,o}static clearMetrics(t=""){t?delete U._fonts[t]:U._fonts={}}static get _canvas(){if(!U.__canvas){let t;try{const e=new OffscreenCanvas(0,0);if(e.getContext("2d",An)?.measureText)return U.__canvas=e,e;t=me.get().createCanvas()}catch{t=me.get().createCanvas()}t.width=t.height=10,U.__canvas=t}return U.__canvas}static get _context(){return U.__context||(U.__context=U._canvas.getContext("2d",An)),U.__context}};Ft.METRICS_STRING="|ÉqÅ";Ft.BASELINE_SYMBOL="M";Ft.BASELINE_MULTIPLIER=1.4;Ft.HEIGHT_MULTIPLIER=2;Ft.graphemeSegmenter=(()=>{if(typeof Intl?.Segmenter=="function"){const r=new Intl.Segmenter;return t=>{const e=r.segment(t),n=[];let s=0;for(const i of e)n[s++]=i.segment;return n}}return r=>[...r]})();Ft.experimentalLetterSpacing=!1;Ft._fonts={};Ft._measurementCache=Js(1e3);let Rt=Ft;const xo=["serif","sans-serif","monospace","cursive","fantasy","system-ui"];function Ke(r){const t=typeof r.fontSize=="number"?`${r.fontSize}px`:r.fontSize;let e=r.fontFamily;Array.isArray(r.fontFamily)||(e=r.fontFamily.split(","));for(let n=e.length-1;n>=0;n--){let s=e[n].trim();!/([\"\'])[^\'\"]+\1/.test(s)&&!xo.includes(s)&&(s=`"${s}"`),e[n]=s}return`${r.fontStyle} ${r.fontVariant} ${r.fontWeight} ${t} ${e.join(",")}`}const Fn=1e5;function de(r,t,e,n=0,s=0,i=0){if(r.texture===mt.WHITE&&!r.fill)return vt.shared.setValue(r.color).setAlpha(r.alpha??1).toHexa();if(r.fill){if(r.fill instanceof an){const o=r.fill,c=t.createPattern(o.texture.source.resource,"repeat");return Rs.applyPatternTransform(c,o.transform,!1),c}else if(r.fill instanceof ke){const o=r.fill,c=o.type==="linear",a=o.textureSpace==="local";let l=1,h=1;a&&e&&(l=e.width+n,h=e.height+n);let d,u=!1;if(c){const{start:f,end:p}=o;d=t.createLinearGradient(f.x*l+s,f.y*h+i,p.x*l+s,p.y*h+i),u=Math.abs(p.x-f.x)<Math.abs((p.y-f.y)*.1)}else{const{center:f,innerRadius:p,outerCenter:b,outerRadius:m}=o;d=t.createRadialGradient(f.x*l+s,f.y*h+i,p*l,b.x*l+s,b.y*h+i,m*l)}if(u&&a&&e){const f=e.lineHeight/h;for(let p=0;p<e.lines.length;p++){const b=(p*e.lineHeight+n/2)/h;o.colorStops.forEach(m=>{let x=b+m.offset*f;x=Math.max(0,Math.min(1,x)),d.addColorStop(Math.floor(x*Fn)/Fn,vt.shared.setValue(m.color).toHex())})}}else o.colorStops.forEach(f=>{d.addColorStop(f.offset,vt.shared.setValue(f.color).toHex())});return d}}else{const o=t.createPattern(r.texture.source.resource,"repeat"),c=r.matrix.copyTo(Os.shared);return c.scale(r.texture.source.pixelWidth,r.texture.source.pixelHeight),o.setTransform(c),o}return sn("FillStyle not recognised",r),"red"}const zn=new Me;function Qt(r){let t=0;for(let e=0;e<r.length;e++)r.charCodeAt(e)===32&&t++;return t}class bo{getCanvasAndContext(t){const{text:e,style:n,resolution:s=1}=t,i=n._getFinalPadding(),o=Rt.measureText(e||" ",n),c=Math.ceil(Math.ceil(Math.max(1,o.width)+i*2)*s),a=Math.ceil(Math.ceil(Math.max(1,o.height)+i*2)*s),l=Mn.getOptimalCanvasAndContext(c,a);this._renderTextToCanvas(n,i,s,l,o);const h=n.trim?Xs({canvas:l.canvas,width:c,height:a,resolution:1,output:zn}):zn.set(0,0,c,a);return{canvasAndContext:l,frame:h}}returnCanvasAndContext(t){Mn.returnCanvasAndContext(t)}_renderTextToCanvas(t,e,n,s,i){if(i.runsByLine&&i.runsByLine.length>0){this._renderTaggedTextToCanvas(i,t,e,n,s);return}const{canvas:o,context:c}=s,a=Ke(t),l=i.lines,h=i.lineHeight,d=i.lineWidths,u=i.maxLineWidth,f=i.fontProperties,p=o.height;if(c.resetTransform(),c.scale(n,n),c.textBaseline=t.textBaseline,t._stroke?.width){const y=t._stroke;c.lineWidth=y.width,c.miterLimit=y.miterLimit,c.lineJoin=y.join,c.lineCap=y.cap}c.font=a;let b,m;const x=t.dropShadow?2:1,S=(t._stroke?.width??0)/2;let v=(h-f.fontSize)/2;h-f.fontSize<0&&(v=0);for(let y=0;y<x;++y){const _=t.dropShadow&&y===0,M=_?Math.ceil(Math.max(1,p,p/n)+e*2):0,w=M*n;if(_)this._setupDropShadow(c,t,n,w);else{const k=t._gradientBounds,C=t._gradientOffset;if(k){const T={width:k.width,height:k.height,lineHeight:k.height,lines:i.lines};this._setFillAndStrokeStyles(c,t,T,e,S,C?.x??0,C?.y??0)}else C?this._setFillAndStrokeStyles(c,t,i,e,S,C.x,C.y):this._setFillAndStrokeStyles(c,t,i,e,S);c.shadowColor="rgba(0,0,0,0)"}for(let k=0;k<l.length;k++){b=S,m=S+k*h+f.ascent+v,b+=this._getAlignmentOffset(d[k],u,t.align);let C=0;if(t.align==="justify"&&t.wordWrap&&k<l.length-1){const T=Qt(l[k]);T>0&&(C=(u-d[k])/T)}t._stroke?.width&&this._drawLetterSpacing(l[k],t,s,b+e,m+e-M,!0,C),t._fill!==void 0&&this._drawLetterSpacing(l[k],t,s,b+e,m+e-M,!1,C)}}}_renderTaggedTextToCanvas(t,e,n,s,i){const{canvas:o,context:c}=i,{runsByLine:a,lineWidths:l,maxLineWidth:h,lineAscents:d,lineHeights:u,hasDropShadow:f}=t,p=o.height;c.resetTransform(),c.scale(s,s),c.textBaseline=e.textBaseline;const b=f?2:1;let m=e._stroke?.width??0;for(const S of a)for(const v of S){const y=v.style._stroke?.width??0;y>m&&(m=y)}const x=m/2,g=[];for(let S=0;S<a.length;S++){const v=a[S],y=[];for(const _ of v){const M=Ke(_.style);c.font=M,y.push({width:Rt._measureText(_.text,_.style.letterSpacing,c),font:M})}g.push(y)}for(let S=0;S<b;++S){const v=f&&S===0,y=v?Math.ceil(Math.max(1,p,p/s)+n*2):0,_=y*s;v||(c.shadowColor="rgba(0,0,0,0)");let M=x;for(let w=0;w<a.length;w++){const k=a[w],C=l[w],T=d[w],F=u[w],I=g[w];let z=x;z+=this._getAlignmentOffset(C,h,e.align);let O=0;if(e.align==="justify"&&e.wordWrap&&w<a.length-1){let G=0;for(const A of k)G+=Qt(A.text);G>0&&(O=(h-C)/G)}const D=M+T;let R=z+n;for(let G=0;G<k.length;G++){const A=k[G],{width:E,font:B}=I[G];if(c.font=B,c.textBaseline=A.style.textBaseline,A.style._stroke?.width){const $=A.style._stroke;if(c.lineWidth=$.width,c.miterLimit=$.miterLimit,c.lineJoin=$.join,c.lineCap=$.cap,v)if(A.style.dropShadow)this._setupDropShadow(c,A.style,s,_);else{const J=Qt(A.text);R+=E+J*O;continue}else{const J=Rt.measureFont(B),rt=A.style.lineHeight||J.fontSize,N={width:E,height:rt,lineHeight:rt,lines:[A.text]};c.strokeStyle=de($,c,N,n*2,R-n,M)}this._drawLetterSpacing(A.text,A.style,i,R,D+n-y,!0,O)}const V=Qt(A.text);R+=E+V*O}R=z+n;for(let G=0;G<k.length;G++){const A=k[G],{width:E,font:B}=I[G];if(c.font=B,c.textBaseline=A.style.textBaseline,A.style._fill!==void 0){if(v)if(A.style.dropShadow)this._setupDropShadow(c,A.style,s,_);else{const $=Qt(A.text);R+=E+$*O;continue}else{const $=Rt.measureFont(B),J=A.style.lineHeight||$.fontSize,rt={width:E,height:J,lineHeight:J,lines:[A.text]};c.fillStyle=de(A.style._fill,c,rt,n*2,R-n,M)}this._drawLetterSpacing(A.text,A.style,i,R,D+n-y,!1,O)}const V=Qt(A.text);R+=E+V*O}M+=F}}}_setFillAndStrokeStyles(t,e,n,s,i,o=0,c=0){if(t.fillStyle=e._fill?de(e._fill,t,n,s*2,o,c):null,e._stroke?.width){const a=i+s*2;t.strokeStyle=de(e._stroke,t,n,a,o,c)}}_setupDropShadow(t,e,n,s){t.fillStyle="black",t.strokeStyle="black";const i=e.dropShadow,o=i.color,c=i.alpha;t.shadowColor=vt.shared.setValue(o).setAlpha(c).toRgbaString();const a=i.blur*n,l=i.distance*n;t.shadowBlur=a,t.shadowOffsetX=Math.cos(i.angle)*l,t.shadowOffsetY=Math.sin(i.angle)*l+s}_getAlignmentOffset(t,e,n){return n==="right"?e-t:n==="center"?(e-t)/2:0}_drawLetterSpacing(t,e,n,s,i,o=!1,c=0){const{context:a}=n,l=e.letterSpacing;let h=!1;if(Rt.experimentalLetterSpacingSupported&&(Rt.experimentalLetterSpacing?(a.letterSpacing=`${l}px`,a.textLetterSpacing=`${l}px`,h=!0):(a.letterSpacing="0px",a.textLetterSpacing="0px")),(l===0||h)&&c===0){o?a.strokeText(t,s,i):a.fillText(t,s,i);return}if(c!==0&&(l===0||h)){const b=t.split(" ");let m=s;const x=a.measureText(" ").width;for(let g=0;g<b.length;g++)o?a.strokeText(b[g],m,i):a.fillText(b[g],m,i),m+=a.measureText(b[g]).width+x+c;return}let d=s;const u=Rt.graphemeSegmenter(t);let f=a.measureText(t).width,p=0;for(let b=0;b<u.length;++b){const m=u[b];o?a.strokeText(m,d,i):a.fillText(m,d,i);let x="";for(let g=b+1;g<u.length;++g)x+=u[g];p=a.measureText(x).width,d+=f-p+l,m===" "&&(d+=c),f=p}}}const Zt=new bo,ln=class Vt extends Ws{constructor(t={}){super(),this.uid=Bs("textStyle"),this._tick=0,this._cachedFontString=null,yo(t),t instanceof Vt&&(t=t._toObject());const s={...Vt.defaultTextStyle,...t};for(const i in s){const o=i;this[o]=s[i]}this._tagStyles=t.tagStyles??void 0,this.update(),this._tick=0}get align(){return this._align}set align(t){this._align!==t&&(this._align=t,this.update())}get breakWords(){return this._breakWords}set breakWords(t){this._breakWords!==t&&(this._breakWords=t,this.update())}get dropShadow(){return this._dropShadow}set dropShadow(t){this._dropShadow!==t&&(t!==null&&typeof t=="object"?this._dropShadow=this._createProxy({...Vt.defaultDropShadow,...t}):this._dropShadow=t?this._createProxy({...Vt.defaultDropShadow}):null,this.update())}get fontFamily(){return this._fontFamily}set fontFamily(t){this._fontFamily!==t&&(this._fontFamily=t,this.update())}get fontSize(){return this._fontSize}set fontSize(t){this._fontSize!==t&&(typeof t=="string"?this._fontSize=parseInt(t,10):this._fontSize=t,this.update())}get fontStyle(){return this._fontStyle}set fontStyle(t){this._fontStyle!==t&&(this._fontStyle=t.toLowerCase(),this.update())}get fontVariant(){return this._fontVariant}set fontVariant(t){this._fontVariant!==t&&(this._fontVariant=t,this.update())}get fontWeight(){return this._fontWeight}set fontWeight(t){this._fontWeight!==t&&(this._fontWeight=t,this.update())}get leading(){return this._leading}set leading(t){this._leading!==t&&(this._leading=t,this.update())}get letterSpacing(){return this._letterSpacing}set letterSpacing(t){this._letterSpacing!==t&&(this._letterSpacing=t,this.update())}get lineHeight(){return this._lineHeight}set lineHeight(t){this._lineHeight!==t&&(this._lineHeight=t,this.update())}get padding(){return this._padding}set padding(t){this._padding!==t&&(this._padding=t,this.update())}get filters(){return this._filters}set filters(t){this._filters!==t&&(this._filters=Object.freeze(t),this.update())}get trim(){return this._trim}set trim(t){this._trim!==t&&(this._trim=t,this.update())}get textBaseline(){return this._textBaseline}set textBaseline(t){this._textBaseline!==t&&(this._textBaseline=t,this.update())}get whiteSpace(){return this._whiteSpace}set whiteSpace(t){this._whiteSpace!==t&&(this._whiteSpace=t,this.update())}get wordWrap(){return this._wordWrap}set wordWrap(t){this._wordWrap!==t&&(this._wordWrap=t,this.update())}get wordWrapWidth(){return this._wordWrapWidth}set wordWrapWidth(t){this._wordWrapWidth!==t&&(this._wordWrapWidth=t,this.update())}get fill(){return this._originalFill}set fill(t){t!==this._originalFill&&(this._originalFill=t,this._isFillStyle(t)&&(this._originalFill=this._createProxy({...Xt.defaultFillStyle,...t},()=>{this._fill=wn({...this._originalFill},Xt.defaultFillStyle)})),this._fill=wn(t===0?"black":t,Xt.defaultFillStyle),this.update())}get stroke(){return this._originalStroke}set stroke(t){t!==this._originalStroke&&(this._originalStroke=t,this._isFillStyle(t)&&(this._originalStroke=this._createProxy({...Xt.defaultStrokeStyle,...t},()=>{this._stroke=Sn({...this._originalStroke},Xt.defaultStrokeStyle)})),this._stroke=Sn(t,Xt.defaultStrokeStyle),this.update())}get tagStyles(){return this._tagStyles}set tagStyles(t){this._tagStyles!==t&&(this._tagStyles=t??void 0,this.update())}update(){this._tick++,this._cachedFontString=null,this.emit("update",this)}reset(){const t=Vt.defaultTextStyle;for(const e in t)this[e]=t[e]}assign(t){for(const e in t){const n=e;this[n]=t[e]}return this}get styleKey(){return`${this.uid}-${this._tick}`}get _fontString(){return this._cachedFontString===null&&(this._cachedFontString=Ke(this)),this._cachedFontString}_toObject(){return{align:this.align,breakWords:this.breakWords,dropShadow:this._dropShadow?{...this._dropShadow}:null,fill:this._fill?{...this._fill}:void 0,fontFamily:this.fontFamily,fontSize:this.fontSize,fontStyle:this.fontStyle,fontVariant:this.fontVariant,fontWeight:this.fontWeight,leading:this.leading,letterSpacing:this.letterSpacing,lineHeight:this.lineHeight,padding:this.padding,stroke:this._stroke?{...this._stroke}:void 0,textBaseline:this.textBaseline,trim:this.trim,whiteSpace:this.whiteSpace,wordWrap:this.wordWrap,wordWrapWidth:this.wordWrapWidth,filters:this._filters?[...this._filters]:void 0,tagStyles:this._tagStyles?{...this._tagStyles}:void 0}}clone(){return new Vt(this._toObject())}_getFinalPadding(){let t=0;if(this._filters)for(let e=0;e<this._filters.length;e++)t+=this._filters[e].padding;return Math.max(this._padding,t)}destroy(t=!1){if(this.removeAllListeners(),typeof t=="boolean"?t:t?.texture){const n=typeof t=="boolean"?t:t?.textureSource;this._fill?.texture&&this._fill.texture.destroy(n),this._originalFill?.texture&&this._originalFill.texture.destroy(n),this._stroke?.texture&&this._stroke.texture.destroy(n),this._originalStroke?.texture&&this._originalStroke.texture.destroy(n)}this._fill=null,this._stroke=null,this.dropShadow=null,this._originalStroke=null,this._originalFill=null}_createProxy(t,e){return new Proxy(t,{set:(n,s,i)=>(n[s]===i||(n[s]=i,e?.(s,i),this.update()),!0)})}_isFillStyle(t){return(t??null)!==null&&!(vt.isColorLike(t)||t instanceof ke||t instanceof an)}};ln.defaultDropShadow={alpha:1,angle:Math.PI/6,blur:0,color:"black",distance:5};ln.defaultTextStyle={align:"left",breakWords:!1,dropShadow:null,fill:"black",fontFamily:"Arial",fontSize:26,fontStyle:"normal",fontVariant:"normal",fontWeight:"normal",leading:0,letterSpacing:0,lineHeight:0,padding:0,stroke:null,textBaseline:"alphabetic",trim:!1,whiteSpace:"pre",wordWrap:!1,wordWrapWidth:100};let Ce=ln;function yo(r){const t=r;if(typeof t.dropShadow=="boolean"&&t.dropShadow){const e=Ce.defaultDropShadow;r.dropShadow={alpha:t.dropShadowAlpha??e.alpha,angle:t.dropShadowAngle??e.angle,blur:t.dropShadowBlur??e.blur,color:t.dropShadowColor??e.color,distance:t.dropShadowDistance??e.distance}}if(t.strokeThickness!==void 0){Dt(He,"strokeThickness is now a part of stroke");const e=t.stroke;let n={};if(vt.isColorLike(e))n.color=e;else if(e instanceof ke||e instanceof an)n.fill=e;else if(Object.hasOwnProperty.call(e,"color")||Object.hasOwnProperty.call(e,"fill"))n=e;else throw new Error("Invalid stroke value.");r.stroke={...n,width:t.strokeThickness}}if(Array.isArray(t.fillGradientStops)){if(Dt(He,"gradient fill is now a fill pattern: `new FillGradient(...)`"),!Array.isArray(t.fill)||t.fill.length===0)throw new Error("Invalid fill value. Expected an array of colors for gradient fill.");t.fill.length!==t.fillGradientStops.length&&sn("The number of fill colors must match the number of fill gradient stops.");const e=new ke({start:{x:0,y:0},end:{x:0,y:1},textureSpace:"local"}),n=t.fillGradientStops.slice(),s=t.fill.map(i=>vt.shared.setValue(i).toNumber());n.forEach((i,o)=>{e.addColorStop(i,s[o])}),r.fill={fill:e}}}let In=!1;function vo(r){if(In)return;const t=new Ve({scaleMode:r.scaleMode});r._resourceId!==t._resourceId&&(In=!0,sn("Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored"))}function wo(r,t){const{texture:e,bounds:n}=r,s=t._style._getFinalPadding();Es(n,t._anchor,e);const i=t._anchor._x*s*2,o=t._anchor._y*s*2;n.minX-=s-i,n.minY-=s-o,n.maxX-=s-i,n.maxY-=s-o}class So extends Us{}class fr{constructor(t){this._renderer=t,t.runners.resolutionChange.add(this),t.runners.contextChange.add(this),this._managedTexts=new Ds({renderer:t,type:"renderable",onUnload:this.onTextUnload.bind(this),name:"canvasText"})}resolutionChange(){for(const t in this._managedTexts.items){const e=this._managedTexts.items[t];e?._autoResolution&&e.onViewUpdate()}}contextChange(){for(const t in this._managedTexts.items)this._managedTexts.items[t]?.unload()}validateRenderable(t){const e=this._getGpuText(t),n=t.styleKey;return e.currentKey!==n?!0:t._didTextUpdate}addRenderable(t,e){const n=this._getGpuText(t);if(t._didTextUpdate||n.currentKey!==t.styleKey){const s=t._autoResolution?this._renderer.resolution:t.resolution;(n.currentKey!==t.styleKey||t._resolution!==s)&&this._updateGpuText(t),t._didTextUpdate=!1,wo(n,t)}this._renderer.renderPipes.batch.addToBatch(n,e)}updateRenderable(t){const e=this._getGpuText(t);e._batcher.updateElement(e)}_updateGpuText(t){const e=this._getGpuText(t);e.texture&&this._renderer.canvasText.decreaseReferenceCount(e.currentKey),t._resolution=t._autoResolution?this._renderer.resolution:t.resolution,e.texture=this._renderer.canvasText.getManagedTexture(t),e.currentKey=t.styleKey}_getGpuText(t){return t._gpuData[this._renderer.uid]||this.initGpuText(t)}initGpuText(t){const e=new So;return e.currentKey="--",e.renderable=t,e.transform=t.groupTransform,e.bounds={minX:0,maxX:1,minY:0,maxY:0},e.roundPixels=this._renderer._roundPixels|t._roundPixels,t._gpuData[this._renderer.uid]=e,this._managedTexts.add(t),e}onTextUnload(t){const e=t._gpuData[this._renderer.uid];if(!e)return;const{canvasText:n}=this._renderer;n.getReferenceCount(e.currentKey)>0?n.decreaseReferenceCount(e.currentKey):e.texture&&n.returnTexture(e.texture)}destroy(){this._managedTexts.destroy(),this._renderer=null}}fr.extension={type:[te.WebGLPipes,te.WebGPUPipes,te.CanvasPipes],name:"text"};class dr{constructor(t,e){this._activeTextures={},this._renderer=t,this._retainCanvasContext=e}getTexture(t,e,n,s){typeof t=="string"&&(Dt("8.0.0","CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments"),t={text:t,style:n,resolution:e}),t.style instanceof Ce||(t.style=new Ce(t.style)),typeof t.text!="string"&&(t.text=t.text.toString());const{text:i,style:o,textureStyle:c,autoGenerateMipmaps:a}=t,l=t.resolution??this._renderer.resolution,{frame:h,canvasAndContext:d}=Zt.getCanvasAndContext({text:i,style:o,resolution:l}),u=Ls(d.canvas,h.width,h.height,l,a,c?.scaleMode);if(o.trim&&(h.pad(o.padding),u.frame.copyFrom(h),u.frame.scale(1/l),u.updateUvs()),o.filters){const f=this._applyFilters(u,o.filters);return this.returnTexture(u),Zt.returnCanvasAndContext(d),f}return this._renderer.texture.initSource(u._source),this._retainCanvasContext||Zt.returnCanvasAndContext(d),u}returnTexture(t){const e=t.source,n=e.resource;if(this._retainCanvasContext&&n?.getContext){const s=n.getContext("2d");s&&Zt.returnCanvasAndContext({canvas:n,context:s})}e.resource=null,e.uploadMethodId="unknown",e.alphaMode="no-premultiply-alpha",qe.returnTexture(t)}renderTextToCanvas(){Dt("8.10.0","CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead")}getManagedTexture(t){t._resolution=t._autoResolution?this._renderer.resolution:t.resolution;const e=t.styleKey;if(this._activeTextures[e])return this._increaseReferenceCount(e),this._activeTextures[e].texture;const n=this.getTexture({text:t.text,style:t.style,resolution:t._resolution,textureStyle:t.textureStyle,autoGenerateMipmaps:t.autoGenerateMipmaps});return this._activeTextures[e]={texture:n,usageCount:1},n}decreaseReferenceCount(t){const e=this._activeTextures[t];e&&(e.usageCount--,e.usageCount===0&&(this.returnTexture(e.texture),this._activeTextures[t]=null))}getReferenceCount(t){return this._activeTextures[t]?.usageCount??0}_increaseReferenceCount(t){this._activeTextures[t].usageCount++}_applyFilters(t,e){const n=this._renderer.renderTarget.renderTarget,s=this._renderer.filter.generateFilteredTexture({texture:t,filters:e});return this._renderer.renderTarget.bind({target:n,clear:!1}),s}destroy(){this._renderer=null;for(const t in this._activeTextures)this._activeTextures[t]&&this.returnTexture(this._activeTextures[t].texture);this._activeTextures=null}}class pr extends dr{constructor(t){super(t,!0)}}pr.extension={type:[te.CanvasSystem],name:"canvasText"};class gr extends dr{constructor(t){super(t,!1)}}gr.extension={type:[te.WebGLSystem,te.WebGPUSystem],name:"canvasText"};on.add(pr);on.add(gr);on.add(fr);class qt extends Ks{constructor(...t){const e=Ys(t,"Text");super(e,Ce),this.renderPipeId="text",e.textureStyle&&(this.textureStyle=e.textureStyle instanceof Ve?e.textureStyle:new Ve(e.textureStyle),vo(this.textureStyle)),this.autoGenerateMipmaps=e.autoGenerateMipmaps??Gs.defaultOptions.autoGenerateMipmaps}updateBounds(){const t=this._bounds,e=this._anchor;let n=0,s=0;if(this._style.trim){const{frame:i,canvasAndContext:o}=Zt.getCanvasAndContext({text:this.text,style:this._style,resolution:1});Zt.returnCanvasAndContext(o),n=i.width,s=i.height}else{const i=Rt.measureText(this._text,this._style);n=i.width,s=i.height}t.minX=-e._x*n,t.maxX=t.minX+n,t.minY=-e._y*s,t.maxY=t.minY+s}}var Mo=`precision highp float;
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
`,ko=`struct AsciiUniforms {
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
}`,_o=Object.defineProperty,Co=(r,t,e)=>t in r?_o(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Ye=(r,t,e)=>(Co(r,typeof t!="symbol"?t+"":t,e),e);const mr=class xr extends bt{constructor(...t){let e=t[0]??{};typeof e=="number"&&(Dt("6.0.0","AsciiFilter constructor params are now options object. See params: { size, color, replaceColor }"),e={size:e});const n=e?.color&&e.replaceColor!==!1;e={...xr.DEFAULT_OPTIONS,...e};const s=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:ko,entryPoint:"mainFragment"}}),i=St.from({vertex:At,fragment:Mo,name:"ascii-filter"});super({gpuProgram:s,glProgram:i,resources:{asciiUniforms:{uSize:{value:e.size,type:"f32"},uColor:{value:new Float32Array(3),type:"vec3<f32>"},uReplaceColor:{value:Number(n),type:"f32"}}}}),Ye(this,"uniforms"),Ye(this,"_color"),this.uniforms=this.resources.asciiUniforms.uniforms,this._color=new vt,this.color=e.color??16777215}get size(){return this.uniforms.uSize}set size(t){this.uniforms.uSize=t}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,s]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=s}get replaceColor(){return this.uniforms.uReplaceColor>.5}set replaceColor(t){this.uniforms.uReplaceColor=t?1:0}};Ye(mr,"DEFAULT_OPTIONS",{size:8,color:16777215,replaceColor:!1});let To=mr;var Ao=`precision highp float;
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
`,Fo=`struct BulgePinchUniforms {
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
}`,zo=Object.defineProperty,Io=(r,t,e)=>t in r?zo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,br=(r,t,e)=>(Io(r,typeof t!="symbol"?t+"":t,e),e);const yr=class vr extends bt{constructor(t){t={...vr.DEFAULT_OPTIONS,...t};const e=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:Fo,entryPoint:"mainFragment"}}),n=St.from({vertex:At,fragment:Ao,name:"bulge-pinch-filter"});super({gpuProgram:e,glProgram:n,resources:{bulgePinchUniforms:{uDimensions:{value:[0,0],type:"vec2<f32>"},uCenter:{value:{x:0,y:0},type:"vec2<f32>"},uRadius:{value:t.radius,type:"f32"},uStrength:{value:t.strength,type:"f32"}}}}),br(this,"uniforms"),this.uniforms=this.resources.bulgePinchUniforms.uniforms,Object.assign(this,t)}apply(t,e,n,s){this.uniforms.uDimensions[0]=e.frame.width,this.uniforms.uDimensions[1]=e.frame.height,t.applyFilter(this,e,n,s)}get center(){return this.uniforms.uCenter}set center(t){typeof t=="number"&&(t={x:t,y:t}),Array.isArray(t)&&(t={x:t[0],y:t[1]}),this.uniforms.uCenter=t}get centerX(){return this.uniforms.uCenter.x}set centerX(t){this.uniforms.uCenter.x=t}get centerY(){return this.uniforms.uCenter.y}set centerY(t){this.uniforms.uCenter.y=t}get radius(){return this.uniforms.uRadius}set radius(t){this.uniforms.uRadius=t}get strength(){return this.uniforms.uStrength}set strength(t){this.uniforms.uStrength=t}};br(yr,"DEFAULT_OPTIONS",{center:{x:.5,y:.5},radius:100,strength:1});let Oo=yr;var Wo=`in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec3 uColor;
uniform float uAlpha;

void main(void) {
    vec4 c = texture(uTexture, vTextureCoord);
    finalColor = vec4(mix(c.rgb, uColor * c.a, uAlpha), c.a);
}`,Bo=`struct ColorOverlayUniforms {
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
`,Eo=Object.defineProperty,Go=(r,t,e)=>t in r?Eo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,je=(r,t,e)=>(Go(r,typeof t!="symbol"?t+"":t,e),e);const wr=class Sr extends bt{constructor(...t){let e=t[0]??{};(typeof e=="number"||Array.isArray(e)||e instanceof Float32Array)&&(Dt("6.0.0","ColorOverlayFilter constructor params are now options object. See params: { color, alpha }"),e={color:e},t[1]!==void 0&&(e.alpha=t[1])),e={...Sr.DEFAULT_OPTIONS,...e};const n=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:Bo,entryPoint:"mainFragment"}}),s=St.from({vertex:At,fragment:Wo,name:"color-overlay-filter"});super({gpuProgram:n,glProgram:s,resources:{colorOverlayUniforms:{uColor:{value:new Float32Array(3),type:"vec3<f32>"},uAlpha:{value:e.alpha,type:"f32"}}}}),je(this,"uniforms"),je(this,"_color"),this.uniforms=this.resources.colorOverlayUniforms.uniforms,this._color=new vt,this.color=e.color??0}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,s]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=s}get alpha(){return this.uniforms.uAlpha}set alpha(t){this.uniforms.uAlpha=t}};je(wr,"DEFAULT_OPTIONS",{color:0,alpha:1});let Ro=wr;var Do=`in vec2 vTextureCoord;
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
`,Uo=`@group(0) @binding(1) var uTexture: texture_2d<f32>; 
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
}`;class No extends bt{constructor(){const t=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:Uo,entryPoint:"mainFragment"}}),e=St.from({vertex:At,fragment:Do,name:"cross-hatch-filter"});super({gpuProgram:t,glProgram:e,resources:{}})}}var Lo=`precision highp float;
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
`,$o=`struct GlowUniforms {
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

const PI: f32 = 3.14159265358979323846264;`,Ho=Object.defineProperty,Vo=(r,t,e)=>t in r?Ho(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Xe=(r,t,e)=>(Vo(r,typeof t!="symbol"?t+"":t,e),e);const Mr=class kr extends bt{constructor(t){t={...kr.DEFAULT_OPTIONS,...t};const e=t.distance??10,n=t.quality??.1,s=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:$o,entryPoint:"mainFragment"}}),i=St.from({vertex:At,fragment:Lo.replace(/__ANGLE_STEP_SIZE__/gi,`${(1/n/e).toFixed(7)}`).replace(/__DIST__/gi,`${e.toFixed(0)}.0`),name:"glow-filter"});super({gpuProgram:s,glProgram:i,resources:{glowUniforms:{uDistance:{value:e,type:"f32"},uStrength:{value:[t.innerStrength,t.outerStrength],type:"vec2<f32>"},uColor:{value:new Float32Array(3),type:"vec3<f32>"},uAlpha:{value:t.alpha,type:"f32"},uQuality:{value:n,type:"f32"},uKnockout:{value:t?.knockout??!1?1:0,type:"f32"}}},padding:e}),Xe(this,"uniforms"),Xe(this,"_color"),this.uniforms=this.resources.glowUniforms.uniforms,this._color=new vt,this.color=t.color??16777215}get distance(){return this.uniforms.uDistance}set distance(t){this.uniforms.uDistance=this.padding=t}get innerStrength(){return this.uniforms.uStrength[0]}set innerStrength(t){this.uniforms.uStrength[0]=t}get outerStrength(){return this.uniforms.uStrength[1]}set outerStrength(t){this.uniforms.uStrength[1]=t}get color(){return this._color.value}set color(t){this._color.setValue(t);const[e,n,s]=this._color.toArray();this.uniforms.uColor[0]=e,this.uniforms.uColor[1]=n,this.uniforms.uColor[2]=s}get alpha(){return this.uniforms.uAlpha}set alpha(t){this.uniforms.uAlpha=t}get quality(){return this.uniforms.uQuality}set quality(t){this.uniforms.uQuality=t}get knockout(){return this.uniforms.uKnockout===1}set knockout(t){this.uniforms.uKnockout=t?1:0}};Xe(Mr,"DEFAULT_OPTIONS",{distance:10,outerStrength:4,innerStrength:0,color:16777215,alpha:1,quality:.1,knockout:!1});let On=Mr;var qo=`precision highp float;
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
`,Ko=`struct ReflectionUniforms {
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
}`,Yo=Object.defineProperty,jo=(r,t,e)=>t in r?Yo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Qe=(r,t,e)=>(jo(r,typeof t!="symbol"?t+"":t,e),e);const _r=class Cr extends bt{constructor(t){t={...Cr.DEFAULT_OPTIONS,...t};const e=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:Ko,entryPoint:"mainFragment"}}),n=St.from({vertex:At,fragment:qo,name:"reflection-filter"});super({gpuProgram:e,glProgram:n,resources:{reflectionUniforms:{uMirror:{value:t.mirror?1:0,type:"f32"},uBoundary:{value:t.boundary,type:"f32"},uAmplitude:{value:t.amplitude,type:"vec2<f32>"},uWavelength:{value:t.waveLength,type:"vec2<f32>"},uAlpha:{value:t.alpha,type:"vec2<f32>"},uTime:{value:t.time,type:"f32"},uDimensions:{value:new Float32Array(2),type:"vec2<f32>"}}}}),Qe(this,"uniforms"),Qe(this,"time",0),this.uniforms=this.resources.reflectionUniforms.uniforms,Object.assign(this,t)}apply(t,e,n,s){this.uniforms.uDimensions[0]=e.frame.width,this.uniforms.uDimensions[1]=e.frame.height,this.uniforms.uTime=this.time,t.applyFilter(this,e,n,s)}get mirror(){return this.uniforms.uMirror>.5}set mirror(t){this.uniforms.uMirror=t?1:0}get boundary(){return this.uniforms.uBoundary}set boundary(t){this.uniforms.uBoundary=t}get amplitude(){return Array.from(this.uniforms.uAmplitude)}set amplitude(t){this.uniforms.uAmplitude[0]=t[0],this.uniforms.uAmplitude[1]=t[1]}get amplitudeStart(){return this.uniforms.uAmplitude[0]}set amplitudeStart(t){this.uniforms.uAmplitude[0]=t}get amplitudeEnd(){return this.uniforms.uAmplitude[1]}set amplitudeEnd(t){this.uniforms.uAmplitude[1]=t}get waveLength(){return Array.from(this.uniforms.uWavelength)}set waveLength(t){this.uniforms.uWavelength[0]=t[0],this.uniforms.uWavelength[1]=t[1]}get wavelengthStart(){return this.uniforms.uWavelength[0]}set wavelengthStart(t){this.uniforms.uWavelength[0]=t}get wavelengthEnd(){return this.uniforms.uWavelength[1]}set wavelengthEnd(t){this.uniforms.uWavelength[1]=t}get alpha(){return Array.from(this.uniforms.uAlpha)}set alpha(t){this.uniforms.uAlpha[0]=t[0],this.uniforms.uAlpha[1]=t[1]}get alphaStart(){return this.uniforms.uAlpha[0]}set alphaStart(t){this.uniforms.uAlpha[0]=t}get alphaEnd(){return this.uniforms.uAlpha[1]}set alphaEnd(t){this.uniforms.uAlpha[1]=t}};Qe(_r,"DEFAULT_OPTIONS",{mirror:!0,boundary:.5,amplitude:[0,20],waveLength:[30,100],alpha:[1,1],time:0});let Xo=_r;var Qo=`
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
`,Jo=`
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
`,Zo=Object.defineProperty,Po=(r,t,e)=>t in r?Zo(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Je=(r,t,e)=>(Po(r,typeof t!="symbol"?t+"":t,e),e);const Tr=class Ar extends bt{constructor(...t){let e=t[0]??{};(Array.isArray(e)||"x"in e&&"y"in e)&&(Dt("6.0.0","ShockwaveFilter constructor params are now options object. See params: { center, speed, amplitude, wavelength, brightness, radius, time }"),e={center:e,...t[1]},t[2]!==void 0&&(e.time=t[2])),e={...Ar.DEFAULT_OPTIONS,...e};const n=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:Jo,entryPoint:"mainFragment"}}),s=St.from({vertex:At,fragment:Qo,name:"shockwave-filter"});super({gpuProgram:n,glProgram:s,resources:{shockwaveUniforms:{uTime:{value:e.time,type:"f32"},uCenter:{value:e.center,type:"vec2<f32>"},uSpeed:{value:e.speed,type:"f32"},uWave:{value:new Float32Array(4),type:"vec4<f32>"}}}}),Je(this,"uniforms"),Je(this,"time"),this.time=0,this.uniforms=this.resources.shockwaveUniforms.uniforms,Object.assign(this,e)}apply(t,e,n,s){this.uniforms.uTime=this.time,t.applyFilter(this,e,n,s)}get center(){return this.uniforms.uCenter}set center(t){Array.isArray(t)&&(t={x:t[0],y:t[1]}),this.uniforms.uCenter=t}get centerX(){return this.uniforms.uCenter.x}set centerX(t){this.uniforms.uCenter.x=t}get centerY(){return this.uniforms.uCenter.y}set centerY(t){this.uniforms.uCenter.y=t}get speed(){return this.uniforms.uSpeed}set speed(t){this.uniforms.uSpeed=t}get amplitude(){return this.uniforms.uWave[0]}set amplitude(t){this.uniforms.uWave[0]=t}get wavelength(){return this.uniforms.uWave[1]}set wavelength(t){this.uniforms.uWave[1]=t}get brightness(){return this.uniforms.uWave[2]}set brightness(t){this.uniforms.uWave[2]=t}get radius(){return this.uniforms.uWave[3]}set radius(t){this.uniforms.uWave[3]=t}};Je(Tr,"DEFAULT_OPTIONS",{center:{x:0,y:0},speed:500,amplitude:30,wavelength:160,brightness:1,radius:-1});let Ze=Tr;var ti=`precision highp float;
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
`,ei=`struct TiltShiftUniforms {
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
}`,ni=Object.defineProperty,ri=(r,t,e)=>t in r?ni(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Pe=(r,t,e)=>(ri(r,typeof t!="symbol"?t+"":t,e),e);const Fr=class zr extends bt{constructor(t){const{width:e,height:n}=Ns.defaultOptions;t={...zr.DEFAULT_OPTIONS,start:{x:0,y:n/2},end:{x:e,y:n/2},...t};const s=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:ei,entryPoint:"mainFragment"}}),i=St.from({vertex:At,fragment:ti,name:"tilt-shift-axis-filter"});super({gpuProgram:s,glProgram:i,resources:{tiltShiftUniforms:{uBlur:{value:new Float32Array([t.blur,t.gradientBlur]),type:"vec2<f32>"},uStart:{value:t.start,type:"vec2<f32>"},uEnd:{value:t.end,type:"vec2<f32>"},uDelta:{value:new Float32Array([0,0]),type:"vec2<f32>"}}}}),Pe(this,"uniforms"),Pe(this,"_tiltAxis"),this.uniforms=this.resources.tiltShiftUniforms.uniforms,this._tiltAxis=t.axis}updateDelta(){if(this.uniforms.uDelta[0]=0,this.uniforms.uDelta[1]=0,this._tiltAxis===void 0)return;const t=this.uniforms.uEnd,e=this.uniforms.uStart,n=t.x-e.x,s=t.y-e.y,i=Math.sqrt(n*n+s*s),o=this._tiltAxis==="vertical";this.uniforms.uDelta[0]=o?-s/i:n/i,this.uniforms.uDelta[1]=o?n/i:s/i}};Pe(Fr,"DEFAULT_OPTIONS",{blur:100,gradientBlur:600});let We=Fr;var si=Object.defineProperty,oi=(r,t,e)=>t in r?si(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,ii=(r,t,e)=>(oi(r,t+"",e),e);class ai extends We{constructor(t){t={...We.DEFAULT_OPTIONS,...t},super({...t,axis:"horizontal"}),ii(this,"_tiltShiftYFilter"),this._tiltShiftYFilter=new We({...t,axis:"vertical"}),this.updateDelta(),Object.assign(this,t)}apply(t,e,n,s){const i=qe.getSameSizeTexture(e);t.applyFilter(this,e,i,!0),t.applyFilter(this._tiltShiftYFilter,i,n,s),qe.returnTexture(i)}updateDelta(){super.updateDelta(),this._tiltShiftYFilter.updateDelta()}get blur(){return this.uniforms.uBlur[0]}set blur(t){this.uniforms.uBlur[0]=this._tiltShiftYFilter.uniforms.uBlur[0]=t}get gradientBlur(){return this.uniforms.uBlur[1]}set gradientBlur(t){this.uniforms.uBlur[1]=this._tiltShiftYFilter.uniforms.uBlur[1]=t}get start(){return this.uniforms.uStart}set start(t){this.uniforms.uStart=this._tiltShiftYFilter.uniforms.uStart=t,this.updateDelta()}get startX(){return this.start.x}set startX(t){this.start.x=t,this.updateDelta()}get startY(){return this.start.y}set startY(t){this.start.y=t,this.updateDelta()}get end(){return this.uniforms.uEnd}set end(t){this.uniforms.uEnd=this._tiltShiftYFilter.uniforms.uEnd=t,this.updateDelta()}get endX(){return this.end.x}set endX(t){this.end.x=t,this.updateDelta()}get endY(){return this.end.y}set endY(t){this.end.y=t,this.updateDelta()}}var li=`precision highp float;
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
`,ci=`struct TwistUniforms {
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
`,ui=Object.defineProperty,hi=(r,t,e)=>t in r?ui(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e,Ir=(r,t,e)=>(hi(r,typeof t!="symbol"?t+"":t,e),e);const Or=class Wr extends bt{constructor(t){t={...Wr.DEFAULT_OPTIONS,...t};const e=wt.from({vertex:{source:Tt,entryPoint:"mainVertex"},fragment:{source:ci,entryPoint:"mainFragment"}}),n=St.from({vertex:At,fragment:li,name:"twist-filter"});super({gpuProgram:e,glProgram:n,resources:{twistUniforms:{uTwist:{value:[t.radius??0,t.angle??0],type:"vec2<f32>"},uOffset:{value:t.offset,type:"vec2<f32>"}}},...t}),Ir(this,"uniforms"),this.uniforms=this.resources.twistUniforms.uniforms}get radius(){return this.uniforms.uTwist[0]}set radius(t){this.uniforms.uTwist[0]=t}get angle(){return this.uniforms.uTwist[1]}set angle(t){this.uniforms.uTwist[1]=t}get offset(){return this.uniforms.uOffset}set offset(t){this.uniforms.uOffset=t}get offsetX(){return this.offset.x}set offsetX(t){this.offset.x=t}get offsetY(){return this.offset.y}set offsetY(t){this.offset.y=t}};Ir(Or,"DEFAULT_OPTIONS",{padding:20,radius:200,angle:4,offset:{x:0,y:0}});let fi=Or;const di=/^[぀-ヿ㐀-鿿]{4,}$/,ut=r=>+(+r).toFixed(3);function ze(r){const t=[],e=String(r??"");let n=0;for(const s of e.split(`
`)){for(const i of s.matchAll(/\S+/g)){const o=i[0],c=n+i.index;if(di.test(o)){let a=0;for(const l of o)t.push({w:l,a:c+a,b:c+a+l.length}),a+=l.length}else t.push({w:o,a:c,b:c+o.length})}n+=s.length+1}return t}function pi(r,t){const e={...r,t:ut(Math.max(0,r.t+t)),end:ut(Math.max(.05,r.end+t))};return Array.isArray(r.words)&&(e.words=r.words.map(n=>({t:ut(n.t+t),...Number.isFinite(n.end)?{end:ut(n.end+t)}:{}}))),e}function Za(r,t,e,n){const s=ze(r.text),i=Yt(r,e,n);if(s.length<2||i.length!==s.length)return null;let o=-1,c=1/0;for(let p=1;p<i.length;p++){const b=Math.abs(i[p].t-t);b<c&&(c=b,o=p)}if(o<1)return null;const a=r.text.slice(0,s[o].a).trim(),l=r.text.slice(s[o].a).trim();if(!a||!l)return null;const h=i[o].t,d=Array.isArray(r.words)&&r.words.length===s.length,u={...r,text:a,end:ut(Math.max(r.t+.05,i[o-1].end??h))},f={...r,id:ve("l"),text:l,t:ut(h),end:ut(Math.max(h+.05,r.end))};return delete f.stanza,delete u.words,delete f.words,d&&(u.words=r.words.slice(0,o).map(p=>({...p})),f.words=r.words.slice(o).map(p=>({...p}))),delete f.sub,[u,f]}function Pa(r){if(r.length<2)return null;const t=[...r].sort((i,o)=>i.t-o.t),e={...t[0],text:t.map(i=>i.text.replace(/\n/g," ")).join(" "),end:Math.max(...t.map(i=>i.end))},n=t.map(i=>i.sub).filter(Boolean);return n.length?e.sub=n.join(" "):delete e.sub,t.every(i=>Array.isArray(i.words)&&i.words.length===ne(i.text).length)?e.words=t.flatMap(i=>i.words.map(o=>({...o}))):delete e.words,e}function tl(r,t,e){if(t==="start"){const n=Pn(e,0,r.end-.05),s={...r,t:ut(n)};if(Array.isArray(r.words)&&r.words.length){s.words=r.words.map(i=>({...i})),s.words[0].t=ut(Math.min(n,(s.words[1]?.t??r.end)-.04));for(const i of s.words)i.t<n&&(i.t=ut(n))}return s}return{...r,end:ut(Math.max(r.t+.05,e))}}function el(r,t){const e=r==="cue"?"t":"start",n=Math.min(...t.map(s=>s[e]));return{kind:r,t0:n,items:t.map(s=>structuredClone(s))}}function nl(r,t,{existing:e=[]}={}){const n=t-r.t0;return r.items.map(s=>{if(r.kind==="cue")return{...pi(s,n),id:ve("l")};const i={...structuredClone(s),id:ve(r.kind==="clip"?"fx":"sh"),start:ut(s.start+n),end:ut(s.end+n)};if(r.kind==="clip"){const o=a=>e.some(l=>l.track===a&&l.start<i.end&&l.end>i.start);let c=i.track;for(;o(c)&&c<7;)c++;i.track=c}return i})}const gi=r=>{const t=Math.round(Math.max(0,r)*100),e=Math.floor(t/6e3);return String(e).padStart(2,"0")+":"+((t-e*6e3)/100).toFixed(2).padStart(5,"0")},Wn=r=>{const t=Math.round(Math.max(0,r)*1e3),e=Math.floor(t/36e5),n=Math.floor(t/6e4)%60,s=Math.floor(t/1e3)%60;return`${String(e).padStart(2,"0")}:${String(n).padStart(2,"0")}:${String(s).padStart(2,"0")},${String(t%1e3).padStart(3,"0")}`};function mi(r){const t=[],e=n=>{const s=n.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);return s?+s[1]*3600+ +s[2]*60+ +s[3]+ +("0."+s[4]):NaN};for(const n of String(r).replace(/\r/g,"").split(/\n\s*\n/)){const s=n.split(`
`).filter(Boolean),i=s.findIndex(d=>d.includes("-->"));if(i<0)continue;const[o,c]=s[i].split("-->"),a=e(o),l=e(c),h=s.slice(i+1).join(`
`).replace(/<[^>]+>/g,"").trim();if(Number.isFinite(a)&&h){const[d,...u]=h.split(`
`);t.push({t:a,end:l,text:d,sub:u.join(`
`)||void 0})}}return t}function xi(r,t){const e=String(r??"");if(/-->/.test(e)){const o=mi(e);if(o.length)return{kind:"srt",cues:o}}const n=Zr(e);if(n.length)return{kind:n.some(o=>o.words)?"elrc":"lrc",cues:n};const s=Pr(e);if(!s.length)return{kind:"empty",cues:[]};const i=t?ts(s,t,{snap:!0,attack:!0}):s.map((o,c)=>2+c*3);return{kind:"text",cues:s.map((o,c)=>({t:i[c],text:o.text,stanza:o.breakBefore}))}}function rl(r,t={}){return[...[t.title&&`[ti:${t.title}]`,t.artist&&`[ar:${t.artist}]`,t.album&&`[al:${t.album}]`].filter(Boolean),...r.map(n=>"["+gi(n.t)+"] "+n.text.replace(/\n/g," "))].join(`
`)}function sl(r,t){return Jr(r,r.map((e,n)=>Yt(e,r[n+1],t)))}function ol(r){return r.map((t,e)=>`${e+1}
${Wn(t.t)} --> ${Wn(Math.max(t.t+.3,t.end??t.t+3))}
${t.text}${t.sub?`
`+t.sub:""}
`).join(`
`)}function il(r){return r.map((t,e)=>(t.stanza&&e?`
`:"")+t.text).join(`
`)}const cn="vortex-lyric-sync",Br=1,tt=r=>+(+r).toFixed(3),X=Number.isFinite;function Pt(r,t="s"){if(typeof r=="number")return X(r)?t==="ms"?r/1e3:r:NaN;if(typeof r!="string")return NaN;const e=r.trim();let n=e.match(/^(-?\d+(?:\.\d+)?)\s*ms$/i);return n?+n[1]/1e3:(n=e.match(/^(-?\d+(?:\.\d+)?)\s*s?$/i),n?t==="ms"&&!/s$/i.test(e)?+n[1]/1e3:+n[1]:(n=e.match(/^(?:(\d+):)?(\d+):(\d+(?:[.,]\d+)?)$/),n?+(n[1]||0)*3600+ +n[2]*60+Number(n[3].replace(",",".")):NaN))}const bi=[[/pre[-\s]?chorus|pre[-\s]?hook|build/i,"pre"],[/post[-\s]?chorus|chorus|hook|refrain|사비|후렴|サビ/i,"chorus"],[/verse|벌스|절|aメロ|bメロ|メロ/i,"verse"],[/bridge|브리지|middle\s?8|cメロ/i,"bridge"],[/drop/i,"drop"],[/intro|인트로|イントロ/i,"intro"],[/outro|ending|coda|아웃로|アウトロ/i,"outro"],[/break|interlude|instrumental|solo|간주|間奏/i,"break"]];function Er(r){const t=String(r??"");for(const[e,n]of bi)if(e.test(t))return n;return"verse"}function un(r,t){const e=ze(r);if(!e.length||!t?.length)return null;const n=p=>String(p??"").replace(/\s+/g,""),s=n(r),i=t.map(p=>n(p.text)).join("");if(!s.length||Bn(s)!==Bn(i))return null;const o=[];let c=0;for(const p of t){const b=[...n(p.text)].length;o.push({a:c,b:c+b,t:p.t,end:p.end}),c+=b}const a=(p,b)=>{for(const m of o)if(p>=m.a&&p<m.b||b==="end"&&p===m.b){const x=Math.max(1,m.b-m.a),g=X(m.end)?m.end:m.t;return m.t+(g-m.t)*(p-m.a)/x}return NaN};let l=0;const h=[],d=[...r];let u=0;for(let p=0;p<d.length;p++)h[l]=u,/\s/.test(d[p])||u++,l+=d[p].length;h[l]=u;const f=e.map(p=>{const b=h[p.a]??0,m=h[p.b]??b;return{t:a(b,"start"),end:a(m,"end")}});if(f.some(p=>!X(p.t)))return null;for(let p=0;p<f.length;p++)(!X(f[p].end)||f[p].end<=f[p].t)&&(f[p].end=f[p+1]?.t??f[p].t+.3),f[p]={t:tt(f[p].t),end:tt(Math.max(f[p].t+.01,f[p].end))};return f}const Bn=r=>r.normalize("NFKC").toLowerCase();function yi(r,t,e){const n=u=>Pt(u,t);let s=Array.isArray(r.words??r.syllables)?(r.words??r.syllables).map(u=>typeof u=="string"?{text:u}:{text:u.text??u.word??u.w??u.syllable??"",t:n(u.start??u.t??u.begin??u.time),end:n(u.end??u.stop)}).filter(u=>String(u.text).trim()&&X(u.t)):null,i=typeof r.text=="string"?r.text:typeof r.line=="string"?r.line:typeof r.lyric=="string"?r.lyric:null;if(i===null&&s?.length&&(i=vi(s.map(u=>u.text))),i=String(i??"").trim(),!i)return null;let o=n(r.start??r.t??r.begin??r.time),c=n(r.end??r.stop);if(!X(o)&&s?.length&&(o=s[0].t),!X(o))return null;if(!X(c)&&s?.length){const u=s.at(-1);c=X(u.end)?u.end:NaN}const a={t:tt(o),text:i};X(c)&&c>o&&(a.end=tt(c)),r.id!==void 0&&r.id!==null&&String(r.id)&&(a.id=String(r.id));const l=r.sub??r.translation??r.romanization??r.romaji;typeof l=="string"&&l.trim()&&(a.sub=l.trim());const h=String(r.role??r.type??r.vocal??"").toLowerCase();(r.background===!0||r.bg===!0||/^(bg|background|backing|x-bg|adlib|ad-lib|chorus-bg)$/.test(h))&&(a.role="bg");const d=String(r.singer??r.agent??r.voice??"");if(/^(2|v2|b|second|duet)$/i.test(d)&&(a.singer="2"),(r.stanza===!0||r.stanzaBreak===!0||r.breakBefore===!0||r.newStanza===!0)&&(a.stanza=!0),X(Number(r.confidence??r.conf??r.score))&&(a.conf=Pn(Number(r.confidence??r.conf??r.score))),s?.length&&r.wordsEstimated!==!0){const u=un(i,s);u?a.words=u:e(`단어가 가사와 맞지 않아 줄 시간만 사용: "${i.slice(0,24)}"`)}return a}function vi(r){let t="";for(const e of r){const n=String(e);if(!t){t=n.trim();continue}if(/\s$/.test(t)||/^\s/.test(n)){t+=n;continue}const s=/[぀-ヿ㐀-鿿]$/.test(t)&&/^[぀-ヿ㐀-鿿]/.test(n.trim());t+=(s?"":" ")+n.trim()}return t.replace(/\s+/g," ").trim()}function wi(r){const t=[],e=u=>{t.length<12&&t.push(u)},n=r.timeUnit==="ms"||r.unit==="ms"?"ms":"s";let s=[];Array.isArray(r)?s=r:Array.isArray(r.stanzas)?r.stanzas.forEach(u=>{(Array.isArray(u)?u:u.lines??[]).forEach((f,p)=>s.push(p===0?{...f,stanza:!0}:f))}):s=r.lines??r.lyrics??r.segments??r.cues??[],Array.isArray(s)||(s=[]);const i=[];let o=!1;for(const u of s){if(u===null||u==="")continue;if(typeof u=="string"){if(!u.trim()){o=!0;continue}e("시간 없는 줄은 건너뜀: "+u.slice(0,24));continue}if(u.blank===!0||u.break===!0){o=!0;continue}const f=yi(u,n,e);if(!f){(u.text||u.words)&&e("시작 시간이 없는 줄은 건너뜀");continue}o&&i.length&&(f.stanza=!0),o=!1,i.push(f)}const c=r.song??r.meta??r.metadata??{},a=(Array.isArray(r.sections??r.structure??r.parts)?r.sections??r.structure??r.parts:[]).map(u=>{const f=u.kind??u.type??u.name??u.label??"",p=Pt(u.start??u.t??u.begin,n);return X(p)?{start:tt(p),end:X(Pt(u.end,n))?tt(Pt(u.end,n)):void 0,kind:Er(f),label:String(u.label??u.name??"").slice(0,40)}:null}).filter(Boolean),l=Number(c.bpm??r.bpm),h=Pt(c.beatOffset??c.firstBeat??r.beatOffset??r.firstBeat,n);return{kind:r.format===cn?"vls":Array.isArray(r.segments)?"whisper":"json",cues:i,sections:a,tempo:X(l)&&l>=30&&l<=300?{bpm:l,beatOffset:X(h)?h:void 0}:null,meta:Gr(c),warnings:t}}function Gr(r){const t={};for(const e of["title","artist","album","feat","year"])typeof r?.[e]=="string"&&r[e].trim()&&(t[e]=r[e].trim());return t}function Si(r){const t={tag:"#root",attrs:{},kids:[]},e=[t],n=/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;let s;const i=o=>o.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/gi,(c,a)=>({lt:"<",gt:">",amp:"&",quot:'"',apos:"'"})[a.toLowerCase()]??String.fromCodePoint(a[1].toLowerCase()==="x"?parseInt(a.slice(2),16):parseInt(a.slice(1),10)));for(;s=n.exec(r);){const o=e.at(-1);if(s[1]!==void 0)o.kids.push(s[1]);else if(s[2]){for(let c=e.length-1;c>0;c--)if(e[c].tag===s[2]){e.length=c;break}}else if(s[3]){const c={};for(const l of s[4].matchAll(/([\w:.-]+)\s*=\s*("([^"]*)"|'([^']*)')/g))c[l[1]]=i(l[3]??l[4]??"");const a={tag:s[3],attrs:c,kids:[]};o.kids.push(a),s[5]||e.push(a)}else s[6]!==void 0&&o.kids.push(i(s[6]))}return t}const xe=r=>r.includes(":")?r.split(":").pop():r,at=(r,t)=>{for(const[e,n]of Object.entries(r.attrs))if(xe(e)===t)return n},le=r=>typeof r=="string"?r:r.kids.map(le).join("");function Mi(r,t){if(r===void 0)return NaN;const e=String(r).trim();let n=e.match(/^(\d+(?:\.\d+)?)(h|m|s|ms|t)$/);if(n){const s=+n[1];return{h:s*3600,m:s*60,s,ms:s/1e3,t:s/t}[n[2]]}return Pt(e)}function ki(r){const t=Si(String(r)),e=[],n=(function d(u){if(typeof u!="string"&&xe(u.tag)==="tt")return u;for(const f of u.kids??[])if(typeof f!="string"){const p=d(f);if(p)return p}return null})(t);if(!n)throw Error("TTML <tt> 요소가 없습니다.");const s=Number(at(n,"tickRate"))||1,i=d=>Mi(d,s),o=[];(function d(u){for(const f of u.kids)typeof f!="string"&&(xe(f.tag)==="agent"&&o.push(at(f,"id")),d(f))})(n);const c=[],a=[];let l="";(function d(u,f){for(const p of u.kids){if(typeof p=="string")continue;const b=xe(p.tag);if(b==="title"&&!l&&(l=le(p).trim()),b==="div"&&f){const m=at(p,"song-part")??at(p,"songPart"),x=i(at(p,"begin")),g=i(at(p,"end"));m&&X(x)&&a.push({start:tt(x),end:X(g)?tt(g):void 0,kind:Er(m),label:m});const S=c.length;d(p,!0),c.length>S&&S>0&&(c[S].stanza=!0);continue}if(b==="p"&&f){h(p);continue}d(p,f||b==="body")}})(n,!1);function h(d){const u=at(d,"agent"),f=u&&o.length>1&&u!==o[0]?"2":void 0,p=[],b=[];let m="";const x=(v,y)=>{for(const _ of v.kids){if(typeof _=="string"){y.length&&/^\s/.test(_)&&y.push({space:!0});continue}const M=at(_,"role");if(M==="x-bg"){const k=[];x(_,k),b.push({ws:k,b:i(at(_,"begin")),e:i(at(_,"end"))});continue}if(M==="x-translation"||M==="x-roman"){m=(m?m+" ":"")+le(_).trim();continue}const w=i(at(_,"begin"));if(X(w)&&!_.kids.some(k=>typeof k!="string")){y.push({text:le(_),t:w,end:i(at(_,"end"))});continue}x(_,y)}};x(d,p);const g=(v,y,_,M)=>{const w=[];let k=!1;for(const z of v){if(z.space){k=!0;continue}w.push({...z,text:(k&&w.length?" ":"")+z.text}),k=!1}const C=w.map(z=>({...z,text:z.text.replace(/^\s+/,"")}));let T=w.length?w.map(z=>z.text).join("").replace(/\s+/g," ").trim():le(d).trim();T=T.replace(/^\((.*)\)$/,"$1");const F=X(y)?y:C[0]?.t;if(!T||!X(F))return null;const I={t:tt(F),text:T,...M};if(X(_)&&_>F&&(I.end=tt(_)),C.length){const z=un(T,C.map(O=>({...O,text:O.text.replace(/[()]/g,"")})));z&&(I.words=z)}return I},S=g(p,i(at(d,"begin")),i(at(d,"end")),{...f?{singer:f}:{},...m?{sub:m}:{}});S&&c.push(S);for(const v of b){const y=g(v.ws,v.b,v.e,{role:"bg"});y&&c.push(y)}}return c.length||e.push("TTML에서 가사 줄을 찾지 못했습니다."),{kind:"ttml",cues:c,sections:a,tempo:null,meta:l?{title:l}:{},warnings:e}}function al(r,t){const e=String(r??"").replace(/^﻿/,""),n=e.trim();if(/^<\?xml|^<tt[\s>]/i.test(n))return ki(n);if(/^[[{]/.test(n)){let i;try{i=JSON.parse(n)}catch(o){throw Error("JSON을 읽을 수 없습니다: "+o.message)}return i?.app==="lyric"&&i.project&&(i=i.project),i?.app==="lyric"&&Array.isArray(i.lyrics)?{kind:"project",cues:i.lyrics,sections:i.sections??[],tempo:{bpm:i.bpm,beatOffset:i.beatOffset},meta:Gr(i.meta),warnings:[]}:wi(i)}const s=xi(e,t);return{kind:s.kind,cues:s.cues,sections:[],tempo:null,meta:{},warnings:[]}}function ll(r,t,{hints:e=!0,estimated:n=!0}={}){const s=r,i=s.lyrics??[],o=i.map((a,l)=>{const h=Array.isArray(a.words)&&a.words.length===ne(a.text).length,d={id:a.id,start:tt(a.t),end:tt(a.end),text:a.text};if(h||n){const u=Yt(a,i[l+1],t);d.words=u.map(f=>({text:f.w,start:tt(f.t),end:tt(f.end)})),h||(d.wordsEstimated=!0)}return a.stanza&&l&&(d.stanza=!0),a.role==="bg"&&(d.role="bg"),a.singer==="2"&&(d.singer="2"),a.sub&&(d.sub=a.sub),X(a.conf)&&(d.confidence=a.conf),d}),c={format:cn,version:Br,timeUnit:"s",song:{title:s.meta?.title||"",artist:s.meta?.artist||"",album:s.meta?.album||void 0,duration:tt(s.media?.duration||0),bpm:s.bpm,beatOffset:s.beatOffset,lyricOffsetMs:s.lyricOffset||0},sections:(s.sections??[]).map(a=>({start:tt(a.start),end:tt(a.end),kind:a.kind,...a.label?{label:a.label}:{}})),lines:o};return e&&t&&(c.hints=Rr(t,s)),c}function Rr(r,t){const e={note:"참고용 분석 (VORTEX 오프라인 분석). 가져오기에는 필요 없음."},n=Dr(r);if(n){const{rate:o,act:c}=n;let a=0;for(const f of c)a=Math.max(a,f);const l=a*.22,h=[];let d=-1;for(let f=0;f<=c.length;f++){const p=f<c.length&&c[f]>l;p&&d<0&&(d=f),!p&&d>=0&&((f-d)/o>.25&&h.push([tt(d/o),tt(f/o)]),d=-1)}const u=[];for(const f of h){const p=u.at(-1);p&&f[0]-p[1]<.35?p[1]=f[1]:u.push([...f])}e.vocalActivity=u}const s=t?.bpm||r.bpm,i=t?.beatOffset??r.beatOffset??0;return s&&(e.beatGrid={bpm:tt(s),firstBeat:tt(i),beatsPerBar:4}),e}const Be=new WeakMap;function Dr(r){if(!r)return null;if(Be.has(r))return Be.get(r);let t=null;try{t=es(r)}catch{t=null}return Be.set(r,t),t}function cl(r,t){const e=r,n=e.lyrics??[],s=f=>String(f).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),i=f=>{const p=Math.round(Math.max(0,f)*1e3),b=Math.floor(p/36e5),m=Math.floor(p/6e4)%60,x=p%6e4/1e3;return(b?b+":":"")+String(m).padStart(b?2:1,"0")+":"+x.toFixed(3).padStart(6,"0")},o=e.sections?.length?e.sections:[{start:0,end:e.media?.duration||0,kind:"verse"}],c={intro:"Intro",verse:"Verse",pre:"PreChorus",chorus:"Chorus",bridge:"Bridge",drop:"Drop",break:"Instrumental",outro:"Outro"},a=n.map((f,p)=>({c:f,i:p})).filter(f=>f.c.role!=="bg"),l=n.map((f,p)=>({c:f,i:p})).filter(f=>f.c.role==="bg"),h=(f,p)=>{const b=Yt(f,n[p+1],t),m=ze(f.text);return b.map((x,g)=>(g&&/\s/.test(f.text.slice(m[g-1]?.b,m[g]?.a))?" ":"")+`<span begin="${i(x.t)}" end="${i(x.end)}">${s(m[g]?.w??x.w)}</span>`).join("")};let d="";for(const f of o){const p=a.filter(b=>b.c.t>=f.start-1e-6&&b.c.t<f.end-1e-6);if(p.length){d+=`  <div begin="${i(f.start)}" end="${i(f.end)}" itunes:song-part="${c[f.kind]??"Verse"}">
`;for(const{c:b,i:m}of p){const x=l.filter(g=>g.c.t<b.end&&g.c.end>b.t);d+=`   <p begin="${i(b.t)}" end="${i(b.end)}" ttm:agent="${b.singer==="2"?"v2":"v1"}">${h(b,m)}`;for(const g of x)d+=`<span ttm:role="x-bg" begin="${i(g.c.t)}" end="${i(g.c.end)}">${h(g.c,g.i)}</span>`;b.sub&&(d+=`<span ttm:role="x-translation">${s(b.sub)}</span>`),d+=`</p>
`}d+=`  </div>
`}}const u=l.filter(f=>!a.some(p=>f.c.t<p.c.end&&f.c.end>p.c.t));if(u.length){d+=`  <div>
`;for(const f of u)d+=`   <p begin="${i(f.c.t)}" end="${i(f.c.end)}" ttm:agent="v1"><span ttm:role="x-bg" begin="${i(f.c.t)}" end="${i(f.c.end)}">${h(f.c,f.i)}</span></p>
`;d+=`  </div>
`}return`<?xml version="1.0" encoding="UTF-8"?>
<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttm="http://www.w3.org/ns/ttml#metadata" xmlns:itunes="http://music.apple.com/lyric-ttml-internal" itunes:timing="Word" xml:lang="und">
 <head><metadata><ttm:title>${s(e.meta?.title||"")}</ttm:title><ttm:agent type="person" xml:id="v1"/><ttm:agent type="person" xml:id="v2"/></metadata></head>
 <body dur="${i(e.media?.duration||0)}">
${d} </body>
</tt>
`}const Te=r=>String(r??"").normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,"");function ul(r,t,{mode:e="replace"}={}){const n=r.lyrics??[],s=t.cues??[],i={mode:e,incoming:s.length,matched:0,unmatched:[],changed:0,maxShift:0,withWords:s.filter(c=>c.words?.length).length,bg:s.filter(c=>c.role==="bg").length,stanzas:s.filter(c=>c.stanza).length};let o;if(e==="timing"){const c=new Map(s.filter(l=>l.id).map(l=>[l.id,l])),a=_i(n,s,c);o=n.map((l,h)=>{const d=a[h];if(!d)return i.unmatched.push(l.text),l;i.matched++;const u={...l,t:d.t,end:d.end??l.end},f=ne(l.text).length;if(d.words?.length===f)u.words=d.words;else if(d.words?.length){const b=un(l.text,d.words.map((m,x)=>({text:ne(d.text)[x]??"",t:m.t,end:m.end})));b?u.words=b:delete u.words}else delete u.words;X(d.conf)&&(u.conf=d.conf);const p=Math.abs(u.t-l.t);return p>.005&&(i.changed++,i.maxShift=Math.max(i.maxShift,p)),u})}else{o=s.map(a=>({...a,id:a.id&&!n.some(l=>l.id===a.id&&l.text!==a.text)?a.id:ve("l")})),i.matched=s.length;const c=new Map(n.map(a=>[Te(a.text),a]));for(const a of o){const l=c.get(Te(a.text));if(l){const h=Math.abs(l.t-a.t);h>.005&&(i.changed++,i.maxShift=Math.max(i.maxShift,h))}else i.changed++}}return{lyrics:o,sections:t.sections??[],tempo:t.tempo,meta:t.meta??{},report:i}}function _i(r,t,e){const n=new Array(r.length).fill(null),s=new Set;r.forEach((u,f)=>{const p=e.get(u.id);p&&!s.has(p)&&(n[f]=p,s.add(p))});const i=r.map((u,f)=>({i:f,k:Te(u.text)})).filter(u=>!n[u.i]),o=t.filter(u=>!s.has(u)).sort((u,f)=>u.t-f.t).map(u=>({c:u,k:Te(u.text)})),c=i.length,a=o.length;if(!c||!a)return n;const l=Array.from({length:c+1},()=>new Int32Array(a+1));for(let u=c-1;u>=0;u--)for(let f=a-1;f>=0;f--)l[u][f]=i[u].k===o[f].k?l[u+1][f+1]+1:Math.max(l[u+1][f],l[u][f+1]);let h=0,d=0;for(;h<c&&d<a;)i[h].k===o[d].k?(n[i[h].i]=o[d].c,h++,d++):l[h+1][d]>=l[h][d+1]?h++:d++;return n}function hl(r,t){const e=r.lyrics??[],n=(r.lyricOffset||0)/1e3,s=[],i=Dr(t);let o=0;if(i)for(const a of i.act)o=Math.max(o,a);const c=(a,l)=>{if(!i||!o)return null;const h=Math.max(0,Math.floor((a+n)*i.rate)),d=Math.min(i.act.length-1,Math.ceil((l+n)*i.rate));if(d<h)return 0;let u=0;for(let f=h;f<=d;f++)u+=i.act[f];return u/(d-h+1)/o};if(e.forEach((a,l)=>{const h=e[l+1],d=Yt(a,h,t),u=(p,b)=>s.push({id:a.id,t:a.t,level:p,reason:b});if(X(a.conf)&&a.conf<.6&&u("warn",`가져온 파일의 신뢰도 낮음 (${Math.round(a.conf*100)}%)`),a.role!=="bg"&&h&&h.role!=="bg"&&a.end>h.t+.25&&u("info","다음 줄과 겹침"),i&&a.role!=="bg"){const p=c(a.t,a.t+.35);p!==null&&p<.08&&c(a.t+.35,a.t+1.2)>.25&&u("warn","줄 시작이 보컬보다 이름 (시작이 무음)");const b=c(a.t,Math.min(a.end,a.t+3));b!==null&&b<.05&&u("warn","이 줄 구간에 보컬이 거의 없음")}Array.isArray(a.words)&&a.words.length===d.length&&(d.some(p=>p.end-p.t<.04)&&u("info","아주 짧은 단어 (40ms 미만)"),d.some(p=>p.end-p.t>4)&&u("info","4초 넘게 끄는 단어"))}),i&&o&&e.length){const a=[];for(const h of e)a.push([h.t+n-.3,h.end+n+.3]);a.sort((h,d)=>h[0]-d[0]);const l=Rr(t,r).vocalActivity??[];for(const[h,d]of l){let u=h;for(const[f,p]of a)if(!(p<u||f>d)){if(f>u+2.5)break;u=Math.max(u,p)}d-u>2.5&&!a.some(([f,p])=>f<d&&p>u+.1)&&s.push({t:+u.toFixed(2),level:"info",reason:`가사 없는 보컬 구간 ${(d-u).toFixed(1)}초`})}}return s.sort((a,l)=>a.t-l.t)}function fl(r){const t=r.meta??{};return`You are a precise lyric aligner. I will give you a song audio file and its lyrics. Return ONLY a JSON document (no prose) in this exact format:

{"format":"${cn}","version":${Br},"timeUnit":"s",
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
`}const ot=(r,t=0,e=1)=>Math.max(t,Math.min(e,r));function Ci(r,t){const e=ot(t*r.hz,0,r.rms.length-1),n=Math.floor(e),s=Math.min(n+1,r.rms.length-1),i=e-n,o=u=>(r[u][n]||0)*(1-i)+(r[u][s]||0)*i,c=r.spectrum[n].map((u,f)=>u*(1-i)+r.spectrum[s][f]*i);let a=0,l=0;for(let u=r.onsets.length-1;u>=0;u--){const f=r.onsets[u],p=t-f.t;if(!(p<0)){if(p>.8)break;a=Math.max(a,f.strength*Math.exp(-p/.1)),l=Math.max(l,f.bass*Math.exp(-p/.17))}}let h=0,d=0;for(const u of r.drops){const f=t-u.t;f>=0&&f<2&&(h=Math.max(h,Math.exp(-f/.48))),f<0&&f>-.7&&(d=Math.max(d,(1+f/.7)**2))}return{rms:o("rms"),bass:o("bass"),mids:o("mids"),highs:o("highs"),intensity:o("intensity"),onset:a,kick:l,drop:h,prepare:d,spectrum:c}}const ue=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Ti=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];Array.from({length:37},(r,t)=>{const e=12+t;return[String(e),Ti[e%12]+(Math.floor(e/12)-1)+(e===29?" (기본)":"")]});const Ai=r=>440*Math.pow(2,(r-69)/12);function Ur(r,t,e){const n=ue(t/Math.max(.01,e*ue(r.glideTime??1,.02,1)));return Number(r.note)+(r.glide||0)*lt(r.glideEase||"sine.inOut",n)}function Nr(r,t){const e=Math.max(.001,(r.attack??5)/1e3),n=ue(t/e),s=Math.exp(-t*Math.pow(r.decay??.35,1.6)*6);return n*s}const Fi=(r,t)=>{const e=1+t*9;return Math.tanh(e*r)/Math.tanh(e)};function zi(r,t,e){const n=new Set(r.trackState?.filter(o=>o?.muted).map(o=>o.index)??[]),s=(r.clips??[]).filter(o=>o.type==="bass808"&&o.enabled&&!n.has(o.track)),i=new Float32Array(Math.ceil(t*e));if(!s.length)return i;for(const o of s){const c=Math.max(0,Math.floor(o.start*e)),a=Math.min(i.length,Math.ceil(o.end*e)),l=o.end-o.start;let h=0,d=bn(o,o.start),u=0;for(let f=c;f<a;f++){const p=f/e,b=p-o.start;(f-c&127)===0&&(d=bn(o,p),u=as(o,p));const m=1+(d.punch??.5)*2.5*Math.exp(-b/.035),x=Ai(Ur(d,b,l))*m;h+=2*Math.PI*x/e,h>1e6&&(h-=2*Math.PI*Math.floor(h/(2*Math.PI)));let g=Math.sin(h)+(d.tone??.2)*.35*Math.sin(2*h+.3);g=Fi(g*(1+(d.drive??.35)),d.drive??.35),i[f]+=g*Nr(d,b)*u*(d.gain??.8)*.7}}return i}const Ii=r=>r>.9?.9+.1*Math.tanh((r-.9)/.1):r<-.9?-.9+.1*Math.tanh((r+.9)/.1):r;function dl(r,t){if(!(t.clips??[]).some(o=>o.type==="bass808"&&o.enabled))return r;const n=r.sampleRate,s=zi(t,r.duration,n),i=new AudioBuffer({numberOfChannels:r.numberOfChannels,length:r.length,sampleRate:n});for(let o=0;o<i.numberOfChannels;o++){const c=r.getChannelData(o),a=i.getChannelData(o);for(let l=0;l<a.length;l++)a[l]=Ii(c[l]+(s[l]||0))}return i}function Oi(r){const t=[];let e=0;for(const n of r){if(n.clip.type!=="bass808")continue;const s=n.params,i=n.clip.end-n.clip.start,o=n.local,c=Nr(s,o)*n.mix*(s.gain??.8),a=Ur(s,o,i),l=ue(o/Math.max(.01,i)),h=s.sweep==="ltr"?l:s.sweep==="rtl"?1-l:s.sweep==="center"?.5:s.sweep==="still"?s.pos??.5:ue((a-20)/40),d=s.sweep==="center"?(s.width??.12)*(1+l*4):s.width??.12;t.push({pos:h,width:d,amp:c*(s.visual??1)}),e+=c*(s.react??.6)}return{list:t,push:e}}function hn(r,t){let e=0;for(const n of r)e+=n.amp*Math.exp(-(((t-n.pos)/n.width)**2));return e}const fn={fidelity:"Reference Fidelity V3",world:"Shared Camera Flow",punch:"Kick Optical Punch",silhouette:"Black Spectrum Rebuild"};function tn(r,t){let e=0,n=r.length;for(;e<n;){const s=e+n>>>1;r[s].t<=t?e=s+1:n=s}return r[e-1]}function Lr(r,t,e=!1){const n=tn(r,t),s=n?t-n.t:10,i=(n?.strength??0)*(e&&(n?.confidence??0)<.7?.28:1),o=(c,a,l)=>i*Math.min(s/c,1)*Math.exp(-Math.max(0,s-c-a)/l);return{motion:o(.011,.015,.085),light:o(.009,.012,.053),blur:o(.008,.012,.018),age:s}}const Wi={height:["전체 높이",0,3,.05,1],bass:["저역 덩어리",0,3,.05,1],kick:["킥 펀치",0,3,.05,1],detail:["주파수 디테일",0,3,.05,1],release:["릴리스 · ms",30,500,1,119],lobe:["능선 폭",.08,.7,.01,.23],curve:["둥근 정도",.6,1,.01,.86],points:["포인트 수",24,120,1,60]},En={"연결된 둥근 능선 (기본)":{},"헤비 베이스 능선":{bass:1.75,kick:1.35,height:1.12,lobe:.31,release:150},"부드러운 능선":{release:230,curve:.96,points:44,detail:.7,kick:.8},"공격적 능선":{kick:1.9,release:70,detail:1.35,points:72,curve:.8},"와이드 능선":{lobe:.46,points:52,bass:1.2},"미니멀 능선":{height:.6,detail:.55,bass:.8,kick:.8}};function $r(r={}){const t=r?.preset==="연결된 둥근 능선 (V3 기본)"?"연결된 둥근 능선 (기본)":r?.preset,e=Object.hasOwn(En,t)?t:"연결된 둥근 능선 (기본)",n={preset:e};for(const[s,[,i,o,,c]]of Object.entries(Wi)){const a=Number.isFinite(r?.[s])?r[s]:En[e][s]??c;n[s]=Math.max(i,Math.min(o,a))}return n.points=Math.round(n.points),n}const Gn=new WeakMap;function Bi(r,t,e=119){let n=Gn.get(r.spectrum);n||(n=new Map,Gn.set(r.spectrum,n));const s=Math.round(e);let i=n.get(s);const o=r.spectrum[0].length,c=r.spectrum.length;if(!i){i=new Float32Array(c*o);const d=Math.exp(-1/(r.hz*s/1e3));for(let u=0;u<c;u++)for(let f=0;f<o;f++)i[u*o+f]=Math.max(r.spectrum[u][f],u?i[(u-1)*o+f]*d:0);n.set(s,i),n.size>6&&n.delete(n.keys().next().value)}const a=ot(t*r.hz,0,c-1),l=Math.floor(a),h=Math.min(l+1,c-1);return d=>i[l*o+d]+(a-l)*(i[h*o+d]-i[l*o+d])}function Ei(r,t,e,n,s,i,o=$r(),c=197639){const a=s.geometry,l=Bi(t,e,o.release),h=s.mass*o.height;if(!h)return;const d=o.points,u=750/d,f=c,p=o.lobe;r.roundRect(-378,-378,756,756,7).fill(f);for(let b=0;b<4;b++){const m=(g,S)=>b===0?[g,-373-S]:b===1?[373+S,g]:b===2?[-g,373+S]:[-373-S,-g],x=Array.from({length:d},(g,S)=>{const v=(S+.5)/d,y=b%2===0?v:1-v,_=Math.round(2+Math.abs(Math.sin((y+.045*b)*Math.PI*1.45))*49),M=.5*l(_)+.3*l(Math.max(0,_-3))+.2*l(Math.min(60,_+3)),w=Math.exp(-(((v-(.26+.12*(b%3)))/p)**2)),k=Math.pow(Math.sin(Math.PI*v),.64),C=n.bassSweep?.length?hn(n.bassSweep,b===0||b===1?v:1-v)*95:0;return 3+h*k*(Math.pow(M,2.1)*(20+87*w)*o.detail+w*(34*n.bass*o.bass+41*i.motion*o.kick)+(n.perimeterAccent||0)*M*5+C)});if(a!=="bars"){r.moveTo(...m(-375,0));let g=m(-375,2);for(let S=0;S<d;S++){const v=a==="ridge"?1:o.curve,y=m(-375+(S+.5)*u,x[S]*v);r.quadraticCurveTo(...g,(g[0]+y[0])/2,(g[1]+y[1])/2),g=y}r.quadraticCurveTo(...g,...m(375,2)).lineTo(...m(375,0)).closePath().fill(f)}if(a!=="ridge")for(let g=0;g<d;g++){const S=m(-375+(g+.5)*u,0),v=m(-375+(g+.5)*u,x[g]);r.moveTo(...S).lineTo(...v),r.stroke({width:(a==="bars"?8:11)*60/d,cap:"round",color:f})}}}function Gi(r,t,e,n,s,i){const o=Object.hasOwn(fn,e.look),c=r.world,a=(v,y)=>o&&(e.look==="fidelity"||e.look===y)?e[v]:0,l=e.reduced?.14:1,h=a("worldGain","world")*l,d=a("impactGain","punch")*l,u=a("optics","punch")*l,f=Lr(i,t-(e.autoSync&&e.syncOffset||0)/1e3,e.autoSync),p=.58+.42*s.intensity,b=t*.67,m=(Math.sin(b)*17+Math.sin(b*.47+.4)*8)*p,x=(Math.cos(b*.77)*13+Math.sin(b*1.31)*6)*p,g=s.drop,S=s.prepare;if(c.position.set(730+m*h+d*(f.motion*5+g*8),535+x*h-f.motion*4*d),c.rotation=h*(Math.sin(b*.91)*.012+Math.sin(b*.39)*.004)+d*f.motion*.006,c.scale.set(1+h*(Math.sin(b*.48)*.008+s.bass*.008-S*.009)+d*(f.motion*.026+g*.017)),r.bloom.brightness=1+u*f.light*.24,r.bloom.bloomScale+=u*f.light*.65,r.smear.enabled=u*f.blur>.012,r.smear.enabled&&(r.smear.strength=Math.max(.01,u*f.blur*3.3)),o){const v=u*(f.light*1.9+g*1.6);r.rgb.red={x:v,y:v*.22},r.rgb.blue={x:-v,y:0},r.light.alpha+=u*f.light*.26,r.background.tint=16777215-(Math.round((1-Math.min(1,f.light*u))*.09*255*e.grade)<<16)}else r.background.tint=16777215;return f}const pl={...fn,original:"Original",abyss:"Abyss Flow",crystal:"Crystalline Bloom",impact:"Impact Distortion",hybrid:"Hybrid"},Ri={abyss:[1,0,0],crystal:[0,1,0],impact:[0,0,1],hybrid:[.77,.55,.8]},Di=`
in vec2 aPosition;
out highp vec2 uv;
uniform highp vec4 uOutputFrame, uOutputTexture;
void main(){
    uv = aPosition;
    vec2 pos = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    gl_Position = vec4(pos.x * 2. / uOutputTexture.x - 1.,
        pos.y * 2. * uOutputTexture.z / uOutputTexture.y - uOutputTexture.z, 0., 1.);
}`,Ui=`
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
}`;function Rn(r){const t=document.createElement("canvas");t.width=t.height=128;const e=t.getContext("2d");if(r==="bokeh"){const n=e.createRadialGradient(64,64,1,64,64,61);for(const[s,i]of[[0,"#9dd9ff40"],[.67,"#bceaff32"],[.79,"#cbdeff65"],[.89,"#a3ceff34"],[1,"#64aeff00"]])n.addColorStop(s,i);e.fillStyle=n,e.fillRect(0,0,128,128)}else{const n=(s,i)=>{e.beginPath(),e.moveTo(...s[0]);for(const o of s.slice(1))e.lineTo(...o);e.closePath(),e.fillStyle=i,e.fill()};n([[62,7],[85,66],[57,114],[47,62]],"#68adcf"),n([[62,7],[64,66],[47,62]],"#f2fdff"),n([[62,7],[85,66],[64,66]],"#bedef4"),n([[64,66],[85,66],[57,114]],"#365a9d"),n([[47,62],[64,66],[57,114]],"#88b4df")}return mt.from(t)}const Lt=r=>{const t=Math.sin(r*67.193+11.47)*34789.21;return t-Math.floor(t)},Dn=r=>r-Math.floor(r),Un=new WeakMap;function Ni(r,t){let e=Un.get(r.intensity);if(!e){e=new Float64Array(r.intensity.length);for(let i=1;i<e.length;i++)e[i]=e[i-1]+(.22+1.3*r.intensity[i-1])/r.hz;Un.set(r.intensity,e)}const n=ot(t*r.hz,0,e.length-1),s=Math.floor(n);return e[s]+(n-s)*((e[s+1]??e[s])-e[s])}function Nn(r,t,e=0){for(let n=r.length-1;n>=0;n--){const s=r[n];if(s.t<=t&&(s.strength??1)>=e)return{age:t-s.t,index:n}}return{age:99,index:0}}class Li{constructor(t){this.back=t,this.filter=bt.from({gl:{vertex:Di,fragment:Ui},resolution:.5,resources:{score:{uMix:{value:new Float32Array(4),type:"vec4<f32>"},uScore:{value:new Float32Array(4),type:"vec4<f32>"},uEvent:{value:new Float32Array(4),type:"vec4<f32>"},uLight:{value:new Float32Array(2),type:"vec2<f32>"},uGrade:{value:new Float32Array(4),type:"vec4<f32>"},uDark:{value:new Float32Array([.009,.024,.078]),type:"vec3<f32>"},uMid:{value:new Float32Array([.105,.39,.54]),type:"vec3<f32>"},uTint:{value:new Float32Array([.31,.71,1]),type:"vec3<f32>"}}}}),this.layer=new j,this.textures=[Rn("bokeh"),Rn("facet")],this.motes=Array.from({length:54},(e,n)=>{const s=new q(this.textures[n%3===0?0:1]);return s.anchor.set(.5),this.layer.addChild(s),{s,z:.12+.88*Lt(n+2),x:Lt(n+250),y:Lt(n+485),phase:Lt(n+110)*6.283}}),this.accents=new H,this.layer.addChild(this.accents)}update(t,e,n,s,i){const o=Ri[e.look],c=e.cinema??1;if(this.layer.visible=!!o&&c>0,!this.layer.visible)return this.back.filters?.length&&(this.back.filters=null),{tilt:0,push:0,x:0,y:0};this.back.filters?.length||(this.back.filters=[this.filter]);const[a,l,h]=o,d=e.reduced?.14:1,u=Ni(n,t)*d,{age:f}=Nn(e.autoSync&&e.sectionGain===0?[]:n.drops,t),p=Nn(e.autoSync&&n.creatorScore?s.hatEvents??n.creatorScore.hatEvents:n.onsets,t,.43),b=this.filter.resources.score.uniforms;b.uMix.set([a,l,h,c]),b.uScore.set([u,s.bass*e.bass,s.highs,s.intensity]),b.uEvent.set([Math.min(f,8),s.prepare*d,s.onset*d,s.kick*e.bass*d]),b.uLight.set([e.glow*(e.reduced?.36:1),d]);const m=v=>{const y=parseInt(String(v).slice(1),16);return[(y>>16&255)/255,(y>>8&255)/255,(y&255)/255]};i?(b.uGrade.set([i.colorize??0,0,0,0]),b.uDark.set(m(i.dark)),b.uMid.set(m(i.mid)),b.uTint.set(m(i.tint))):(b.uGrade.set([0,0,0,0]),b.uDark.set([.009,.024,.078]),b.uMid.set([.105,.39,.54]));const x=i&&i.colorize>.5?parseInt(i.tint.slice(1),16):11459327;for(let v=0;v<this.motes.length;v++){const{s:y,z:_,x:M,y:w,phase:k}=this.motes[v],C=v%3!==0,T=ot((.42+s.intensity*.72-v/this.motes.length)*7);if(y.visible=e.particles&&l>0&&T>0,!y.visible)continue;y.x=Dn(M+u*(.006+.021*_)+Math.sin(u*.25+k)*.023)*2160-120,y.y=Dn(w-u*(.009+.027*_))*1280-100;const F=C?18+_*_*57:40+_*_*125;y.width=F*(C?.38+.57*Math.abs(Math.cos(u*.62+k)):1),y.height=F,y.rotation=k+u*(C?.38:.07);const I=Math.pow(.5+.5*Math.cos(u*2.8+k),12);y.alpha=ot(c*l*T*(C?.55+.45*I*s.highs:.48+.38*_)*(e.reduced?.42:1)),y.tint=C&&I>.65?16777215:x}if(this.accents.clear(),e.particles&&p.age<.42&&l+h>0)for(let v=0;v<8;v++){const y=p.index*13+v,_=Lt(y+111)*Math.PI*2,M=405+p.age*(150+Lt(y+13)*500),w=490+Math.cos(_)*M,k=540+Math.sin(_)*M,C=(1-p.age/.42)*(3+9*Lt(y+47))*c,T=ot((l+.55*h)*(.27+s.highs*.58)*e.glow*d);this.accents.moveTo(w-C,k).lineTo(w+C,k).moveTo(w,k-C*.48).lineTo(w,k+C*.48).stroke({width:1.5,color:i&&i.colorize>.5?x:13236991,alpha:T})}const g=Math.exp(-f*5.4)*h,S=c*d*e.camera;return{push:S*(.014*s.bass*e.bass+.042*g-.019*s.prepare*h),tilt:S*(.009*a*Math.sin(u*.8)+.021*g*Math.cos(f*13)),x:S*(a*9*Math.sin(u*.51)+g*18*Math.cos(f*15)),y:S*(l*5*Math.cos(u*.41)-g*12)}}destroy(){this.filter.destroy();for(const t of this.textures)t.destroy(!0)}}function $i(r,t,e,n){const s=tn(t,r),i=s?r-s.t:1/0,o=s?.strength??0;function c(l,h,d){return o*Math.min(1,i/l)*Math.exp(-Math.max(0,i-l-h)/d)}function a(l){const h=tn(l,r);return h?(h.strength??1)*Math.exp(-(r-h.t)/.047):0}return{motion:c(.018,.012,.06),light:c(.012,.01,.044),blur:c(.009,.007,.018),depth:c(.025,.012,.079),accent:Math.max(a(n),.75*a(e)),age:i}}const Z=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),ht=r=>parseInt(String(r||"#ffffff").slice(1),16)||0,Kt=(r,t,e)=>{const n=(s,i)=>Math.round(s+(i-s)*e);return n(r>>16&255,t>>16&255)<<16|n(r>>8&255,t>>8&255)<<8|n(r&255,t&255)},gt=r=>{const t=Math.sin(r*127.1+311.7)*43758.5453;return t-Math.floor(t)},W=(r,t,e)=>gt(r*1.31+t*17.13+e*3.71),ce=(r,t)=>Math.sin(r*1.7+t*13.1)*.5+Math.sin(r*2.9+t*7.3)*.3+Math.sin(r*5.3+t*3.7)*.2,Hi=["spark_01","spark_02","spark_03","spark_04","spark_05","spark_06","spark_07","trace_01","trace_02","trace_03","trace_04","trace_05","trace_06","trace_07","smoke_01","smoke_02","smoke_03","smoke_04","smoke_05","smoke_06","smoke_07","smoke_08","smoke_09","smoke_10","flame_01","flame_02","flame_03","flame_04","flame_05","flame_06","fire_01","fire_02","flare_01","light_01","light_02","light_03","magic_01","magic_02","magic_03","magic_04","magic_05","star_01","star_02","star_03","star_04","star_05","star_06","star_07","star_08","star_09","twirl_01","twirl_02","twirl_03","circle_01","circle_02","circle_03","circle_04","circle_05","dirt_01","dirt_02","dirt_03","muzzle_01","muzzle_02","muzzle_03","muzzle_04","muzzle_05","scorch_01","scorch_02","scorch_03","scratch_01","slash_01","slash_02","slash_03","slash_04","window_01","window_02","window_03","window_04"],Hr=new Map;let Vi=null;function qi(r){return Vi??=Promise.all(Hi.map(t=>new Promise(e=>{const n=new Image;n.onload=()=>{Hr.set(t,mt.from(n)),e()},n.onerror=()=>e(),n.src=r+"fx/"+t+".webp"})))}const dn=r=>Hr.get(r)??mt.WHITE;function zt(r,t,{blend:e="add",bloom:n=!1}={}){const s=r.node(t,()=>{const i=new j;return i.list=[],i.used=0,n&&(i.bloom=new Fe({threshold:.25,bloomScale:1,brightness:1,blur:6,quality:4})),i});return s.used=0,s.take=i=>{let o=s.list[s.used];return o||(o=new q,o.anchor.set(.5),s.list.push(o),s.addChild(o)),o.visible=!0,o.texture=dn(i),o.blendMode=e,o.rotation=0,o.alpha=1,o.tint=16777215,s.used++,o},s.done=()=>{for(let i=s.used;i<s.list.length;i++)s.list[i].visible=!1},s}const re=(r,t)=>{const e=ht(r.colorHot??"#ffffff"),n=ht(r.color),s=ht(r.color2);return t<.25?Kt(e,n,t/.25):Kt(n,s,Z((t-.25)/.75))};function Vr(r,t,e,n,s,i,o){if(s<.001)return[r+e*o,t+n*o+.5*i*o*o,e,n+i*o];const c=Math.exp(-s*o),a=(1-c)/s;return[r+e*a,t+n*a+i/s*(o-a),e*c,n*c+i/s*(1-c)]}function qr(r,t,e,n,s,i,o,c){const a=zt(r,t,{bloom:e.glow>0}),l=e.seed*101,h=e.life*(1+e.lifeVar),d=e.center==="cover"?c.x:e.x,u=e.center==="cover"?c.y:e.y,f=1600,p=(b,m,x,g,S)=>{const v=s-m;if(v<0)return;const y=e.life*(1+(W(l,b,1)*2-1)*e.lifeVar);if(v>y)return;const _=e.speed*(1+(W(l,b,2)*2-1)*e.speedVar);let[M,w,k,C]=Vr(x,g,Math.cos(S)*_,Math.sin(S)*_,e.drag,e.gravity,v);e.floor>0&&w>e.floor&&(w=e.floor-(w-e.floor)*e.bounce,C=-C*e.bounce);const T=v/y,F=Math.hypot(k,C),I=a.take(e.texture||"trace_01");I.rotation=Math.atan2(C,k)+Math.PI/2,I.position.set(M,w);const z=e.size*(3.5+W(l,b,4)*3)*(1-T*.4),O=Math.max(z*4,F*.11*e.length+z*3);I.width=z*8,I.height=O/.66;const D=1-e.flicker*.6*(gt(b*7.7+Math.floor(s*30)*1.3)>.5?1:0),R=Z((1-Math.pow(T,2.5))*D*n*e.intensity);if(I.tint=re(e,T),I.alpha=R,e.glow>0&&R>.05){const G=a.take("light_01");G.position.set(M,w),G.width=G.height=z*(5+e.glow*3),G.tint=re(e,Math.min(1,T+.15)),G.alpha=Z(R*.45)}};if(e.mode==="burst"||e.mode==="ring"){const b=he(o,e,s,i),m=[];if(b){m.push([s-b.age,b.index]);const x=he(o,e,s-b.age-.001,i);x&&x.age<h&&m.push([s-b.age-.001-x.age,x.index])}for(const[x,g]of m){const S=Math.min(f,Math.round(e.count));for(let v=0;v<S;v++){const y=v+g*997;if(e.mode==="ring"){const _=W(l,y,5)*Math.PI*2,M=e.radius;p(y,x+W(l,y,6)*.04,d+Math.cos(_)*M,u+Math.sin(_)*M,_+(W(l,y,7)-.5)*e.spread*Math.PI/180)}else p(y,x+W(l,y,6)*.03,d,u,(e.angle+(W(l,y,7)-.5)*e.spread)*Math.PI/180)}}}else{const b=e.rate*(1+(i.bass??0)*e.react),m=Math.floor((s-h)*b),x=Math.floor(s*b);for(let g=Math.max(Math.floor(o.start*b),m);g<=x&&a.used<f;g++){const S=g/b;if(!(S<o.start))if(e.mode==="rain"){const v=W(l,g,8)*2120-100;p(g,S,v,-40,(e.angle+(W(l,g,7)-.5)*e.spread)*Math.PI/180)}else p(g,S,d+(W(l,g,9)-.5)*e.emitW,u,(e.angle+(W(l,g,7)-.5)*e.spread)*Math.PI/180)}}return a.done(),a.filters=e.glow>0?[a.bloom]:null,a.bloom&&(a.bloom.bloomScale=e.glow),a}function Ln(r,t,e,n,s,i){const o=zt(r,t,{bloom:e.glow>0}),c=e.seed*53,a=Math.min(700,Math.round(e.amount));for(let l=0;l<a;l++){const h=(3+W(c,l,1)*4)/e.speed,d=(s/h+W(c,l,2))%1,u=Math.floor(s/h+W(c,l,2)),f=e.area==="cover"?490+(W(c,l+u*31,3)-.5)*820:W(c,l+u*31,3)*2100-90,p=e.area==="cover"?560+W(c,l,4)*380:1120,b=(e.area==="full"?1250:e.area==="cover"?820:900)*e.height,m=f+ce(s*.6*e.turb+l,1)*60*e.turb+e.wind*d*400,x=p-d*b+ce(s*.8*e.turb+l,2)*24*e.turb,g=o.take(W(c,l,5)>.5?"trace_02":"light_01"),S=g.texture===dn("light_01"),v=e.size*(S?16:2.6)*(.5+W(c,l,6))*(1-d*.6);g.width=S?v:v*8,g.height=S?v:v*(3+4*W(c,l,7))/.66,g.rotation=Math.atan2(-b/h,ce(s*.6*e.turb+l+.01,1)*60*e.turb+e.wind*400/h)+Math.PI/2,g.position.set(m,x);const y=.55+.45*Math.sin(s*(8+W(c,l,8)*16)+l);g.tint=re({colorHot:e.colorHot,color:e.color,color2:e.color2},d),g.alpha=Z(Math.sin(Math.PI*d)*y*n*e.intensity*(1+(i.bass??0)*e.react*.5))}return o.done(),o.filters=e.glow>0?[o.bloom]:null,o.bloom&&(o.bloom.bloomScale=e.glow),o}function Ki(r,t,e,n,s){const i=zt(r,t,{blend:e.blend}),o=e.seed*71,c=Math.min(120,Math.round(e.amount)),a=ht(e.color);for(let l=0;l<c;l++){const h=(8+W(o,l,1)*8)/e.speed,d=(s/h+W(o,l,2))%1,u=Math.floor(s/h+W(o,l,2));let f,p,b=e.wind*120,m=-40*e.rise;if(e.area==="bottom")f=W(o,l+u*13,3)*2200-140,p=1140-W(o,l,4)*200;else if(e.area==="cover"){const S=W(o,l+u*13,3)*Math.PI*2;f=490+Math.cos(S)*420,p=540+Math.sin(S)*420,b+=Math.cos(S)*40,m+=Math.sin(S)*40}else f=W(o,l+u*13,3)*2200-140,p=W(o,l+u*7,4)*1180-50;const x=i.take("smoke_"+String(1+Math.floor(W(o,l,5)*10)).padStart(2,"0"));x.position.set(f+b*d*h*.1+ce(s*.2+l,1)*40,p+m*d*h*.1),x.rotation=W(o,l,6)*6.28+s*(W(o,l,7)-.5)*.3;const g=e.size*(380+W(o,l,8)*420)*(.7+d*.6);x.width=x.height=g,x.tint=a,x.alpha=Z(Math.sin(Math.PI*d)*e.opacity*n*(.5+.5*W(o,l,9)))}return i.done(),i}function Yi(r,t,e,n,s,i){const o=zt(r,t,{bloom:e.glow>0}),c=e.seed*29,a=Math.min(260,Math.round(e.amount)),l={colorHot:e.colorHot,color:e.color,color2:e.color2};for(let h=0;h<a;h++){const d=(.7+W(c,h,1)*.8)/e.speed,u=(s/d+W(c,h,2))%1,f=Math.floor(s/d+W(c,h,2)),p=e.x+(W(c,h+f*17,3)-.5)*e.width,b=e.y,m=e.height*(.6+W(c,h,4)*.6)*(1+(i.bass??0)*e.react*.4),x=o.take("flame_0"+(1+Math.floor(W(c,h,5)*6)));x.position.set(p+ce(s*2+h,1)*20*u+e.wind*u*120,b-u*m);const g=e.size*(110+W(c,h,6)*120)*(1-u*.65);x.width=g,x.height=g*1.6,x.rotation=(W(c,h,7)-.5)*.4+e.wind*.2,x.tint=re(l,u),x.alpha=Z(Math.sin(Math.PI*Math.pow(u,.7))*n*e.intensity)}return o.done(),o.filters=e.glow>0?[o.bloom]:null,o.bloom&&(o.bloom.bloomScale=e.glow),o}function $n(r,t,e,n,s,i,o){let c=[[t,e],[n,s]],l=Math.hypot(n-t,s-e)*.22*i;for(let h=0;h<o;h++){const d=[c[0]];for(let u=0;u<c.length-1;u++){const[f,p]=c[u],[b,m]=c[u+1],x=-(m-p),g=b-f,S=Math.hypot(x,g)||1,v=(gt(r+h*31+u*7.3)-.5)*2*l;d.push([(f+b)/2+x/S*v,(p+m)/2+g/S*v],[b,m])}c=d,l*=.55}return c}function ji(r,t,e,n,s,i,o,c){const a=r.node(t,()=>{const y=new j;y.glow=new H,y.core=new H,y.flash=new H,y.blur=new nt({strength:10,quality:3}),y.glow.filters=[y.blur];for(const _ of[y.glow,y.core,y.flash])_.blendMode="add";return y.addChild(y.flash,y.glow,y.core),y});a.glow.clear(),a.core.clear(),a.flash.clear();const l=he(o,e,s,i);if(!l||l.age>e.decay*1.5)return a;const h=l.age,d=Math.floor(h/.06),u=Math.exp(-h/e.decay*2.2)*(gt(l.index*3.1+d)>.25?1:.35)*n*e.intensity,f=l.index*977+e.seed*13+(e.flicker>0?Math.floor(h/.06)*e.flicker:0),p=e.from==="top"?200+gt(f+1)*1520:e.x1,b=e.from==="top"?-20:e.y1,m=e.to==="cover"?c.x+(gt(f+2)-.5)*500:e.to==="bottom"?200+gt(f+3)*1520:e.x2,x=e.to==="cover"?c.y+(gt(f+4)-.5)*400:e.to==="bottom"?1100:e.y2,g=$n(f,p,b,m,x,e.jag,7),S=ht(e.color),v=(y,_,M)=>{a.core.moveTo(...y[0]);for(const w of y)a.core.lineTo(...w);a.core.stroke({width:_,color:16777215,alpha:M,join:"round",cap:"round"}),a.glow.moveTo(...y[0]);for(const w of y)a.glow.lineTo(...w);a.glow.stroke({width:_*5,color:S,alpha:M*.75,join:"round",cap:"round"})};v(g,e.thickness,Z(u));for(let y=0;y<e.branches;y++){const _=Math.floor(gt(f+y*5.1)*(g.length*.7))+2,M=g[Math.min(g.length-1,_)],w=Math.atan2(x-b,m-p)+(gt(f+y*9.7)-.5)*1.6,k=Math.hypot(m-p,x-b)*(.15+.25*gt(f+y*2.3));v($n(f+y*101,M[0],M[1],M[0]+Math.cos(w)*k,M[1]+Math.sin(w)*k,e.jag*1.2,5),e.thickness*.55,Z(u*.8))}return e.flash>0&&a.flash.rect(-10,-10,1940,1100).fill({color:S,alpha:Z(u*e.flash*.5)}),a.blur.strength=6+e.glow*8,a}function Xi(r,t,e,n,s,i){const o=zt(r,t),c={x:e.x,y:e.y},a={x:960,y:540},l=n*e.intensity*(1+(i.bass??0)*e.react*.6)*(1-e.flicker*.25*(.5+.5*Math.sin(s*23.1))),h=ht(e.color),d=(f,p,b,m,x,g,S,v=0)=>{const y=o.take(f);y.position.set(p,b),y.width=m,y.height=x,y.alpha=Z(g),y.tint=S,y.rotation=v};return d("light_01",c.x,c.y,900*e.size,900*e.size,l*.55,h),d("star_07",c.x,c.y,520*e.size,520*e.size,l,16777215,s*.05),d("flare_01",c.x,c.y,2600*e.streak*e.size,180*e.size,l*.9,Kt(h,10473727,.5)),[[.35,140,"circle_05",.35],[.6,70,"circle_02",.25],[1.15,230,"light_02",.22],[1.45,110,"circle_05",.3],[1.8,320,"circle_03",.14],[2.05,60,"circle_05",.3]].slice(0,e.ghosts).forEach(([f,p,b,m],x)=>{const g=c.x+(a.x-c.x)*f,S=c.y+(a.y-c.y)*f;d(b,g,S,p*e.size,p*e.size,l*m,Kt(h,[16743129,8060159,16773754,10124031,8060848,16751226][x],.55))}),o.done(),o}function Qi(r,t,e,n,s,i,o){const c=zt(r,t),a=e.seed*41,l=Math.min(300,Math.round(e.amount)),h=ht(e.color),d=ht(e.color2);for(let u=0;u<l;u++){const f=(1.2+W(a,u,1)*2.5)/e.speed,p=(s/f+W(a,u,2))%1,b=Math.floor(s/f+W(a,u,2)),m=Math.pow(Math.max(0,Math.sin(Math.PI*p)),3);if(m<.02)continue;const x=e.area==="cover"?o.x+(W(a,u+b*19,3)-.5)*760:W(a,u+b*19,3)*1920,g=e.area==="cover"?o.y+(W(a,u+b*19,4)-.5)*760:e.area==="top"?W(a,u+b*19,4)*480:W(a,u+b*19,4)*1080,S=c.take("star_0"+(1+Math.floor(W(a,u,5)*9))),v=e.size*(40+W(a,u,6)*110)*(.5+m*.6)*(1+(i.bass??0)*e.react*.4);S.position.set(x,g),S.width=S.height=v,S.rotation=W(a,u,7)*.8+s*e.spin*(W(a,u,8)-.5),S.tint=Kt(h,d,W(a,u,9)),S.alpha=Z(m*n*e.intensity)}return c.done(),c}function Ji(r,t,e,n,s,i,o){const c=zt(r,t),a=1+(i.bass??0)*e.react*.25+(i.kickEnv??0)*e.react*.2,l=ht(e.color),h=ht(e.color2);return[["twirl_01",1.32,1,.7],["magic_03",1.5,-.6,.45],["twirl_03",1.62,.45,.4],["magic_05",1.25,-1.2,.35]].slice(0,e.layers).forEach(([u,f,p,b],m)=>{const x=c.take(u);x.position.set(o.x,o.y),x.width=x.height=750*f*e.size*a,x.rotation=s*e.speed*p+m,x.tint=Kt(l,h,m/Math.max(1,e.layers-1)),x.alpha=Z(b*n*e.intensity)}),c.done(),c}function Zi(r,t,e,n,s,i,o,c){const a=zt(r,t),l=he(o,e,s,i);if(!l||l.age>e.decay*2)return a.done(),a;const h=l.age,d=l.index*331+e.seed,u=Math.exp(-h/e.decay*2.5)*n*e.intensity*l.strength,f=e.center==="screen"?{x:960,y:540}:e.center==="custom"?{x:e.cx,y:e.cy}:c,p=ht(e.color);if(e.flash>0){const m=a.take("muzzle_0"+(1+l.index%5));m.position.set(f.x,f.y),m.width=m.height=700*e.size*(1+h*1.2),m.rotation=gt(d)*6.28,m.tint=p,m.alpha=Z(u*e.flash)}const b=a.take("light_01");b.position.set(f.x,f.y),b.width=b.height=1400*e.size,b.tint=p,b.alpha=Z(u*.5);for(let m=0;m<e.debris;m++){const x=W(d,m,1)*6.28,g=(400+W(d,m,2)*900)*e.power,[S,v]=Vr(f.x,f.y,Math.cos(x)*g,Math.sin(x)*g,2.5,900,h),y=a.take("dirt_0"+(1+Math.floor(W(d,m,3)*3)));y.position.set(S,v),y.width=y.height=e.size*(24+W(d,m,4)*40),y.rotation=h*(W(d,m,5)-.5)*12,y.tint=Kt(p,16777215,.3),y.alpha=Z(Math.exp(-h/(e.decay*1.6))*n)}for(let m=0;m<e.puffs;m++){const x=W(d,m,6)*6.28,g=120+h*260*(.6+W(d,m,7)*.8),S=a.take("smoke_0"+(1+Math.floor(W(d,m,8)*9)));S.blendMode="normal",S.position.set(f.x+Math.cos(x)*(g+120),f.y+Math.sin(x)*(g+120)),S.width=S.height=e.size*(130+h*320),S.rotation=x,S.tint=ht(e.smokeColor),S.alpha=Z(Math.exp(-h/(e.decay*1.4))*.32*n)}return a.done(),a}function Pi(r,t,e,n,s){const i=r.node(t,()=>{const a=new j;return a.s=new q,a.s.anchor.set(.5),a.s.blendMode="screen",a.blur=new nt({strength:8,quality:3}),a.s.filters=[a.blur],a.addChild(a.s),a}),o=i.s;o.texture=dn(e.shape);const c=Math.sin(s*e.speed*.3)*e.travel;return o.position.set(e.x+c,e.y),o.rotation=e.angle*Math.PI/180,o.width=1400*e.size*e.stretch,o.height=1400*e.size,o.skew.set(e.skew,0),o.tint=ht(e.color),o.alpha=Z(e.intensity*n*(.85+.15*Math.sin(s*.9))),i.blur.strength=e.softness,i}function ta(r,t,e,n,s,i,o){const c=zt(r,t,{bloom:e.glow>0}),a=e.seed*97,l=Math.min(600,Math.round(e.amount)),h=1+(i.bass??0)*e.react*.35;for(let d=0;d<l;d++){const u=Math.pow(W(a,d,1),1-e.depth*.6),f=(3.2+W(a,d,2)*3.4)/(e.speed*(.6+u*.7)),p=s/f+W(a,d,3),b=p%1,m=Math.floor(p);let x,g,S;if(e.area==="cover"){const B=W(a,d+m*23,4);x=o.x+(B-.5)*780,g=o.y+390-W(a,d+m*7,5)*60,S=900*e.height}else e.area==="custom"?(x=e.x+(W(a,d+m*23,4)-.5)*e.width,g=e.y,S=1e3*e.height):e.area==="full"?(x=W(a,d+m*23,4)*2040-60,g=1140-W(a,d+m*7,5)*700,S=1250*e.height):(x=W(a,d+m*23,4)*2040-60,g=1130,S=1250*e.height);S*=.55+u*.6;const v=1-Math.pow(1-b,1.6),y=g-v*S,_=(.35+W(a,d,6)*.6)*e.swayFreq,M=(25+W(a,d,7)*70)*e.sway*(1.2-u*.4),w=W(a,d,8)*6.28,k=x+Math.sin(b*f*_*2+w)*M+e.wind*b*f*60,C=-(1.6*Math.pow(1-b,.6))*S/f,T=Math.cos(b*f*_*2+w)*M*_*2+e.wind*60,F=Math.hypot(T,C),I=Z(b/.08),z=1-Math.pow(b,3),O=.62+.38*Math.sin(s*(7+W(a,d,9)*13)+d*2.1),D=Z(I*z*O*n*e.intensity*(.5+u*.7)*h);if(D<.01)continue;const R=re(e,Z(b*.85+(1-u)*.25)),G=e.size*(1.6+u*2.8)*(1-b*.35),A=G*2.5+F*.06*e.length*(.6+u*.6),E=c.take("trace_01");if(E.position.set(k,y),E.rotation=Math.atan2(C,T)+Math.PI/2,E.width=G*8,E.height=A/.66,E.tint=R,E.alpha=D,e.glow>0){const B=c.take("light_01");B.position.set(k,y),B.width=B.height=G*(4+e.glow*3.5),B.tint=R,B.alpha=Z(D*.38)}if(W(a,d,10)<e.twinkle&&u>.5){const B=Math.pow(Math.max(0,Math.sin(s*(2.2+W(a,d,11)*2)+d)),14);if(B>.03){const V=c.take("star_06");V.position.set(k,y),V.width=V.height=G*(14+u*10)*B,V.rotation=s*.6+d,V.tint=re(e,.05),V.alpha=Z(D*B)}}}return c.done(),c.filters=e.glow>0?[c.bloom]:null,c.bloom&&(c.bloom.bloomScale=e.glow*.8),c}const et=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),yt=r=>parseInt(String(r||"#ffffff").slice(1),16)||0,Gt=r=>{const t=Math.sin(r*127.1+311.7)*43758.5453;return t-Math.floor(t)},Hn=(r,t,e)=>{const n=(s,i)=>Math.round(s+(i-s)*e);return n(r>>16&255,t>>16&255)<<16|n(r>>8&255,t>>8&255)<<8|n(r&255,t&255)};function ea(r){let t=Math.floor(r)*2654435761>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}function he(r,t,e,n){const s=Math.max(1,Math.round(t.every||1));if(t.trigger==="beat"||t.trigger==="bar"){const h=60/(n.bpm||120)*(t.trigger==="bar"?4:1),d=n.beatOffset||0,u=Math.floor((e-d)/h+1e-6);if(u<0)return null;const f=Math.floor(u/s)*s,p=d+f*h;return p<r.start-1e-6?null:{age:e-p,strength:1,index:f}}const i=n[t.trigger]??[];let o=0,c=i.length;for(;o<c;){const h=o+c>>1;i[h].t<=e?o=h+1:c=h}let a=o-1;if(a<0)return null;a-=a%s;const l=i[a];return!l||l.t<r.start-1e-6?null:{age:e-l.t,strength:et((l.strength??1)*1.1,.45,1),index:a}}const na=(r,t,e="expo")=>{if(r<0||r>t*1.6)return 0;const n=r/t;return e==="linear"?et(1-n):e==="smooth"?et(1-n)**2*(3-2*et(1-n)):Math.exp(-4*n)};function ra(r,t,e,n,s){const{clip:i,params:o}=t;r.scene;const c=s.scale,a=i.id,l=he(i,o,e,n);if(!l)return;const{age:h}=l,d=na(h,o.decay,o.curve)*o.intensity*l.strength;if(d<=.001&&!["dropSparks"].includes(i.type))return;const u=s.coverCenter,f=o.center==="screen"?{x:960,y:540}:o.center==="custom"?{x:o.cx,y:o.cy}:u,p=m=>r.filter(a,m),b=m=>r.node(a,m);switch(i.type){case"dropRing":{const m=b(()=>{const g=new H;return g.blendMode="add",g.filters=[new nt({strength:3,quality:2})],g}),x=20+h*o.speed;if(m.clear().circle(f.x,f.y,x).stroke({width:o.width*(.6+.4*d),color:yt(o.color),alpha:et(d)}),s.top.push(m),o.distort>0){const g=p(()=>new Ze);g.center={x:f.x*c,y:f.y*c},g.amplitude=o.distort*et(d,0,2),g.wavelength=160*c,g.speed=o.speed*c,g.brightness=1+.15*et(d),g.radius=-1,g.time=h,s.all.push(g)}break}case"dropRays":{const m=b(()=>{const _=new H;return _.blendMode="add",_.filters=[new nt({strength:6,quality:2})],_});m.clear();const x=Math.round(o.rays),g=1400*o.length*(.45+.55*(1-Math.exp(-h*6))),S=o.spin*h,v=yt(o.color),y=yt(o.color2);for(let _=0;_<x;_++){const M=_/x*Math.PI*2+S+Gt(_+l.index)*.15,w=Math.PI/x*(.35+.4*Gt(_*3+1)),k=g*(.6+.4*Gt(_*7+l.index));m.moveTo(f.x,f.y).lineTo(f.x+Math.cos(M-w)*k,f.y+Math.sin(M-w)*k).lineTo(f.x+Math.cos(M+w)*k,f.y+Math.sin(M+w)*k).closePath().fill({color:Hn(v,y,Gt(_)),alpha:et(d*.5)})}m.circle(f.x,f.y,90+60*d).fill({color:v,alpha:et(d*.6)}),s.top.push(m);break}case"dropFlash":{const m=b(()=>new H);m.clear().rect(-10,-10,1940,1100).fill({color:yt(o.color),alpha:et(d)}),m.blendMode=o.blend==="normal"?"normal":o.blend,s.top.push(m);break}case"dropZoom":{const m=1+o.zoom*d;if(s.content.scale.x*=m,s.content.scale.y*=m,o.blur>0){const x=p(()=>new nr);x.center={x:f.x*c,y:f.y*c},x.strength=et(o.blur*d,0,1),x.innerRadius=60*c,s.all.push(x)}break}case"dropSparks":{s.top.push(qr(r,a,{mode:"burst",trigger:o.trigger,every:o.every,center:"custom",x:f.x,y:f.y,emitW:0,angle:-90,spread:360,count:o.count,radius:0,speed:o.power,speedVar:.6,gravity:o.gravity,drag:1.4,life:o.decay*1.2,lifeVar:.5,floor:0,bounce:0,length:1.2,size:o.size,texture:"trace_01",colorHot:"#fffbe8",color:o.color,color2:o.color2,intensity:o.intensity*1.2,glow:1,flicker:.3,react:0,seed:7},1,e,n,i,f));break}case"dropSparksOld":{const m=b(()=>{const y=new H;return y.blendMode="add",y});m.clear();const x=o.decay*1.6;if(h>x)break;const g=yt(o.color),S=yt(o.color2),v=l.index*101+7;for(let y=0;y<Math.round(o.count);y++){const _=D=>Gt(v+y*13.7+D*3.1),M=_(1)*Math.PI*2,w=o.power*(.25+.75*_(2)),k=1.8,C=w*(1-Math.exp(-k*h))/k,T=f.x+Math.cos(M)*C,F=f.y+Math.sin(M)*C+.5*o.gravity*h*h,I=et(1-h/(x*(.5+.5*_(3))));if(I<=0)continue;const z=(1.4+2.6*_(4))*o.size*(1-h/x*.5),O=Hn(g,S,_(5));m.circle(T,F,z*3).fill({color:O,alpha:I*.15*o.intensity}),m.circle(T,F,z).fill({color:O,alpha:et(I*o.intensity)})}s.top.push(m);break}case"dropStreak":{const m=b(()=>{const g=new q(r.bandTex);return g.anchor.set(.5),g.blendMode="add",g});m.tint=yt(o.color),m.position.set(f.x,f.y),m.width=1920*1.6*o.length*(.7+.3*(1-d)),m.height=14*o.thickness*(.5+d),m.alpha=et(d),s.top.push(m);const x=r.node(a+"/core",()=>{const g=new q(r.bandTex);return g.anchor.set(.5),g.blendMode="add",g});x.position.set(f.x,f.y),x.width=1920*o.length,x.height=3*o.thickness,x.alpha=et(d),x.tint=16777215,s.top.push(x);break}case"dropPrism":{const m=p(()=>new we),x=o.split*d*c;m.red={x,y:0},m.green={x:0,y:x*.5},m.blue={x:-x,y:-x*.3},s.all.push(m);const g=r.node(a+"/ring",()=>{const v=new H;return v.blendMode="add",v.filters=[new nt({strength:4,quality:2})],v});g.clear();const S=30+h*o.speed;for(const[v,y]of[[16724821,-o.width*.5],[3407752,0],[3377407,o.width*.5]])g.circle(f.x,f.y,S+y).stroke({width:o.width*.5,color:v,alpha:et(d*.8)});s.top.push(g);break}case"dropGlitch":{const m=p(()=>new er({slices:12,fillMode:2,average:!1})),x=Math.floor(e*30),g=x+"/"+o.slices;if(m.slices!==o.slices&&(m.slices=o.slices),m.__key!==g){const v=Math.random;Math.random=ea(x*977+l.index*31+3);try{m.refresh()}finally{Math.random=v}m.__key=g}m.offset=o.offset*d*c;const S=o.rgb*d*c;m.red={x:S,y:0},m.green={x:0,y:0},m.blue={x:-S,y:0},m.seed=Gt(x),d>.02&&s.all.push(m);break}case"dropShake":{const m=e*o.freq,x=g=>Math.sin(m*1.7+g*13.1)*.5+Math.sin(m*2.9+g*7.3)*.3+Math.sin(m*5.3+g*3.7)*.2;s.content.x+=o.amount*d*x(1),s.content.y+=o.amount*d*x(2),s.content.rotation+=o.rotate*d*Math.PI/180*x(3);break}case"dropVignette":{const m="evig/"+o.color+"/"+o.size.toFixed(2),x=b(()=>new q);x.texture=r.generated(m,()=>{const g=document.createElement("canvas");g.width=480,g.height=270;const S=g.getContext("2d"),v=S.createRadialGradient(240,135,480*.5*o.size*.6,240,135,480*.75);return v.addColorStop(0,o.color+"00"),v.addColorStop(1,o.color+"ff"),S.fillStyle=v,S.fillRect(0,0,480,270),r.textureFromCanvas(g)}),x.width=1920,x.height=1080,x.alpha=et(d),s.top.push(x);break}case"dropRipple":{for(let m=0;m<Math.round(o.waves);m++){const x=r.filter(a+"/w"+m,()=>new Ze),g=h-m*.14;g<0||(x.center={x:f.x*c,y:f.y*c},x.amplitude=o.amplitude*d,x.wavelength=140*c,x.speed=o.speed*c,x.brightness=1,x.radius=-1,x.time=g,s.all.push(x))}break}case"dropLeak":{const m=b(()=>{const g=new j;g.a=new q(r.softDot),g.b=new q(r.softDot);for(const S of[g.a,g.b])S.anchor.set(.5),S.blendMode="screen",g.addChild(S);return g}),x=1-Math.exp(-h*4);m.a.tint=yt(o.color),m.b.tint=yt(o.color2),m.a.position.set(f.x+300*x,f.y-200*x),m.b.position.set(f.x-260*x,f.y+160*x),m.a.width=m.a.height=1400*o.size*(.6+.4*x),m.b.width=m.b.height=1100*o.size*(.6+.4*x),m.alpha=et(d),s.top.push(m);break}case"dropBars":{const m=b(()=>{const g=new H;return g.blendMode="add",g.filters=[new nt({strength:5,quality:2})],g});m.clear();const x=Math.round(o.bars);for(let g=0;g<x;g++){const S=(g/x+h/o.decay*.8+Gt(g+l.index)*.1)%1*1200-60;m.rect(-10,S,1940,o.thickness*(.4+.6*Gt(g*5))).fill({color:yt(o.color),alpha:et(d*.55)})}s.top.push(m);break}case"dropSpin":{const m=Math.exp(-h*5/o.decay)*Math.cos(h*14);s.content.rotation+=o.angle*Math.PI/180*m*o.intensity;const x=1+o.zoom*d;s.content.scale.x*=x,s.content.scale.y*=x;break}case"dropBloom":{const m=p(()=>new Fe({quality:4}));m.threshold=o.threshold,m.bloomScale=o.scale*d,m.brightness=1+.2*d,m.blur=8,d>.01&&s.all.push(m);break}case"dropInvert":{const m=p(()=>{const x=new $e;return x.negative(!1),x});m.alpha=et(d),d>.01&&s.all.push(m);break}case"dropHue":{const m=p(()=>new tr);m.hue=o.hue*d,m.saturation=o.saturation*d,d>.01&&s.all.push(m);break}}}const K=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Y=(r,t,e)=>r+(t-r)*e,Q=r=>parseInt(String(r||"#ffffff").slice(1),16)||0,Ee=(r,t,e)=>{const n=r>>16&255,s=r>>8&255,i=r&255,o=t>>16&255,c=t>>8&255,a=t&255;return Math.round(Y(n,o,e))<<16|Math.round(Y(s,c,e))<<8|Math.round(Y(i,a,e))},Jt=r=>{const t=Math.sin(r*127.1+311.7)*43758.5453;return t-Math.floor(t)};function sa(r){let t=Math.floor(r)*2654435761>>>0||1;return()=>(t^=t<<13,t>>>=0,t^=t>>17,t^=t<<5,t>>>=0,t/4294967296)}const Ge=(r,t)=>Math.sin(r*1.7+t*13.1)*.5+Math.sin(r*2.9+t*7.3)*.3+Math.sin(r*5.3+t*3.7)*.2;function pe(r,t,e){const n=document.createElement("canvas");return n.width=r,n.height=t,e(n.getContext("2d"),r,t),mt.from(n)}function ie(r,t){const e=r.filters;if(!t.length){e&&e.length&&(r.filters=null);return}e&&e.length===t.length&&e.every((n,s)=>n===t[s])||(r.filters=t)}function Vn(r){const t=Math.min(Math.abs(r.scale.x),Math.abs(r.scale.y));if(t<.999)return 1;const e=Math.cos(-r.rotation),n=Math.sin(-r.rotation);let s=1;for(const[i,o]of[[0,0],[1920,0],[0,1080],[1920,1080]]){const c=i-r.x,a=o-r.y,l=(c*e-a*n)/t,h=(c*n+a*e)/t,d=l+r.pivot.x-960,u=h+r.pivot.y-540;s=Math.max(s,Math.abs(d)/960,Math.abs(u)/540)}return s>1.0001&&(r.scale.x*=s*1.002,r.scale.y*=s*1.002),s}class oa{constructor(t){this.scene=t,this.pool=new Map,this.filters=new Map,this.textures=new Map,this.gen=new Map,this.mid=new j,this.top=new j,this.back=new j,this.bandTex=pe(256,8,(e,n,s)=>{const i=e.createLinearGradient(0,0,n,0);i.addColorStop(0,"rgba(255,255,255,0)"),i.addColorStop(.42,"rgba(255,255,255,.15)"),i.addColorStop(.5,"rgba(255,255,255,1)"),i.addColorStop(.58,"rgba(255,255,255,.15)"),i.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=i,e.fillRect(0,0,n,s)}),this.softDot=pe(64,64,(e,n)=>{const s=e.createRadialGradient(32,32,0,32,32,32);s.addColorStop(0,"rgba(255,255,255,1)"),s.addColorStop(.35,"rgba(255,255,255,.55)"),s.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=s,e.fillRect(0,0,n,n)})}texture(t,e){if(!t)return null;if(this.textures.has(t))return this.textures.get(t);const n=t==="builtin:logo"?this.scene.logoImage:e?.[t];if(!n)return null;const s=mt.from(n);return this.textures.set(t,s),s}node(t,e){let n=this.pool.get(t);return n||(n=e(),n.__fx=!0,this.pool.set(t,n)),n.__used=this.frame,n}filter(t,e){let n=this.filters.get(t);return n||(n=e(),this.filters.set(t,n)),n.__used=this.frame,n}generated(t,e){let n=this.gen.get(t);if(!n&&(n=e(),this.gen.set(t,n),this.gen.size>40)){const[s,i]=this.gen.entries().next().value;i.destroy(!0),this.gen.delete(s)}return n}lookFx(t,e){const n={...t};for(const s of e)if(s.def.kind==="look"){const i=s.params.param,o=n[i]??1;n[i]=o*(1+(s.params.value-1)*s.mix)}for(const s of e)if(s.def.kind==="globals")for(const i of["glow","camera","bass","mass","text"])Number.isFinite(s.params[i])&&(n[i]=Y(n[i]??1,s.params[i],s.mix));return n}swapState(t,e,n){const s=(t.clips??[]).filter(u=>u.type==="albumSwap"&&u.enabled&&u.params.image&&!n.muted.has(u.track)).sort((u,f)=>u.start-f.start),i=u=>{let f=null;for(const p of s)p.start<=u&&(p.params.hold||u<=p.end)&&(f=p);return f},o=i(e);if(!o)return null;let c=null,a=0,l=o.start-1e-4;for(c=i(l);c===o&&a++<4;)c=null;let h=1;const d=e-o.start;return o.in.dur>0&&d<o.in.dur&&(h=lt(o.in.ease,d/o.in.dur)),!o.params.hold&&o.out.dur>0&&o.end-e<o.out.dur&&(h=Math.min(h,1-lt(o.out.ease,1-(o.end-e)/o.out.dur))),o.params.transition==="cut"&&(h=h>0?1:0),{clip:o,prev:c,p:K(h)}}apply(t,e,n,s,i){this.features=i;const o=this.scene;this.frame=(this.frame||0)+1;const c=o.app.screen.width/1920,a=n.assetImages,l={all:[],background:[],cover:[],lyrics:[]},h=[],d=[],u=[];o.content.position.set(960,540),o.content.pivot.set(960,540),o.content.scale.set(1),o.content.rotation=0,o.backWrap.position.set(960,540),o.backWrap.pivot.set(960,540),o.backWrap.scale.set(1),o.backWrap.rotation=0,o.panel.position.set(1408,540),o.panel.pivot.set(1408,540),o.panel.scale.set(1),o.panel.rotation=0,o.panel.alpha=1;const f={all:o.content,background:o.backWrap,cover:o.artGroup,lyrics:o.panel};let p=e.fx.lyrics===!1?1:0,b=1.06,m=0,x=140;for(const M of s)M.clip.type==="lyricsOff"&&M.mix>=p&&(p=M.mix,b=M.params.coverScale,m=M.params.offsetY,x=M.params.slide);e.fx.lyrics===!1&&!s.some(M=>M.clip.type==="lyricsOff")&&(b=1.06),p>0?(o.panel.alpha=1-p,o.panel.x+=x*p,o.panel.visible=p<.999,o.artGroup.x+=470*p/(o.world.scale.x||1),o.artGroup.y+=m*p,o.artGroup.scale.x*=Y(1,b,p),o.artGroup.scale.y*=Y(1,b,p),o.light.x+=300*p):o.panel.visible=e.fx.lyrics!==!1;const g=this.swapState(e,t,{muted:new Set(e.trackState?.filter(M=>M?.muted).map(M=>M.index)??[])});o.coverB.visible=!1,o.coverB.filters&&(o.coverB.filters=null),o.backgroundB.visible=!1,o.cover.x=0,o.cover.y=0,o.cover.alpha=1,o.cover.scale.x=Math.abs(o.cover.scale.x);let S=0;if(g){const M=this.texture(g.clip.params.image,a),w=g.prev?this.texture(g.prev.params.image,a):null;if(M){const k=g.p,C=g.clip.params.transition;o.cover.texture=ye(w??o.texture),o.cover.width=o.cover.height=750,o.background.texture=o.bake(g.clip.params.swapBackground&&g.prev?.params.swapBackground!==!1&&w?w:o.texture),o.coverB.texture=ye(M),o.coverB.width=o.coverB.height=750,o.coverB.visible=!0,o.coverB.x=0,o.coverB.alpha=1;const T=k>=.5?1:0;if(C==="crossfade"||C==="zoom"){if(o.coverB.alpha=k,C==="zoom"){const z=1+.22*Math.sin(Math.PI*k);o.artGroup.scale.x*=z,o.artGroup.scale.y*=z}}else if(C==="flash")o.coverB.alpha=T,S=1-Math.abs(2*k-1);else if(C==="slide")o.cover.x=-820*k,o.coverB.x=820*(1-k);else if(C==="spin"){const z=Math.abs(Math.cos(Math.PI*k));o.coverB.alpha=T,o.cover.alpha=1-T,o.coverHolder.scale.x=Math.max(.02,z)}else if(C==="glitch"){o.coverB.alpha=T;const z=1-Math.abs(2*k-1);o.rgb.red={x:o.rgb.red.x+40*z,y:8*z},o.rgb.blue={x:o.rgb.blue.x-40*z,y:-6*z},o.coverHolder.x=(Jt(Math.floor(t*30))-.5)*60*z}else if(C?.startsWith("gl:")){const z=C.slice(3),O=this.filter("swap/"+z,()=>yn(z));O&&k>0&&k<1?(fe(O,{progress:k,mode:0,from:w??o.texture}),o.coverB.filters=[O],o.coverB.alpha=1):o.coverB.alpha=k>=1?1:0}else o.coverB.alpha=k>0?1:0;C!=="slide"&&C!=="spin"&&(o.cover.alpha=o.coverB.alpha>=.999?0:1);const F=C?.startsWith("gl:");C!=="spin"&&(o.coverHolder.scale.x=1),C!=="glitch"&&(o.coverHolder.x=0),g.clip.params.swapBackground&&(o.backgroundB.texture=o.bake(M),o.backgroundB.visible=!0,o.backgroundB.alpha=C==="flash"||C==="spin"||C==="glitch"?T:F?lt("sine.inOut",k):k,o.backgroundB.position.copyFrom(o.background.position),o.backgroundB.rotation=o.background.rotation,Ae(o.backgroundB,Math.min(o.background.width,o.background.height)),o.backgroundB.tint=o.background.tint);const I=g.prev?.params.applyColor?Q(g.prev.params.accent):o.themeColor;g.clip.params.applyColor?o.applyAccent(Ee(I,Q(g.clip.params.accent),k)):g.prev?.params.applyColor&&o.applyAccent(I)}}else{o.coverHolder.scale.x=1,o.coverHolder.x=0;{const w=ye(o.texture);o.cover.texture!==w&&(o.cover.texture=w,o.cover.width=o.cover.height=750)}const M=o.bake(o.texture);o.background.texture!==M&&(o.background.texture=M)}this.bgMode(o,t,s,a),o.coverMask.visible=!!g&&g.clip.params.transition==="slide",o.coverHolder.mask=o.coverMask.visible?o.coverMask:null,o.backFx.visible=!1;{const M=o.baseAdjust??{brightness:1,saturation:1,contrast:1,gamma:1};o.bgAdjust.enabled=!!o.baseAdjust,o.bgAdjust.brightness=M.brightness,o.bgAdjust.saturation=M.saturation,o.bgAdjust.contrast=M.contrast,o.bgAdjust.gamma=M.gamma}for(const M of s)if(M.clip.type==="background"){const w=M.params,k=M.mix,C=Y(5,w.blur,k),T=Math.sqrt(Math.max(0,C*C-25));if(o.bgBlur.enabled=T>.3,o.bgBlur.strength=Math.max(.01,T),o.background.width*=Y(1,w.zoom,k),o.background.height*=Y(1,w.zoom,k),Ae(o.backgroundB,Math.min(o.background.width,o.background.height)),o.background.x+=Math.sin(t*.11*w.drift)*50*k*w.drift,o.bgAdjust.enabled=!0,o.bgAdjust.brightness*=Y(1,w.style==="dark"?w.brightness*.55:w.brightness,k),o.bgAdjust.saturation*=Y(1,w.saturation,k),w.style==="gradient"||w.style==="solid"){const F="bg/"+w.style+w.color+w.color2;o.backFx.texture=this.generated(F,()=>pe(16,256,(I,z,O)=>{if(w.style==="solid"){I.fillStyle=w.color,I.fillRect(0,0,z,O);return}const D=I.createLinearGradient(0,0,0,O);D.addColorStop(0,w.color),D.addColorStop(1,w.color2),I.fillStyle=D,I.fillRect(0,0,z,O)})),o.backFx.visible=!0,o.backFx.alpha=k,o.backFx.position.set(-200,-200),o.backFx.width=2320,o.backFx.height=1480}}let v=0,y=0,_=null;for(const M of s){const{clip:w,def:k,params:C,mix:T}=M,F=w.id,I=C.target??"all";if(k.kind==="post"){this.curClip=w;const D=this.post(w.type,F,C,T,t,M.local,c);D&&l[I].push(...Array.isArray(D)?D:[D]);continue}if(k.kind==="classic")continue;if(k.kind==="bgshader"){const D=this.filter(F,()=>ls(w.type.replace(/^bg/,"").replace(/^./,B=>B.toLowerCase()))),R=this.ctx?.kick??[];let G=0,A=R.length;for(;G<A;){const B=G+A>>1;R[B].t<=t?G=B+1:A=B}const E=G?t-R[G-1].t:9;cs(D,C,T,t,i??{},Math.exp(-E/.16)),l.background.push(D);continue}if(k.kind==="event"){if(!_){const D=o.artGroup.getGlobalPosition();_={scale:c,top:h,all:l.all,content:o.content,coverCenter:{x:D.x/c,y:D.y/c}}}ra(this,M,t,this.ctx??{},_);continue}if(k.kind==="transform"){this.transformFx(w.type,C,T,t,f[I]??o.content);continue}if(w.type==="logoIntro"){const D=this.logoIntro(M,h,a);v=Math.max(v,D.blur),y=Math.max(y,D.dim);continue}if(k.kind!=="overlay")continue;const z=C.layer==="back"?u:["flash","strobe","fade","iris","cinemaBars"].includes(w.type)?h:d,O=this.overlay(w.type,F,C,T,t,M,n,i,a);O&&z.push(O)}if(S>0){const M=this.node("swapflash",()=>new H);M.clear().rect(0,0,1920,1080).fill({color:16777215,alpha:S*.95}),M.blendMode="add",h.push(M)}if(v>0){const M=this.filter("intro-blur",()=>new nt({strength:1,quality:4}));M.strength=v,l.all.push(M)}if(y>0){const M=this.node("intro-dim",()=>new H);M.clear().rect(-10,-10,1940,1100).fill({color:0,alpha:y}),h.unshift(M)}Vn(o.content),Vn(o.backWrap),ie(o.content,l.all),ie(o.backWrap,[...o.bgAdjust.enabled?[o.bgAdjust]:[],...l.background]),ie(o.artGroup,[...o.coverBase??[],...l.cover]),ie(o.panel,l.lyrics),this.mount(o.fxBack,u),this.mount(this.mid,d),this.mount(this.top,h),this.sweep()}textureFromCanvas(t){return mt.from(t)}bgMode(t,e,n,s){t.artGroup.alpha=1,t.atmosphere.layer.alpha=1;const i=[...n].reverse().find(w=>w.clip.type==="bgMode");if(!i||i.mix<=0){t.bgMain.visible=t.bgFill.visible=!1;return}const o=i.params,c=i.mix,a=o.image&&this.texture(o.image,s)||t.texture;if(!a){t.bgMain.visible=t.bgFill.visible=!1;return}if(o.hideLyrics!==!1&&(t.panel.alpha*=1-c,t.panel.alpha<.002&&(t.panel.visible=!1)),o.hideCover!==!1){t.artGroup.alpha=1-c;const w=1-.06*c;t.artGroup.scale.x*=w,t.artGroup.scale.y*=w}t.atmosphere.layer.alpha=1-c*(1-o.lights),t.light.alpha*=1-c*(1-o.lights);const l=Math.max(.01,i.clip.end-i.clip.start),h=K((e-i.clip.start)/l),d=this.features?.kick??0,u=a.width||1,f=a.height||1,p=u/f,b=1920,m=1080,x=o.zoom*(1+o.drift*h)*(1+o.punch*d),g=Math.max(b/u,m/f),S=Math.min(b/u,m/f),v=(o.fit==="contain"?S:g)*x,y=o.panX*Math.max(0,u*v-b)/2,_=o.panY*Math.max(0,f*v-m)/2;if(t.bgMain.texture=a,t.bgMain.visible=!0,t.bgMain.alpha=c,t.bgMain.width=u*v,t.bgMain.height=f*v,t.bgMain.position.set(960-y,540-_),o.fit==="contain"&&Math.abs(p-b/m)>.01){t.bgFill.texture=t.bake(a),t.bgFill.visible=!0,t.bgFill.alpha=c;const w=g*x*1.08;t.bgFill.width=u*w,t.bgFill.height=f*w,t.bgFill.position.set(960,540),t.bgFill.tint=10132122}else t.bgFill.visible=!1;const M=[];if(o.blur>0){const w=this.filter(i.clip.id+"/blur",()=>new nt({strength:1,quality:4}));w.strength=o.blur,M.push(w)}if(o.dim>0||o.saturation!==1||o.contrast!==1){const w=this.filter(i.clip.id+"/adj",()=>new ge);w.brightness=1-o.dim,w.saturation=o.saturation,w.contrast=o.contrast,M.push(w)}ie(t.bgMain,M)}coverCenter(){const t=this.scene,e=t.artGroup.getGlobalPosition(),n=t.app.screen.width/1920;return{x:e.x/n,y:e.y/n}}mount(t,e){const n=t.children;if(!(n.length===e.length&&n.every((s,i)=>s===e[i]))){t.removeChildren();for(const s of e)t.addChild(s)}}sweep(){if(!(this.frame%30)){for(const[t,e]of this.pool)this.frame-e.__used>90&&(e.destroy({children:!0}),this.pool.delete(t));for(const[t,e]of this.filters)this.frame-e.__used>90&&(e.destroy(),this.filters.delete(t))}}transformFx(t,e,n,s,i){if(i){if(t==="zoomPunch"){const o=1+e.amount*n;i.scale.x*=o,i.scale.y*=o}else if(t==="shake"){const o=e.amount*n,c=e.speed;i.x+=o*Ge(s*c,1),i.y+=o*Ge(s*c,2),i.rotation+=e.rotate*n*Math.PI/180*Ge(s*c,3)}else if(t==="transform"){i.x+=e.x*n,i.y+=e.y*n;const o=Y(1,e.scale,n);i.scale.x*=o,i.scale.y*=o,i.rotation+=e.rotate*n*Math.PI/180}}}post(t,e,n,s,i,o,c){const a=l=>this.filter(e,l);switch(t){case"godRays":{const l=a(()=>Et("rays"));return Bt(l,{t:i*n.speed,mix:s,bass:this.features?.bass??0,b:[n.angle*Math.PI/180,n.gain*1.6,n.lacunarity*.6,n.sharp??.5],c1:n.color??"#fff1c8"}),l}case"lightScatter":{const l=a(()=>Et("scatter"));return Bt(l,{t:i,mix:s,bass:this.features?.bass??0,kick:this.features?.kick??0,b:[n.length,n.gain,n.decay,n.threshold],c:[n.x/1920,n.y/1080,n.tint,0],c1:n.color}),l}case"heatHaze":{const l=a(()=>Et("heat"));return Bt(l,{t:i,mix:s,b:[n.strength*c,n.scale,n.speed,n.bottom]}),l}case"filmBurn":{const l=a(()=>Et("burn"));return Bt(l,{t:i*n.speed,mix:s,bass:this.features?.bass??0,b:[0,n.intensity,n.scale,n.edge],c1:n.color,c2:n.color2}),l}case"pixelSort":{const l=a(()=>Et("sort"));return Bt(l,{t:i,mix:s,b:[n.length*c,n.threshold,n.angle*Math.PI/180,n.amount]}),l}case"thermal":{const l=a(()=>Et("thermal"));return Bt(l,{t:i,mix:s,bass:this.features?.bass??0,b:[n.contrast,n.shift,0,n.react]}),l}case"edgeGlow":{const l=a(()=>Et("edges"));return Bt(l,{t:i,mix:s,bass:this.features?.bass??0,b:[n.gain,n.threshold,n.width*c,n.dim],c1:n.color,c2:n.color2}),l}case"mirrorFx":{const l=a(()=>Et("mirror"));return Bt(l,{t:i,mix:s,b:[Number(n.mode),0,0,0]}),l}case"sceneWipe":{const l=this.filter(e+"/"+n.name,()=>yn(n.name));if(!l)return null;const h=this.curClip,d=Math.max(.01,h.end-h.start),u=K((i-h.start)/d),f=K(n.hold,0,.8)/2,p=x=>lt(n.ease,K(x)),b=Q(n.color),m=[(b>>16&255)/255,(b>>8&255)/255,(b&255)/255,1];return u<.5-f?fe(l,{progress:p(u/(.5-f)),mode:1,color:m}):u<=.5+f?fe(l,{progress:1,mode:1,color:m}):fe(l,{progress:p((u-.5-f)/(.5-f)),mode:2,color:m}),l}case"bloom":{const l=a(()=>new Fe({quality:4}));return l.threshold=n.threshold,l.bloomScale=n.scale*s,l.brightness=Y(1,n.brightness,s),l.blur=n.blur,l}case"zoomBlur":{const l=a(()=>new nr);return l.strength=n.strength*s,l.center={x:n.cx*c,y:n.cy*c},l.innerRadius=n.inner*c,l}case"motionBlur":{const l=a(()=>new rr({kernelSize:15}));return l.velocity={x:n.vx*s*c,y:n.vy*s*c},l}case"colorGrade":{const l=a(()=>new ge);return l.brightness=Y(1,n.brightness,s),l.contrast=Y(1,n.contrast,s),l.saturation=Y(1,n.saturation,s),l.gamma=Y(1,n.gamma,s),l.red=Y(1,n.red,s),l.green=Y(1,n.green,s),l.blue=Y(1,n.blue,s),l}case"hue":{const l=a(()=>new tr);let h=n.hue+n.spin*i;return h=((h+180)%360+360)%360-180,l.hue=h*s,l.saturation=n.saturation*s,l.lightness=n.lightness*s,l}case"tint":{const l=a(()=>new Ro);return l.color=Q(n.color),l.alpha=n.alpha*s,l}case"mono":{const l=a(()=>new ge);return l.saturation=1-n.amount*s,l}case"invert":{const l=a(()=>{const h=new $e;return h.negative(!1),h});return l.alpha=K(n.amount*s),l}case"sepia":{const l=a(()=>{const h=new $e;return h.sepia(!1),h});return l.alpha=K(n.amount*s),l}case"blur":{const l=a(()=>new nt({strength:1,quality:4}));return l.strength=Math.max(.01,n.strength*s*c),l}case"tiltShift":{const l=a(()=>new ai);return l.blur=n.blur*s*c,l.gradientBlur=n.gradient*c,l}case"halftone":{if(s<.5)return null;const l=a(()=>new ds);return l.scale=n.scale,l.angle=n.angle,l.grayscale=n.gray,l}case"crt":{const l=a(()=>new fs);return l.curvature=n.curvature*s,l.lineWidth=n.lineWidth,l.lineContrast=n.lineContrast*s,l.noise=n.noise*s,l.vignetting=n.vignetting*s,l.time=i*2,l.seed=Jt(Math.floor(i*30)),l}case"oldFilm":{const l=a(()=>new hs);return l.sepia=n.sepia*s,l.noise=n.noise*s,l.scratch=n.scratch*s,l.vignetting=n.vignetting*s,l.seed=Jt(Math.floor(i*24)),l}case"crossHatch":return s>=.5?a(()=>new No):null;case"ascii":{if(s<.5)return null;const l=a(()=>new To);return l.size=n.size,l}case"chromatic":{const l=a(()=>new we),h=n.amount*s*c,d=n.angle*Math.PI/180;return l.red={x:h*Math.cos(d),y:h*Math.sin(d)},l.green={x:0,y:0},l.blue={x:-h*Math.cos(d),y:-h*Math.sin(d)},l}case"glitch":{const l=a(()=>new er({slices:10,fillMode:2,average:!1})),h=Math.floor(i*n.rate),d=h+"/"+n.slices;if(l.slices!==n.slices&&(l.slices=n.slices),l.__key!==d){const f=Math.random;Math.random=sa(h*977+n.slices*31+7);try{l.refresh()}finally{Math.random=f}l.__key=d}l.offset=n.offset*s*c,l.direction=n.direction,l.seed=Jt(h);const u=n.rgb*s*c;return l.red={x:u,y:0},l.green={x:0,y:0},l.blue={x:-u,y:0},l}case"pixelate":{const l=a(()=>new us(1)),h=Math.max(1,Math.round(Y(1,n.size,s)*c));return l.size=h,h>1?l:null}case"shockwave":{const l=a(()=>new Ze);return l.center={x:n.cx*c,y:n.cy*c},l.amplitude=n.amplitude*s,l.wavelength=n.wavelength*c,l.speed=n.speed*c,l.brightness=Y(1,n.brightness,s),l.radius=-1,l.time=o,l}case"twist":{const l=a(()=>new fi);return l.offset={x:n.cx*c,y:n.cy*c},l.radius=n.radius*c,l.angle=n.angle*s,l}case"bulge":{const l=a(()=>new Oo);return l.center={x:n.cx/1920,y:n.cy/1080},l.radius=n.radius*c,l.strength=n.strength*s,l}case"reflection":{const l=a(()=>new Xo);return l.boundary=n.boundary,l.amplitude={x:n.amplitude*s,y:n.amplitude*s},l.waveLength={x:n.wavelength,y:n.wavelength*1.5},l.time=i,l.alpha={x:1,y:1},l}}return null}overlay(t,e,n,s,i,o,c,a,l){switch(t){case"flash":{const h=this.node(e,()=>new H);return h.clear().rect(-10,-10,1940,1100).fill({color:Q(n.color),alpha:K(n.intensity*s)}),h.blendMode=n.blend==="normal"?"normal":n.blend,h}case"strobe":{const h=this.node(e,()=>new H),d=60/(this.ctx.bpm||120)/Number(n.rate||1),u=((i-(this.ctx.beatOffset||0))/d%1+1)%1;return h.clear(),u<n.duty&&h.rect(-10,-10,1940,1100).fill({color:Q(n.color),alpha:K(n.intensity*s)}),h.blendMode="add",h}case"fade":{const h=this.node(e,()=>new H);return h.clear().rect(-10,-10,1940,1100).fill({color:Q(n.color),alpha:K(n.amount*s)}),h}case"cinemaBars":{const h=this.node(e,()=>new H);h.clear();const d={color:Q(n.color),alpha:n.opacity};if(n.mode==="sides"){const u=n.height*1920;h.rect(-u+u*s-2,-10,u+2,1100).fill(d).rect(1920-u*s,-10,u+2,1100).fill(d)}else{const u=n.height*1080;n.mode!=="bottom"&&h.rect(-10,-u+u*s-2,1940,u+2).fill(d),n.mode!=="top"&&h.rect(-10,1080-u*s,1940,u+2).fill(d)}return h}case"iris":{const h=this.node(e,()=>{const p=new j;return p.g=new H,p.ring=new H,p.blur=new nt({strength:1,quality:3}),p.addChild(p.g,p.ring),p}),d=Math.max(Math.hypot(n.cx,n.cy),Math.hypot(1920-n.cx,n.cy),Math.hypot(n.cx,1080-n.cy),Math.hypot(1920-n.cx,1080-n.cy))+n.feather*2+40;let u=Math.max(0,n.radius),f=1;if(n.reveal==="radius"?u=n.invert?n.radius*s:Y(d,n.radius,s):n.reveal==="fade"&&(f=s),h.g.clear(),n.invert)u>.5&&h.g.circle(n.cx,n.cy,u).fill({color:Q(n.color)});else if(u<d){const p=d*2+200;h.g.circle(n.cx,n.cy,u+p/2).stroke({width:p,color:Q(n.color)})}return h.g.filters=n.feather>0?[h.blur]:null,h.blur.strength=n.feather/2,h.ring.clear(),n.ring>0&&u>1&&u<d&&h.ring.circle(n.cx,n.cy,u).stroke({width:n.ring,color:Q(n.ringColor),alpha:n.reveal==="radius"?1:f}),h.alpha=K(f*(n.opacity??1)),h}case"vignette":{const h="vig/"+n.color+"/"+n.size.toFixed(2)+"/"+n.softness.toFixed(2),d=this.node(e,()=>new q);return d.texture=this.generated(h,()=>pe(480,270,(u,f,p)=>{const b=Math.max(1,f*.6*n.size),m=b+f*.9*n.softness,x=u.createRadialGradient(f/2,p/2,b*(1-n.softness*.5),f/2,p/2,m),g=n.color;x.addColorStop(0,g+"00"),x.addColorStop(1,g+"ff"),u.fillStyle=x,u.fillRect(0,0,f,p)})),d.width=1920,d.height=1080,d.alpha=K(n.amount*s),d}case"lightLeak":{const h=this.node(e,()=>{const u=new j;u.a=new q(this.softDot),u.b=new q(this.softDot);for(const f of[u.a,u.b])f.anchor.set(.5),f.blendMode="screen",u.addChild(f);return u}),d=n.speed;return h.a.tint=Q(n.color),h.b.tint=Q(n.color2),h.a.position.set(960+Math.sin(i*d*.7)*900,300+Math.cos(i*d*.5)*260),h.b.position.set(960+Math.cos(i*d*.6+1)*800,780+Math.sin(i*d*.8)*240),h.a.width=h.a.height=1500*n.size,h.b.width=h.b.height=1200*n.size,h.alpha=K(n.intensity*s*(.8+.2*Math.sin(i*d*2.3))),h}case"spectrum":return this.spectrum(e,n,s,i,c);case"waveform":return this.waveform(e,n,s,i,o,c);case"sparks":return qr(this,e,n,s,i,{...this.ctx,bass:a?.bass},o.clip,this.coverCenter());case"embersPro":return Ln(this,e,n,s,i,{bass:a?.bass});case"risingSparks":return ta(this,e,n,s,i,{bass:a?.bass},this.coverCenter());case"smokePro":return Ki(this,e,n,s,i);case"firePro":return Yi(this,e,n,s,i,{bass:a?.bass});case"lightning":return ji(this,e,n,s,i,this.ctx??{},o.clip,this.coverCenter());case"lensFlare":return Xi(this,e,n,s,i,{bass:a?.bass});case"glints":return Qi(this,e,n,s,i,{bass:a?.bass},this.coverCenter());case"aura":return Ji(this,e,n,s,i,{bass:a?.bass,kickEnv:a?.kick},this.coverCenter());case"impact":return Zi(this,e,n,s,i,this.ctx??{},o.clip,this.coverCenter());case"windowLight":return Pi(this,e,n,s,i);case"particles":return this.particles(e,n,s,i,a);case"text":{const h=this.node(e,()=>{const p=new j;return p.txt=new qt({text:"",style:{}}),p.txt.anchor.set(.5),p.glow=new On({distance:20,outerStrength:2,quality:.2}),p.blur=new nt({strength:0,quality:3}),p.addChild(p.txt),p}),d=[n.text,n.font,n.size,n.color,n.spacing,n.stroke,n.strokeColor].join("|"),u=n.anim==="track"?n.spacing+(1-s)*40:n.spacing;h.sig!==d+u.toFixed(1)&&(h.sig=d+u.toFixed(1),h.txt.text=n.text||" ",h.txt.style={fontFamily:n.font+", Arial, sans-serif",fontSize:n.size,fontWeight:"900",fill:Q(n.color),letterSpacing:u,stroke:n.stroke>0?{color:Q(n.strokeColor),width:n.stroke}:void 0,align:"center"}),h.position.set(n.x,n.y+(n.anim==="up"?(1-s)*70:0)),h.scale.set(n.anim==="scale"?.6+.4*s:1),h.alpha=n.anim==="track"||n.anim==="blur"||n.anim==="fade"||n.anim==="up"||n.anim==="scale"?s:1;const f=[];return n.glow>0&&(h.glow.color=Q(n.color),h.glow.outerStrength=n.glow*2,f.push(h.glow)),n.anim==="blur"&&s<1&&(h.blur.strength=(1-s)*24,f.push(h.blur)),h.txt.filters=f.length?f:null,h}case"image":{const h=this.texture(n.image,l);if(!h)return null;const d=this.node(e,()=>{const u=new j;return u.s=new q,u.s.anchor.set(.5),u.glow=new On({distance:24,outerStrength:2,quality:.2,color:16777215}),u.addChild(u.s),u});return d.s.texture=h,d.position.set(n.x,n.y),d.s.scale.set(n.scale*(1920/Math.max(h.width,h.height))*.5),d.rotation=n.rotate*Math.PI/180,d.alpha=K(n.opacity*s),d.s.blendMode=n.blend,d.s.filters=n.glow>0?[d.glow]:null,d.glow.outerStrength=n.glow*2,d}}return null}spectrum(t,e,n,s,i){const o=this.node(t,()=>new H);if(o.clear(),!i?.spectrum?.length)return o;const c=i.hz||60,a=i.spectrum.length,l=Math.min(a-1,Math.max(0,Math.floor(s*c))),h=Math.min(61,i.spectrum[0].length),d=Math.max(.001,e.smooth*.22),u=Math.min(18,Math.round(e.smooth*18)),f=M=>{let w=0;for(let k=0;k<=u&&l-k>=0;k++)w=Math.max(w,i.spectrum[l-k][M]*Math.exp(-k/c/d));return w},p=Math.round(e.count),b=1920*e.width,m=(1920-b)/2,x=b/p,g=Math.max(1,x*(1-e.gap)),S=Q(e.color),v=Q(e.color2),y=new Array(p);for(let M=0;M<p;M++){let w=(M+.5)/p;e.symmetric&&(w=Math.abs(w*2-1));const k=Math.pow(w,1.35)*(h-1),C=Math.floor(k),T=Y(f(C),f(Math.min(h-1,C+1)),k-C);y[M]=Math.pow(K(T*1.7*Y(e.low,e.high,w)+(this.features?.bassSweep?.length?hn(this.features.bassSweep,(M+.5)/p):0)),1.1)*e.height*n}const _=e.position==="both"?["bottom","top"]:[e.position];for(const M of _){const w=M==="bottom"?1080-e.offset:M==="top"?e.offset:540,k=M==="top"?1:-1;if(e.style==="line"||e.style==="fill"){const C=y.map((T,F)=>[m+(F+.5)*x,w+k*T]);if(M==="center")for(const T of C)T[1]=540-Math.abs(T[1]-540);o.moveTo(m,w);for(let T=0;T<C.length;T++){const F=C[T],I=C[T+1]??F;o.quadraticCurveTo(F[0],F[1],(F[0]+I[0])/2,(F[1]+I[1])/2)}if(o.lineTo(m+b,w),e.style==="fill"){if(M==="center")for(let T=C.length-1;T>=0;T--)o.lineTo(C[T][0],1080-C[T][1]);o.closePath().fill({color:S,alpha:e.opacity*.85})}else o.stroke({width:4,color:S,alpha:e.opacity,cap:"round",join:"round"});continue}for(let C=0;C<p;C++){const T=Math.max(e.style==="dots"?0:2,y[C]),F=m+C*x+(x-g)/2,I=Ee(S,v,C/Math.max(1,p-1));if(e.style==="dots"){o.circle(F+g/2,w+k*T,Math.max(2,g/2)).fill({color:I,alpha:e.opacity});continue}let z=k<0?w-T:w,O=T;(M==="center"||e.style==="mirror")&&(z=w-T,O=T*2,M!=="center"&&e.style==="mirror"&&(z=w-T,O=T*2)),e.round?o.roundRect(F,z,g,O,Math.min(g/2,O/2)).fill({color:I,alpha:e.opacity}):o.rect(F,z,g,O).fill({color:I,alpha:e.opacity})}}return o}waveform(t,e,n,s,i,o){const c=this.node(t,()=>{const M=new j;return M.g=new H,M.glow=new nt({strength:6,quality:2}),M.gl=new H,M.gl.filters=[M.glow],M.gl.blendMode="add",M.addChild(M.gl,M.g),M}),a=c.g,l=c.gl;a.clear(),l.clear();const h=o?.wavePeaks??(o?.rms?{rate:o.hz||60,data:o.rms}:null);if(!h)return c;const d=Math.max(1,e.bar+e.gap),u=Math.max(4,Math.floor(e.width/d)),f=e.x-e.width/2,p=e.height/2,b=e.mode==="static"?Math.max(.1,i.clip.end-i.clip.start):e.window,m=e.mode==="static"?i.clip.start:s-b*e.playhead,x=Math.max(1,Math.round(e.smooth*12)),g=M=>{const w=Math.floor(M*h.rate);if(w<0||w>=h.data.length)return 0;let k=0,C=0;for(let T=-x;T<=x;T++){const F=w+T;F>=0&&F<h.data.length&&(k+=h.data[F],C++)}return Math.min(1,k/C*e.gain)},S=Q(e.color),v=Q(e.color2),y=n,_=[];for(let M=0;M<u;M++){const w=m+(M+.5)/u*b,k=g(w)*y,C=f+M*d,F=w<=s?v:S;if(e.style==="line"||e.style==="fill"){_.push([C+e.bar/2,k,F]);continue}const I=Math.max(e.style==="dots"?0:1.5,k*p*(e.style==="bars"?2:1));if(e.style==="dots"){a.circle(C+e.bar/2,e.y-I,e.bar/2+.5).fill({color:F,alpha:e.opacity});continue}const z=e.style==="bars"?e.y+p-I:e.y-I,O=e.style==="bars"?I:I*2;e.round&&e.bar>2?a.roundRect(C,z,e.bar,O,Math.min(e.bar/2,O/2)).fill({color:F,alpha:e.opacity}):a.rect(C,z,e.bar,O).fill({color:F,alpha:e.opacity})}if(_.length){const M=f+e.width*(e.mode==="static"?(s-m)/b:e.playhead);for(const[w,k]of[[v,!0],[S,!1]]){const C=_.filter(T=>k?T[0]<=M:T[0]>=M);if(!(C.length<2))if(e.style==="fill"){a.moveTo(C[0][0],e.y);for(const T of C)a.lineTo(T[0],e.y-T[1]*p);for(let T=C.length-1;T>=0;T--)a.lineTo(C[T][0],e.y+C[T][1]*p);a.closePath().fill({color:w,alpha:e.opacity})}else{a.moveTo(C[0][0],e.y-C[0][1]*p);for(const T of C)a.lineTo(T[0],e.y-T[1]*p);a.stroke({width:Math.max(1,e.bar*.6),color:w,alpha:e.opacity,join:"round",cap:"round"})}}}if(e.showLine){const M=f+e.width*(e.mode==="static"?K((s-m)/b):e.playhead);a.rect(M-1.5,e.y-p-14,3,p*2+28).fill({color:Q(e.lineColor),alpha:Math.min(1,e.opacity+.35)*y})}return l.visible=e.glow>0,l.visible&&(l.context=a.context),c.glow.strength=4+e.glow*6,l.alpha=K(e.glow*.6),c}particles(t,e,n,s,i){if(e.kind==="embers")return Ln(this,t,{area:"bottom",amount:e.amount,speed:e.speed,height:e.spread,turb:1,wind:e.wind,size:e.size,colorHot:"#fff6d8",color:e.color,color2:e.color2,intensity:1,glow:e.glow*.8,react:e.react,seed:e.seed},n,s,{bass:i?.bass});const o=this.node(t,()=>{const x=new H;return x.blendMode="add",x});o.clear();const c=Math.round(e.amount),a=e.kind,l=Q(e.color),h=Q(e.color2),d=e.seed*1e3,u=(i?.bass??0)*e.react,f=e.speed,p=e.size,b=e.wind,m=e.glow;for(let x=0;x<c;x++){const g=w=>Jt(d+x*17.13+w*3.71),S=Ee(l,h,g(1));let v,y,_,M;if(a==="embers"){const w=(3.2+g(2)*3.8)/f,k=(s+g(3)*w)%w,C=k/w;v=g(4)*2100-90+Math.sin(s*(.6+g(5))+g(6)*6.3)*40*e.spread+b*C*420,y=1120-C*(1260*e.spread),_=(2+g(7)*3.6)*p*(1-C*.55)*(1+u*.35),M=Math.sin(Math.PI*C)*(.55+.45*Math.sin(s*(9+g(8)*14)+x))*(.75+u*.3)}else if(a==="snow"){const w=(9+g(2)*8)/f,k=(s+g(3)*w)%w/w;v=g(4)*2100-90+Math.sin(s*(.4+g(5)*.6)+g(6)*6.3)*50+b*k*600,y=-40+k*1180,_=(1.5+g(7)*3.2)*p,M=.55+.45*g(8)}else if(a==="dust")v=((g(4)*2e3+s*(8+g(5)*20)*f*(1+b))%2e3+2e3)%2e3-40,y=((g(6)*1160-s*(4+g(7)*10)*f)%1160+1160)%1160-40,_=(.6+g(8)*1.6)*p,M=(.15+.35*g(9))*(.6+.4*Math.sin(s*2+x));else if(a==="sparkle"){v=g(4)*1920,y=g(6)*1080;const w=Math.pow(Math.max(0,Math.sin(s*(1.2+g(5)*2.5)*f+g(7)*6.3)),10);_=(3+g(8)*7)*p*(1+u*.4),M=w,M>.02&&o.moveTo(v-_*2,y).lineTo(v+_*2,y).moveTo(v,y-_*2).lineTo(v,y+_*2).stroke({width:Math.max(1,_*.25),color:S,alpha:M*n})}else if(a==="bokeh"){v=((g(4)*2200+s*(6+g(5)*12)*f+b*s*20)%2200+2200)%2200-140,y=g(6)*1080+Math.sin(s*.3*f+g(7)*6)*60,_=(30+g(8)*80)*p*(1+u*.25),M=(.08+.14*g(9))*(.7+.3*Math.sin(s*.8+x)),o.circle(v,y,_).fill({color:S,alpha:M*n});continue}else if(a==="rain"){const w=(.7+g(2)*.5)/f,k=(s+g(3)*w)%w/w;v=g(4)*2200-140+b*k*300,y=-60+k*1220,_=p;const C=(28+g(5)*30)*p;o.moveTo(v,y).lineTo(v-b*12,y-C).stroke({width:1.2*_,color:S,alpha:(.25+.35*g(6))*n});continue}else if(a==="stars"){const w=(2.2+g(2)*2)/f,k=(s+g(3)*w)%w/w,C=g(4)*Math.PI*2,T=Math.pow(k,2.2)*1300*e.spread;v=960+Math.cos(C)*T,y=540+Math.sin(C)*T,_=(.6+k*2.4)*p;const F=T*.12*(1+u);o.moveTo(v,y).lineTo(v-Math.cos(C)*F,y-Math.sin(C)*F).stroke({width:_,color:S,alpha:k*n});continue}a!=="sparkle"&&(M<=.01||(m>0&&o.circle(v,y,_*(2.6+m)).fill({color:S,alpha:K(M*.18*m*n)}),o.circle(v,y,_).fill({color:S,alpha:K(M*n)})))}return o}logoIntro(t,e,n){const{clip:s,params:i}=t,o=s.end-s.start,c=t.local,a=Math.max(0,c-(i.delay??0)),l=Math.max(.001,s.in.dur),h=Math.max(.001,s.out.dur),d=o-s.out.dur-(i.delay??0),u=s.in.dur?lt(s.in.ease,a/l):1,f=a>=d?lt(s.out.ease,(a-d)/h):0,p=a>=d?K((a-d)/(h*i.clear)):0,b=lt("power3.inOut",p),m=s.start>.05?lt("power2.out",K(a/.25)):1,x=this.texture(i.logo,n),g=this.node(s.id,()=>{const v=new j;v.glowS=new q,v.logo=new q,v.mask2=new q,v.band=new q(this.bandTex);for(const y of[v.glowS,v.logo,v.mask2])y.anchor.set(.5);return v.band.anchor.set(.5),v.band.blendMode="add",v.glowS.blendMode="add",v.glowBlur=new nt({strength:22,quality:4}),v.glowS.filters=[v.glowBlur],v.blur=new nt({strength:0,quality:4}),v.rgb=new we,v.sweep=new j,v.sweep.addChild(v.band),v.sweep.mask=v.mask2,v.addChild(v.glowS,v.logo,v.mask2,v.sweep),v});if(x){for(const O of[g.glowS,g.logo,g.mask2])O.texture=x;const v=i.size/Math.max(1,x.width),y=K((a-l)/Math.max(.01,d-l)),_=v*(1+.1*(1-u))*(1+i.drift*y)*(1+i.exitScale*f),M=K(u*(1-f));g.position.set(i.x,i.y);for(const O of[g.glowS,g.logo,g.mask2])O.scale.set(_);g.logo.alpha=M,g.glowS.alpha=K(M*i.glow*.55),g.mask2.alpha=1;const w=i.focus*(1-u)+i.exitBlur*f;g.blur.strength=Math.max(.01,w);const k=i.glitch*10*Math.exp(-a/.22)*(a<l*1.6?1:0),C=Jt(Math.floor(a*40))>.5?1:-.6;g.rgb.red={x:k*C,y:0},g.rgb.blue={x:-k*C,y:k*.2};const T=[];w>.05&&T.push(g.blur),k>.05&&T.push(g.rgb),g.logo.filters=T.length?T:null;const F=K((a-i.sweepAt)/.8),I=x.width*_,z=x.height*_;g.sweep.visible=i.sweep&&F>0&&F<1&&M>.02,g.sweep.visible&&(g.band.width=I*.42,g.band.height=Math.hypot(I,z)*1.3,g.band.rotation=i.sweepAngle*Math.PI/180,g.band.x=Y(-I*.8,I*.8,lt("power2.inOut",F)),g.band.alpha=.95*M),g.visible=M>.001,g.visible&&e.push(g)}const S=i.fadeIn>0?1-lt("power1.out",K(c/i.fadeIn)):0;return{blur:i.blur*(1-b)*m,dim:Math.max(i.dim*(1-b)*m,S)}}destroy(){for(const t of this.pool.values())t.destroy({children:!0});for(const t of this.filters.values())t.destroy();for(const t of this.gen.values())t.destroy(!0);for(const t of this.textures.values())t!==this.scene.texture&&t.destroy(!1);this.bandTex.destroy(!0),this.softDot.destroy(!0)}}const pt=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),Re=r=>{const t=Math.sin(r*127.13+43.2)*43758.5453;return t-Math.floor(t)},ae=740;let $t={key:"",text:"",size:32},De=null;function ia(r,t){const e=(i=>(De??=new OffscreenCanvas(8,8).getContext("2d"),De.font="700 32px "+be,De.measureText(i).width));if(e(r)<=ae)return{text:r,size:32};const n=ns(r,ae,e,2,{slack:1.25});if(n.length===2){const i=Math.max(...n.map(e));return{text:n.join(`
`),size:Math.max(22,Math.round(32*Math.min(.9,ae/i)))}}const s=Math.max(22,Math.floor(32*ae/e(r)));return{text:s>22?r:rs(r,ae*32/22,e),size:s}}const be='Pretendard, "Yu Gothic UI", Meiryo, "Malgun Gothic", "Apple SD Gothic Neo", Arial, sans-serif',aa={light:"",panel:"#000000",panelAlpha:.42,strip:"",stripAlpha:.34,text:"#ffffff",textDim:"#ffffff",textStroke:"#000000",ridge:"#060606",shadow:"#000000",shadowAlpha:.35,border:"#000000",borderAlpha:0,shade:"#000000",shadeAlpha:.2,bgTint:"#ffffff",dust:"#ffffff",vignette:"#000000",vignetteAlpha:.42,sweep:""},la={kickShake:1,kickFlash:1,bgZoom:1.7,bgPunch:1,sway:1,combHeight:1,specks:1,titleShow:!0,artistShow:!0,lineSize:1,linePitch:1,scrollTime:.18};function ca(r){const t={};t.layer=new j,r.fxBack.parent.addChildAt(t.layer,r.fxBack.parent.getChildIndex(r.fxBack)),t.specks=[];for(let e=0;e<90;e++){const n=new q(r.fx.softDot);n.anchor.set(.5),n.blendMode="add",t.layer.addChild(n),t.specks.push(n)}t.flash=new q(r.fx.softDot),t.flash.anchor.set(.5),t.flash.blendMode="screen",t.flash.tint=16777215,r.back.addChild(t.flash),t.motion=new rr({velocity:{x:0,y:0},kernelSize:15}),t.title=new qt({text:"",style:{fontFamily:be,fontSize:32,fontWeight:"700",fill:16777215,dropShadow:{color:16742973,alpha:.85,blur:9,distance:0}},resolution:2}),t.title.anchor.set(0,.5),r.panel.addChild(t.title),t.artist=new qt({text:"",style:{fontFamily:be,fontSize:30,fontWeight:"500",fill:16777215},resolution:2}),t.artist.anchor.set(.5),r.lines.addChild(t.artist),t.lines=[];for(let e=0;e<17;e++){const n=new qt({text:"",style:{fontFamily:be,fontSize:31,fontWeight:"500",fill:16777215,align:"center",lineHeight:55,dropShadow:{color:0,alpha:.55,blur:3,distance:1,angle:Math.PI/2}},resolution:2});n.anchor.set(.5,0),r.lines.addChild(n),t.lines.push(n)}return r.ikxe=t,t}function ua(r,t){let e=0,n=r.length;for(;e<n;){const s=e+n>>1;r[s].t<=t?e=s+1:n=s}return e-1}const Ht=r=>r?String(r.text||" ").split(`
`).length:1;function ha(r,t,e,n,s,i,o){const c=t.hz||60,a=t.spectrum.length,l=pt(Math.floor(e*c),0,a-1),h=Math.min(58,t.spectrum[0].length),d=m=>{let x=0;for(let g=0;g<=7&&l-g>=0;g++)x=Math.max(x,t.spectrum[l-g][m]*Math.exp(-g/(c*.1)));return x},u=150,f=750/u,p=2.1,b=i.combHeight;r.rect(-378,-378,756,756);for(let m=0;m<4;m++){const x=new Float32Array(u);for(let S=0;S<u;S++){const y=((S+.5)/u*.85+m*.29)%1,_=Math.floor(Math.pow(y,1.6)*(h-1));x[S]=d(_)}const g=new Float32Array(u);for(let S=0;S<u;S++){let v=0,y=0;for(let _=-7;_<=7;_++){const M=S+_;if(M<0||M>=u)continue;const w=Math.exp(-(_*_)/18);v+=x[M]*w,y+=w}g[S]=v/y}for(let S=0;S<u;S++){const v=(S+.5)/u,y=Math.pow(Math.sin(Math.PI*v),.35),_=.55+.45*Math.sin(v*Math.PI*2*(1+m*.5)+m*1.7+e*.4),M=n.bassSweep?.length?hn(n.bassSweep,m===0||m===1?v:1-v)*80:0,w=(3+y*(Math.pow(g[S],1.35)*70*_+n.bass*14*_+s*42*_+M))*b,k=-375+S*f+(f-p)/2;m===0?r.rect(k,-378-w,p,w):m===1?r.rect(378,k,w,p):m===2?r.rect(-k-p,378,p,w):r.rect(-378-w,-k-p,w,p)}}r.fill({color:o})}function fa(r,t,e,n,s,i,o,c){const a=r.ikxe??ca(r),l={...la,...e.ikxe??{}},h=o.reduced?.15:1,d=i.kick??[],u=ua(d,t-(o.syncOffset||0)/1e3),f=u>=0?d[u]:null,p=f?t-(o.syncOffset||0)/1e3-f.t:9,b=f?pt((f.strength??.8)*1.15,.35,1):0,m=u%2?1:-1,x=pt(p/.045),g=p<1.2?b*x*Math.exp(-p/.17):0,S=p<1?b*pt(p/.025)*Math.exp(-p/.11)*Math.cos(2*Math.PI*6.5*p):0;r.world.position.set(730,535),r.world.rotation=0,r.world.scale.set(1);const v=2100*l.bgZoom*(1+.055*l.bgPunch*g*h);Ae(r.background,v),r.background.x=960+Math.sin(t*.09)*30*h+m*22*l.bgPunch*g*h,r.background.y=560+Math.sin(t*.12)*20*h,r.background.rotation=0,r.background.tint=16777215,r.shade.alpha=r.shadeAlpha??.2;const y=pt(g*l.kickFlash);r.baseAdjust={brightness:.78+1.15*y,saturation:1-.38*y,contrast:1+.1*y,gamma:1+.35*y},a.flash.position.set(960,540),a.flash.width=3400,a.flash.height=2400,a.flash.alpha=.55*y,r.light.alpha=0;const M=((1.3+1.6*Math.sin(t*.7)+.7*Math.sin(t*1.9+1))*l.sway+m*6*S*l.kickShake)*Math.PI/180*h;r.artGroup.rotation=M,r.artGroup.scale.set(1+.015*y*l.kickShake),r.artGroup.x=490+Math.sin(t*.53)*7*l.sway*h+m*16*S*l.kickShake*h,r.artGroup.y=540+Math.sin(t*.41+2)*7*l.sway*h-6*Math.abs(S)*l.kickShake*h;const w=m*6*l.kickShake*b*Math.exp(-p/.11)*(-2*Math.PI*6.5*Math.sin(2*Math.PI*6.5*p))*Math.PI/180,k=Math.abs(w)*.016*380*h;k>.6&&p<.5&&!o.reduced?(a.motion.velocity={x:k*Math.cos(M),y:k*Math.sin(M)*.4},r.coverBase=[a.motion]):r.coverBase=null,r.bloom.bloomScale=.06*o.glow,r.bloom.brightness=1,r.smear.enabled=!1,r.rgb.red={x:0,y:0},r.rgb.blue={x:0,y:0},r.bars.clear(),r.bars.visible=o.spectrum,o.spectrum&&ha(r.bars,n,t,s,g,l,parseInt(r.pal.ridge.slice(1),16));const C=o.particles===!1?0:l.specks;a.layer.visible=C>0,C>0&&a.specks.forEach((N,P)=>{const L=.25+Re(P+3)*.75;N.x=(Re(P+11)*2100+t*(6+L*16)*h)%2100-90,N.y=(Re(P+29)*1240+t*(10+L*22)*h)%1240-80;const st=(3+L*L*16)*(1+.35*y);N.width=N.height=st,N.alpha=pt((.18+.5*L)*(.65+.35*Math.sin(t*1.7+P*2.1))*C),N.tint=parseInt(r.pal.dust.slice(1),16)}),r.dust.clear();const T=t-(e.lyricOffset||0)/1e3,F=e.lyrics;let I=-1;{let N=0,P=F.length-1;for(;N<=P;){const L=N+P>>1;F[L].t<=T?(I=L,N=L+1):P=L-1}}let z=Math.max(0,I);if(I>=0&&F[I+1]&&o.animateLyrics!==!1){const N=F[I+1],P=N.style,L=Math.min(P?.scroll??l.scrollTime,(N.t-F[I].t)*.7);z=I+lt(P?.ease??"power3.inOut",pt((T-N.t+L)/Math.max(.001,L)))}else I<0&&(z=0);const O=55*l.linePitch,D=31*o.text*l.lineSize,R=Math.floor(z),G=z-R,A=N=>{let P=0;if(N>=R)for(let L=R;L<N;L++)P+=Ht(F[L]);else for(let L=N;L<R;L++)P-=Ht(F[L]);return P},E=F[R],B=Ht(E),V=G*B+(Ht(E)-1)/2*(1-G)+(Ht(F[R+1])-1)/2*G,$=Math.max(1,Math.round(B*(1-G)+Ht(F[R+1])*G));r.strip.clear().rect(1026,540-$*O/2-8,764,$*O+16).fill({color:r.stripColor,alpha:r.pal.stripAlpha+s.mids*.03});for(let N=0;N<a.lines.length;N++){const P=R+N-7,L=a.lines[N],st=F[P];if(L.visible=!!st,!st)continue;const Ut=A(P)-V,it=540+(Ut-.5)*O,Mt=Ht(st),Ie=Ut+(Mt-1)/2;L.text!==full(st)&&(L.text=full(st));const It=st.style,jt=pt(1-Math.abs(P-z));L.style.fontSize=Math.round(D*(It?.size??1)),L.style.lineHeight=O,L.style.fontWeight=jt>.5||It?.bold?"700":"500",L.style.letterSpacing=It?.spacing??0,L.position.set(1408,it);const ct=Math.min(1,720/Math.max(1,L.width/L.scale.x));L.scale.set(ct);const Ot=Math.abs(Ie);L.alpha=pt(1.05-Math.max(0,Ot-2.2)*.16)*pt((7.3-Ot)/1.2),L.tint=It?.color?parseInt(It.color.slice(1),16):jt>.5?r.textTint:r.dimTint}const J=e.metadata?.displayTitle??e.metadata?.title??"";a.title.visible=l.titleShow&&!!J,$t.key!==J&&($t={key:J,...ia(J)}),a.title.text!==$t.text&&(a.title.text=$t.text),a.title.style.fontSize!==$t.size&&(a.title.style.fontSize=$t.size,a.title.style.lineHeight=Math.round($t.size*1.12)),a.title.position.set(1031,128),a.title.style.dropShadow.color=r.coverAccent??16742973;const rt=e.metadata?.artist??"";if(a.artist.visible=l.artistShow&&!!rt&&!!F.length,a.artist.visible){a.artist.text!==rt&&(a.artist.text=rt);const N=A(0)-V-4;a.artist.position.set(1408,540+N*O),a.artist.alpha=pt(.55*pt((7-Math.abs(N))/1.2)),a.artist.style.fontSize=Math.round(D*.97)}return r.sweep.clear(),{active:I,position:z}}const Ct=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),en=r=>+(+r).toFixed(4),ft=Number.isFinite;function qn(r){return String(r??"").normalize("NFC").replace(/\\n/g,`
`).replace(/\t/g," ").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,"").split(`
`).map(t=>t.replace(/\s+/g," ").trim()).filter(Boolean).slice(0,3).join(`
`)}function da(r){if(!r||typeof r!="object")return;const t={};return ft(r.scroll)&&(t.scroll=Ct(r.scroll,.02,3)),typeof r.ease=="string"&&(t.ease=Cs(r.ease,"power3.inOut")),ft(r.size)&&(t.size=Ct(r.size,.4,2.5)),/^#[0-9a-f]{6}$/i.test(r.color)&&(t.color=r.color.toLowerCase()),r.bold===!0&&(t.bold=!0),ft(r.spacing)&&(t.spacing=Ct(r.spacing,-10,40)),["words","stutter"].includes(r.reveal)&&(t.reveal=r.reveal),Object.keys(t).length?t:void 0}function pa(r,t,e,n){if(!Array.isArray(r))return;const s=ne(t).length,i=r.filter(o=>o&&ft(Number(o.t))).map(o=>{const c=Ct(Number(o.t),0,n),a=Number(o.end);return{t:en(c),...ft(a)&&a>c?{end:en(Math.min(a,n))}:{}}});if(!i.length||i.length!==s)return i.length?i:void 0;for(let o=1;o<i.length;o++)i[o].t<i[o-1].t&&(i[o].t=i[o-1].t);return i}function gl(r,t){const e=t>0?t:1/0,n=(Array.isArray(r)?r:[]).filter(o=>o&&ft(Number(o.t??o.start))).map((o,c)=>({c:o,i:c,t:Ct(Number(o.t??o.start),0,e)})).sort((o,c)=>o.t-c.t||o.i-c.i),s=new Array(n.length);let i=null;for(let o=n.length-1;o>=0;o--)s[o]=i,n[o].c.role!=="bg"&&(i=n[o].t);return n.map(({c:o,t:c},a)=>{const l=qn(o.textEn??o.text).slice(0,500),h=s[a]==null?null:{t:s[a]},d=Number(o.end),u=ft(d)&&d>c?Math.min(d,e):Math.min(e,h?.t??e,o.role==="bg"?c+4:1/0),f={...o,id:typeof o.id=="string"&&o.id?o.id.slice(0,100):globalThis.crypto.randomUUID(),t:c,start:c,end:Math.max(c,u),text:l};delete f.textEn;const p=qn(o.sub).split(`
`).slice(0,2).join(`
`).slice(0,300);p?f.sub=p:delete f.sub,f.kind=String(o.kind||"phrase").slice(0,40),f.confidence=Ct(Number(o.confidence)||0),f.provenance=String(o.provenance||"imported").slice(0,100),f.reviewed=o.reviewed===!0,o.pinned===!0?f.pinned=!0:delete f.pinned;const b=da(o.style);b?f.style=b:delete f.style;const m=pa(o.words,l,c,e);m?f.words=m:delete f.words,o.role==="bg"?f.role="bg":delete f.role,o.singer==="2"||o.singer===2?f.singer="2":delete f.singer,o.stanza===!0||o.breakBefore===!0?f.stanza=!0:delete f.stanza,delete f.breakBefore,ft(Number(o.conf))?f.conf=+Ct(Number(o.conf)).toFixed(3):delete f.conf;const x=ss(o.align);return x?f.align=x:delete f.align,f})}const ga=r=>Array.isArray(r.words)&&r.words.length===ne(r.text).length&&r.words.every(t=>ft(t.t));function ma(r){if(!r.some(s=>s.role==="bg"))return r;const t=[],e=new Map,n=r.filter(s=>s.role!=="bg");for(const s of r){if(s.role!=="bg"){t.push(s);continue}let i=null;for(const o of n){if(o.t>s.t+.05)break;o.end>s.t+.05&&(i=o)}i?(e.has(i)||e.set(i,[]),e.get(i).push(s)):t.push(s)}return t.map(s=>e.has(s)?{...s,echoes:e.get(s)}:s)}const xa=r=>r.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,"").toUpperCase();function ba(r,t=2){const e=String(r??"").trim().split(/\s+/).filter(Boolean);if(e.length<t)return null;const n=e.map(xa);return n[0]&&n.every(s=>s===n[0])?e:null}function ml(r,t=2,e=()=>globalThis.crypto.randomUUID()){const n=ba(r.text);if(!n||n.length<=t||!ga(r))return null;const s=[];for(let i=0;i<n.length;i+=t){const o=r.words.slice(i,i+t),c=o.at(-1),a=r.words[i+t],l={...r,id:i?e():r.id,t:o[0].t,start:o[0].t,text:n.slice(i,i+t).join(" "),words:o.map(h=>({...h})),end:en(ft(c.end)?c.end:a?.t??r.end)};i&&(delete l.stanza,delete l.sub),s.push(l)}return s.at(-1).end=Math.max(s.at(-1).end,r.end),s}function xl(r,t){const e=r.metadata??{};return{lyrics:r.lyrics??[],sections:r.sections??[],bpm:r.bpm,beatOffset:r.beatOffset,lyricOffset:r.lyricOffset||0,meta:{title:e.displayTitle||e.title||"",artist:e.artist||"",album:e.album||"",feat:e.feat||"",year:e.year||"",credits:e.credits||""},media:{duration:t}}}const ya=["intro","verse","pre","chorus","bridge","drop","break","outro"];function bl(r,t){const e=t>0?t:1/0,n=(Array.isArray(r)?r:[]).filter(s=>s&&ft(Number(s.start))).map(s=>({id:typeof s.id=="string"&&s.id?s.id.slice(0,100):"s-"+Math.round(Number(s.start)*1e3),start:Ct(Number(s.start),0,e),end:Ct(ft(Number(s.end))?Number(s.end):e,0,e),kind:ya.includes(s.kind)?s.kind:"verse",label:typeof s.label=="string"?s.label.normalize("NFC").slice(0,40):""})).sort((s,i)=>s.start-i.start);for(let s=0;s<n.length;s++){const i=n[s+1];i?n[s].end=i.start:ft(e)&&(n[s].end=Math.max(n[s].end,e))}return n.filter(s=>s.end-s.start>.2)}const Kn=new WeakMap;function nn(r,t=0,e){const n=r;let s=Kn.get(n);const i=r.length?r.length+"/"+r[0].t+"/"+r.at(-1).t+"/"+t:"0";if(s&&s.sig===i)return s;const o=[],c=[];return r.forEach((a,l)=>{a.role!=="bg"&&o.push({t:a.t+t,strength:1});const h=Yt(a,r[l+1],e);for(const d of h)c.push({t:d.t+t,strength:a.role==="bg"?.55:.85})}),c.sort((a,l)=>a.t-l.t),s={sig:i,line:o,word:c},Kn.set(n,s),s}const ee=(r,t=0,e=1)=>Math.min(e,Math.max(t,r)),va=[["sine.inOut","부드럽게"],["power2.out","천천히 멈춤"],["power3.inOut","강한 S"],["power1.inOut","약한 S"],["linear","일정한 속도"]],dt=(r,t,e,n,s,i,o,c)=>({k:r,l:t,t:"n",d:e,min:n,max:s,step:i,g:o,note:c}),Ue=(r,t,e,n,s,i)=>({k:r,l:t,t:"s",d:e,o:n,g:s,note:i}),Yn=(r,t,e,n,s)=>({k:r,l:t,t:"b",d:e,g:n,note:s}),yl=[["time","타이밍"],["gap","간주 · 등장 · 끝"],["look","강조"]],pn=[dt("lead","가사 표시 앞당김 (ms)",0,-300,600,5,"time","보이는 가사만 앞당깁니다. 가사 시간·타임라인은 그대로, 출력에 적용됩니다. 헤드셋 지연은 🎧 칩(미리보기 전용)에서 따로 맞춥니다."),dt("arrive","줄 시작에 와 있는 정도",.85,.3,1,.01,"time","1 = 예전 방식(줄 시작 순간에 스크롤이 끝남). 낮을수록 일찍 출발해 박에 앉습니다."),dt("rest","짧은 간주에서 현재 줄 낮추기",.45,0,1,.01,"gap","줄이 끝나고 다음 줄까지 비면 띠·글자를 낮춰 쉬는 느낌을 줍니다."),dt("restMin","쉬기 시작하는 빈 시간 (초)",2.5,.8,10,.1,"gap"),Yn("gaps","긴 간주에는 가사를 비움",!0,"gap","간주 최소 길이 이상 비면 목록이 떠났다가 다음 줄 전에 돌아옵니다."),dt("gapMin","긴 간주 최소 길이 (초)",9,3,40,.5,"gap"),Ue("outMode","떠나는 방식 (간주 · 마지막 줄 뒤)","rise",[["stay","그대로 머무름"],["rise","천천히 위로 올라감"],["sink","아래로 가라앉음"],["fade","제자리에서 사라짐"]],"gap"),dt("outDelay","떠나기 시작 (줄 끝 뒤, 초)",1.4,0,12,.1,"gap"),dt("outDur","떠나는 길이 (초)",2.6,.3,15,.1,"gap"),dt("outDist","이동 거리 (줄)",4,0,12,.5,"gap"),Ue("outEase","떠나는 움직임","sine.inOut",va,"gap"),Ue("inMode","등장 (첫 줄 · 간주 뒤)","rise",[["show","미리 보임 (예전 방식)"],["rise","아래에서 올라옴"],["fall","위에서 내려옴"],["fade","제자리에서 나타남"]],"gap"),dt("inLead","등장 시작 (줄 몇 초 전)",1.1,0,8,.1,"gap"),dt("inDur","등장 길이 (초)",.9,.1,6,.05,"gap"),dt("inDist","등장 거리 (줄)",2,0,10,.5,"gap"),dt("wordPop","단어 시작 강조",.35,0,1,.01,"look","단어가 불릴 때 현재 줄이 살짝 밝아지고 커집니다 (채움 아님). 단어 시간이 없으면 추정값을 씁니다."),Yn("echoes","배경 보컬을 리드 아래에 작게",!0,"look","겹치는 배경 보컬 줄을 따로 스크롤하지 않고 리드 줄 아래에 붙입니다.")];Object.fromEntries(pn.map(r=>[r.k,r]));const Kr=Object.fromEntries(pn.map(r=>[r.k,r.d])),wa={...Kr,lead:0,arrive:1,rest:0,gaps:!1,outMode:"stay",inMode:"show",wordPop:0,echoes:!0};function Sa(r){if(!r||typeof r!="object")return;const t={v:1};for(const e of pn){const n=r[e.k];if(n!=null)if(e.t==="n"&&Number.isFinite(Number(n))){const s=ee(Number(n),e.min,e.max);s!==e.d&&(t[e.k]=s)}else(e.t==="b"&&typeof n=="boolean"&&n!==e.d||e.t==="s"&&e.o.some(s=>s[0]===n)&&n!==e.d)&&(t[e.k]=n)}return t}const Ma=r=>r&&typeof r=="object"?{...Kr,...Sa(r)}:{...wa};function ka(r,t,e,{arrive:n=1,reduced:s=!1}={}){let i=0,o=r.length-1,c=-1;for(;i<=o;){const d=i+o>>1;r[d].t<=t?(c=d,i=d+1):o=d-1}const a=r[c+1];if(a){const d=a.style,u=c>=0?r[c].t:-1/0,f=Math.min(s?Math.min(.12,e):d?.scroll??e,c>=0?(a.t-u)*.7:1/0),p=a.t-f*n;if(t>=p){const b=lt(d?.ease??"power3.inOut",ee((t-p)/Math.max(.001,f)));return Math.max(0,c)+(c>=0?b:0)}}if(c<0)return 0;const l=r[c],h=r[c-1];if(h&&n<1){const d=l.style,u=Math.min(s?Math.min(.12,e):d?.scroll??e,(l.t-h.t)*.7),f=l.t-u*n;if(t<f+u)return c-1+lt(d?.ease??"power3.inOut",ee((t-f)/Math.max(.001,u)))}return c}const jn=new WeakMap;function _a(r,t){let e=jn.get(r);const n=t.gaps+"/"+t.gapMin+"/"+r.length+"/"+(r[0]?.t??0)+"/"+(r.at(-1)?.end??0);return(!e||e.key!==n)&&(e={key:n,segs:is(r.filter(s=>s.role!=="bg").map(s=>({t:s.t,end:s.end})),{gaps:t.gaps,gapMin:t.gapMin})},jn.set(r,e)),e.segs}function Ca(r,t,e,n){const s={y:0,alpha:1,rest:0,pop:0};if(!r.length)return s;if(e.outMode!=="stay"||e.inMode!=="show"){const i=_a(r,e),o=os(t,i,{...e,outFade:1});s.y=o.y,s.alpha=o.alpha}if(e.rest>0){let i=0,o=r.length-1,c=-1;for(;i<=o;){const h=i+o>>1;r[h].t<=t?(c=h,i=h+1):o=h-1}const a=r[c],l=r.slice(c+1).find(h=>h.role!=="bg");if(a&&a.role!=="bg"){const h=a.end;if((l?.t??1/0)-h>=e.restMin&&t>h){const u=ee((t-h-.25)/.5),f=l?ee((l.t-.45-t)/.45):1;s.rest=e.rest*Math.min(u,f)}}}if(e.wordPop>0&&n?.length){let i=0,o=n.length-1,c=-1;for(;i<=o;){const a=i+o>>1;n[a].t<=t?(c=a,i=a+1):o=a-1}if(c>=0){const a=t-n[c].t;s.pop=e.wordPop*(n[c].strength??1)*ee(a/.035)*Math.exp(-a/.16)}}return s}function Ta(r,t,e,n){const s=r.style?.reveal;if(!s||e>(r.end??r.t+8)+.2)return r.text;if(e<r.t)return"";const i=Yt(r,t,n),o=ze(r.text);let c=0;for(;c<i.length&&i[c].t<=e;)c++;return!c||!o.length?"":s==="stutter"?o[Math.min(c,o.length)-1].w:r.text.slice(0,o[Math.min(c,o.length)-1].b)}const Aa=new URL(""+new URL("r3dshift-logo-CM4wIaag.png",import.meta.url).href,import.meta.url).href;Ts.parseEase("power3.inOut");const vl={bassDrive:1,look:"fidelity",autoSync:!0,syncOffset:0,sectionGain:1,worldGain:1,impactGain:1,optics:1,mass:1,flow:.55,grade:.8,geometry:"joined",animateLyrics:!0,cinema:1,bass:1,camera:.7,glow:.65,text:1,scroll:.48,spectrum:!0,particles:!0,lyrics:!0,reduced:!1,subShow:!0,subScale:.58,subOpacity:.85,subPlace:"below",subColor:""};function Ne(r,t){let e=0,n=r.length-1,s=-1;for(;e<=n;){let i=e+n>>1;r[i].t<=t?(s=i,e=i+1):n=i-1}return s}const rn={light:"",panel:"#010612",panelAlpha:.62,strip:"#c5ddff",stripAlpha:.23,text:"#ffffff",textDim:"#c0cbd8",textStroke:"#071226",ridge:"#030407",shadow:"#010612",shadowAlpha:.65,border:"#d5edff",borderAlpha:0,shade:"#04132c",shadeAlpha:.35,bgTint:"#ffffff",dust:"#e5f5ff",vignette:"#000614",vignetteAlpha:.63,sweep:""},Fa={v3:new WeakMap,ikxe:new WeakMap},za=r=>r?.template==="ikxe"?aa:rn;function Ia(r){const t=r.colors,e=r.template==="ikxe"?"ikxe":"v3",n=Fa[e];if(t&&n.has(t))return n.get(t);const s=za(r),i={...s};for(const[o,c]of Object.entries(s)){const a=t?.[o];typeof c=="number"?Number.isFinite(a)&&(i[o]=Math.max(0,Math.min(1,a))):/^#[0-9a-f]{6}$/i.test(a??"")&&(i[o]=a.toLowerCase())}return t&&n.set(t,i),i}const Oa=(r,t,e)=>{if(!/^#[0-9a-f]{6}$/i.test(t))return r;if(!/^#[0-9a-f]{6}$/i.test(r))return e>.5?t:r;const n=parseInt(r.slice(1),16),s=parseInt(t.slice(1),16),i=o=>Math.round((n>>o&255)+((s>>o&255)-(n>>o&255))*e);return"#"+(i(16)<<16|i(8)<<8|i(0)).toString(16).padStart(6,"0")};function Xn(r,t,e){if(e=Math.round(Math.max(0,Math.min(1,e))*60)/60,e<=0)return r;const n={...r};for(const s of Object.keys(rn)){const i=t?.[s];i==null||i===""||(typeof rn[s]=="number"?Number.isFinite(i)&&(n[s]=(r[s]??i)+(i-(r[s]??i))*e):n[s]=Oa(r[s]||i,i,e))}return n}const Qn={blue:7786495,violet:11969279,pink:16751307,green:9365447,red:16734810,gold:16762967},Jn=(r,t)=>Math.round((r>>16&255)*t)<<16|Math.round((r>>8&255)*t)<<8|Math.round((r&255)*t),Le=r=>{const t=Math.sin(r*127.13+43.2)*43758.5453;return t-Math.floor(t)};function Wa(r,t,e){const n=r.fx?.autoSync!==!1;return{kick:r.kickEvents??(n?t.creatorScore?.kickEvents:t.kickEvents)??[],snare:r.snareEvents??t.creatorScore?.snareEvents??[],hat:r.hatEvents??t.creatorScore?.hatEvents??[],drop:r.drops??t.drops??[],get line(){return nn(r.lyrics??[],(r.lyricOffset||0)/1e3,t).line},get word(){return nn(r.lyrics??[],(r.lyricOffset||0)/1e3,t).word},bpm:r.bpm,beatOffset:r.beatOffset,bass:e?.bass??0}}let Ba;function Ea(){return Ba??=Promise.all([["Regular",400],["SemiBold",600],["Bold",700]].map(async([r,t])=>{try{const e=new FontFace("Pretendard",`url(./fonts/Pretendard-${r}.woff2)`,{weight:String(t)});document.fonts.add(await e.load())}catch{}}))}function Ae(r,t){const e=r.texture,n=(e?.width||1)/(e?.height||1);r.width=t*Math.max(1,n),r.height=t*Math.max(1,1/n)}const Zn=new WeakMap;function ye(r){if(!r?.source)return r;const t=r.width,e=r.height;if(Math.abs(t-e)<2)return r;let n=Zn.get(r);if(n)return n;const s=Math.min(t,e);return n=new mt({source:r.source,frame:new Me(r.frame.x+(t-s)/2,r.frame.y+(e-s)/2,s,s)}),Zn.set(r,n),n}async function Ga(r){const t=new Image;return t.src=r,await t.decode(),t}class Yr{async init(t,e,n=1920,s={}){this.baked=new Map,await Promise.all([Ea(),qi("./"),ps().catch(()=>null)]),this.app=new As,await this.app.init({canvas:t,width:n,height:n*9/16,preference:"webgl",antialias:!0,autoStart:!1,background:"#03091a",preserveDrawingBuffer:!s.preview,powerPreference:"high-performance",resolution:1}),this.app.stop(),this.root=new j,this.app.stage.addChild(this.root),this.resize(n),this.content=new j,this.root.addChild(this.content),this.world=new j,this.world.pivot.set(730,535),this.content.addChild(this.world),this.backWrap=new j,this.world.addChild(this.backWrap),this.back=new j,this.backWrap.addChild(this.back),this.bgBlur=new nt({strength:5,quality:3}),this.bgAdjust=new ge,this.bgAdjust.enabled=!1,this.background=new q,this.background.anchor.set(.5),this.background.position.set(960,540),this.bgBlur.enabled=!1,this.background.filters=[this.bgBlur],this.back.addChild(this.background),this.backgroundB=new q,this.backgroundB.anchor.set(.5),this.backgroundB.filters=[this.bgBlur],this.backgroundB.visible=!1,this.back.addChild(this.backgroundB),this.backFx=new q(mt.WHITE),this.backFx.visible=!1,this.back.addChild(this.backFx),this.shade=new H().rect(-180,-180,2280,1440).fill({color:267052,alpha:.35}),this.back.addChild(this.shade),this.bgFill=new q,this.bgFill.anchor.set(.5),this.bgFill.visible=!1,this.bgMain=new q,this.bgMain.anchor.set(.5),this.bgMain.visible=!1,this.backWrap.addChild(this.bgFill,this.bgMain);const i=document.createElement("canvas");i.width=i.height=512;const o=i.getContext("2d"),c=o.createRadialGradient(256,256,0,256,256,256);c.addColorStop(0,"#e0f7ff"),c.addColorStop(.12,"#75c9ffb0"),c.addColorStop(.5,"#3176d83a"),c.addColorStop(1,"#102cff00"),o.fillStyle=c,o.fillRect(0,0,512,512),this.light=new q(mt.from(i)),this.light.anchor.set(.5),this.light.position.set(920,620),this.light.width=1450,this.light.height=1200,this.light.blendMode="screen",this.world.addChild(this.light),this.atmosphere=new Li(this.back),this.world.addChild(this.atmosphere.layer),this.dust=new H,this.world.addChild(this.dust),this.fxBack=new j,this.world.addChild(this.fxBack),this.artGroup=new j,this.artGroup.position.set(490,540),this.world.addChild(this.artGroup),this.shadow=new H().rect(-385,-385,770,770).fill({color:67090,alpha:.65}),this.shadow.filters=[new nt({strength:18,quality:3})],this.artGroup.addChild(this.shadow),this.shadow.cacheAsTexture?.(!0),this.bars=new H,this.artGroup.addChild(this.bars),this.coverHolder=new j,this.artGroup.addChild(this.coverHolder),this.cover=new q,this.cover.anchor.set(.5),this.coverHolder.addChild(this.cover),this.coverB=new q,this.coverB.anchor.set(.5),this.coverB.visible=!1,this.coverHolder.addChild(this.coverB),this.coverMask=new H().rect(-375,-375,750,750).fill(16777215),this.coverMask.visible=!1,this.artGroup.addChild(this.coverMask),this.bloom=new Fe({threshold:.78,bloomScale:.15,brightness:1,blur:4,quality:3}),this.rgb=new we({red:{x:0,y:0},green:{x:0,y:0},blue:{x:0,y:0}}),this.smear=new nt({strength:1,quality:1}),this.smear.enabled=!1,this.coverHolder.filters=[this.bloom,this.smear,this.rgb],this.border=new H().rect(-375,-375,750,750).stroke({width:1,color:14020095,alpha:.28}),this.artGroup.addChild(this.border),this.panel=new j,this.content.addChild(this.panel),this.panelBg=new H().rect(1026,151,764,770).fill({color:67090,alpha:.62}),this.panel.addChild(this.panelBg),this.strip=new H,this.panel.addChild(this.strip),this.lines=new j,this.panel.addChild(this.lines),this.mask=new H().rect(1026,151,764,770).fill(16777215),this.panel.addChild(this.mask),this.lines.mask=this.mask,this.texts=[];for(let a=0;a<13;a++){const l=new qt({text:"",style:{fontFamily:"Arial, sans-serif",fontSize:43,fontWeight:"600",fill:16777215,align:"center",stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.9,blur:3,distance:2,angle:Math.PI/2}},resolution:2});l.anchor.set(.5),this.lines.addChild(l),this.texts.push(l)}this.subs=[];for(let a=0;a<13;a++){const l=new qt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:25,fontWeight:"600",fill:16777215,align:"center",lineHeight:30,stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.85,blur:3,distance:2,angle:Math.PI/2}},resolution:2});l.anchor.set(.5,0),this.lines.addChild(l),this.subs.push(l)}this.echoTexts=[];for(let a=0;a<13;a++){const l=new qt({text:"",style:{fontFamily:"Pretendard, Arial, sans-serif",fontSize:22,fontStyle:"italic",fontWeight:"600",fill:16777215,align:"center",stroke:{color:463398,width:2},dropShadow:{color:0,alpha:.85,blur:3,distance:2,angle:Math.PI/2}},resolution:2});l.anchor.set(.5,0),l.visible=!1,this.lines.addChild(l),this.echoTexts.push(l)}return this.sweep=new H,this.panel.addChild(this.sweep),this.vignette=new q(this.vignetteTexture("#000614",.63)),this.vignette.width=1920,this.vignette.height=1080,this.content.addChild(this.vignette),this.fx=new oa(this),this.content.addChild(this.fx.mid),this.root.addChild(this.fx.top),this.logoImage=await Ga(Aa).catch(()=>null),await this.setCover(e),this}async setCover(t){const e=new Image;e.src=t,await e.decode(),this.coverColors(e);const n=this.texture;this.texture=mt.from(e),this.cover.texture=ye(this.texture),this.cover.width=this.cover.height=750,this.background.texture=this.bake(this.texture),n&&(this.baked.get(n)?.destroy(!0),this.baked.delete(n),n.destroy(!0))}coverColors(t){try{const e=document.createElement("canvas");e.width=e.height=40;const n=e.getContext("2d",{willReadFrequently:!0});n.drawImage(t,0,0,40,40);const s=n.getImageData(0,0,40,40).data;let i=0,o=0,c=0,a=0;for(let b=0;b<s.length;b+=4){const m=s[b],x=s[b+1],g=s[b+2],S=Math.max(m,x,g),v=Math.min(m,x,g),y=S?(S-v)/S:0,_=y*y*(S/255);i+=m*_,o+=x*_,c+=g*_,a+=_}a<1&&(i=o=c=180,a=1),i/=a,o/=a,c/=a;const l=Math.max(i,o,c,1),h=235/l,d=i*h,u=o*h,f=c*h,p=(b,m,x)=>Math.round(b+(m-b)*x);this.coverAccent=Math.round(d)<<16|Math.round(u)<<8|Math.round(f),this.coverStrip=p(d,200,.35)<<16|p(u,170,.35)<<8|p(f,160,.35)}catch{this.coverAccent=16742973,this.coverStrip=11568499}}bake(t){if(!t)return t;let e=this.baked.get(t);if(e)return e;const n=new q(t);return n.filters=[new nt({strength:Math.max(.5,5*t.width/2100),quality:3})],e=$s.create({width:t.width,height:t.height}),this.app.renderer.render({container:n,target:e,clear:!0}),n.destroy({texture:!1}),this.baked.set(t,e),e}resize(t){this.app.renderer.resize(t,t*9/16),this.root?.scale.set(t/1920)}vignetteTexture(t,e){const n=document.createElement("canvas");n.width=960,n.height=540;const s=n.getContext("2d"),i=s.createRadialGradient(480,260,190,480,270,580),o=Math.round(Math.max(0,Math.min(1,e))*255).toString(16).padStart(2,"0");return i.addColorStop(0,t+"00"),i.addColorStop(1,t+o),s.fillStyle=i,s.fillRect(0,0,960,540),mt.from(n)}applyPalette(t,e=!1){const n=JSON.stringify(t);if(n===this._paletteKey)return;this._paletteKey=n;const s=i=>parseInt(i.slice(1),16);if(this._palInit||(this._palInit=!0,this.shade.clear().rect(-180,-180,2280,1440).fill({color:16777215}),this.shadow.cacheAsTexture?.(!1),this.shadow.clear().rect(-385,-385,770,770).fill({color:16777215}),this.shadow.cacheAsTexture?.(!0),this.border.clear().rect(-374,-374,748,748).stroke({width:2,color:16777215}),this.panelBg.clear().rect(1026,151,764,770).fill({color:16777215}),this._vigWhite=this.vignetteTexture("#ffffff",1),this.vignette.texture?.destroy(!0),this.vignette.texture=this._vigWhite,this.vignette.width=1920,this.vignette.height=1080),this.shade.tint=s(t.shade),this.shadeAlpha=t.shadeAlpha,this.shadow.tint=s(t.shadow),this.shadow.alpha=t.shadowAlpha,this.border.tint=s(t.border),this.border.alpha=t.borderAlpha,this.panelBg.tint=s(t.panel),this.panelBg.alpha=t.panelAlpha,this.vignette.tint=s(t.vignette),this.vignette.alpha=t.vignetteAlpha,!e&&this._strokeKey!==t.textStroke){this._strokeKey=t.textStroke;for(const i of this.texts)i.style.fill=16777215,i.style.stroke={color:s(t.textStroke),width:2}}this.textTint=s(t.text),this.dimTint=s(t.textDim)}paletteAt(t,e,n,s){this._blending=!1;let i={...Ia(t)};const o=this.fx.swapState(t,s,{muted:new Set(t.trackState?.filter(c=>c?.muted).map(c=>c.index)??[])});if(o&&o.clip.params.autoColors!==!1){const c=n.assetImages?.[o.clip.params.image];if(c){const a=xn(c).colors,l=o.prev?.params.autoColors!==!1?n.assetImages?.[o.prev?.params.image]:null,h=l?{...i,...xn(l).colors}:i;i=Xn(h,a,o.p),o.p>0&&o.p<1&&(this._blending=!0)}}for(const c of e)c.def.kind==="globals"&&(i=Xn(i,c.params,c.mix),c.mix>0&&c.mix<1&&(this._blending=!0));return i}ridgeFor(t){return this._ridgeSrc!==t.ridge&&(this._ridgeSrc=t.ridge,this._ridge=$r(t.ridge)),this._ridge}applyAccent(t){this.light.tint=t,this.accent=t}renderAt(t,e,n){const s=Ci(n,t),i=Wa(e,n,s),o=new Set(e.trackState?.filter(A=>A?.muted).map(A=>A.index)??[]),c=gs(e,t,i),a=this.fx.lookFx(e.fx,c),l=this.paletteAt(e,c,n,t);this.themeColor=l.light?parseInt(l.light.slice(1),16):Qn[e.theme]??(/^#[0-9a-f]{6}$/i.test(e.theme)?parseInt(e.theme.slice(1),16):Qn.blue);let h=this.themeColor;const d=this.fx.swapState(e,t,{muted:o});if(d){const A=B=>parseInt(B.slice(1),16),E=d.prev?.params.applyColor?A(d.prev.params.accent):this.themeColor;if(d.clip.params.applyColor){const B=A(d.clip.params.accent),V=d.p,$=(J,rt,N)=>Math.round((J>>N&255)+((rt>>N&255)-(J>>N&255))*V)<<N;h=$(E,B,16)|$(E,B,8)|$(E,B,0)}else h=E}this.accent=h,s.bass=ot(s.bass*(a.bassDrive??1),0,3);{const A=Oi(c);s.bassSweep=A.list,s.bass=ot(s.bass+A.push,0,3),s.kick=s.kick??0}const u=a.autoSync,f=i.kick;if(u){s.hatEvents=i.hat;const A=Lr(f,t-a.syncOffset/1e3,!0);s.kick=A.motion,s.onset=A.light,s.perimeterAccent=$i(t,[],i.snare,s.hatEvents).accent,s.drop*=a.sectionGain,s.prepare*=a.sectionGain}if(e.template==="ikxe")return this.renderTemplate(t,e,n,s,i,a,c);if(this.baseAdjust=null,this.coverBase=null,this.ikxe){const A=this.ikxe;A.layer.visible=!1,A.flash.alpha=0,A.title.visible=!1,A.artist.visible=!1,A.lines.forEach(E=>{E.visible=!1})}const p=a.reduced?.12:1,b=s.kick*a.bass*p,m=s.drop*p,x=(t-e.beatOffset)*e.bpm/60%1,g=!u&&t>=e.beatOffset?Math.exp(-Math.max(0,x)*9)*s.bass*.18:0,S=(b+g)*.012+m*.025-s.prepare*.007*p;this.bgBlur.strength=0,this.bgBlur.enabled=!1,Ae(this.background,2100*(1+S*.55)),this.background.x=960+Math.sin(t*.13)*24*p+m*9,this.background.y=605+Math.sin(t*.17)*15*p,this.background.rotation=Math.sin(t*.09)*.008*p;const v=l;this.applyPalette(v,this._blending),this.pal=v,this.light.tint=h,this.light.alpha=(.19+s.mids*.16+m*.28)*a.glow,this.light.x=920+Math.sin(t*.12)*100*p,this.light.y=560+Math.cos(t*.18)*80*p,this.artGroup.scale.set(1+S),this.artGroup.rotation=Math.sin(t*.27)*.004*a.camera*p+Math.sin(t*37)*s.onset*.0014*a.camera*p,this.artGroup.x=490+Math.sin(t*.2)*4*p,this.artGroup.y=540+Math.sin(t*.31)*4*p,Object.hasOwn(fn,a.look);const y=c.findLast?.(A=>A.clip.type==="bgClassic"),_=y?{...a,look:y.params.style,cinema:y.params.strength*y.mix,glow:a.glow*y.params.glow,particles:y.params.motes}:{...a,look:"original",cinema:0},M=this.atmosphere.update(t,_,n,s,y?{colorize:y.params.colorize,dark:y.params.dark,mid:y.params.mid,tint:y.params.tint}:null);this.artGroup.scale.x+=M.push,this.artGroup.scale.y+=M.push,this.artGroup.rotation+=M.tilt,this.artGroup.x+=M.x,this.artGroup.y+=M.y,this.bloom.bloomScale=(.08+b*.16+m*.24)*a.glow;const w=(s.onset*.55+m*1.7)*a.camera*p;this.rgb.red={x:w,y:0},this.rgb.blue={x:-w,y:0};let k;if(this.shade.alpha=this.shadeAlpha??.35,k=Gi(this,t,a,n,s,f),this.bars.clear(),this.bars.visible=a.spectrum,a.spectrum&&Ei(this.bars,n,t,s,a,k,this.ridgeFor(e),parseInt(this.pal.ridge.slice(1),16)),this.dust.clear(),a.particles)for(let A=0;A<80;A++){const E=.2+Le(A+80)*.8,B=(Le(A+10)*2050+t*(2+E*5)*p)%2050-65,V=(Le(A+100)*1180-t*(1+E*3)*p+11800)%1180-50,$=(.06+s.highs*.15)*E*(.7+.3*Math.sin(t*2+A));this.dust.circle(B,V,.5+E*1.7).fill({color:parseInt(this.pal.dust.slice(1),16),alpha:$})}const C=Ma(e.lyricMotion),T=C.echoes?ma(e.lyrics):e.lyrics,F=t-(e.lyricOffset||0)/1e3+C.lead/1e3;let I=0;if(a.subShow!==!1){const A=Math.max(0,Math.floor(Ne(T,F)));for(let E=A-7;E<=A+7;E++){const B=T[E];B?.sub&&(I=Math.max(I,B.sub.split(`
`).length))}}const z=108*(1+(I?.12+.14*I:0));this.rowH=z,this.strip.clear().rect(1026,540-z/2,764,z).fill({color:parseInt(this.pal.strip.slice(1),16),alpha:this.pal.stripAlpha+s.mids*.035});const O=a.animateLyrics===!1?Math.max(0,Ne(T,F)):ka(T,F,a.reduced?.12:a.scroll,{arrive:C.arrive,reduced:a.reduced}),D=Math.floor(O),R=Ca(T,F,C,C.wordPop>0?nn(e.lyrics,0,n).word:null);for(let A=0;A<this.texts.length;A++){const E=D+A-6,B=this.texts[A],V=T[E],$=this.echoTexts[A];if(B.visible=!!V,!V){this.subs[A].visible=!1,$.visible=!1;continue}const J=E-O+R.y,rt=Math.abs(E-O),N=Math.pow(ot(1-rt),2)*(1-R.rest),P=R.pop*Math.pow(ot(1-rt),2),L=Ta(V,T[E+1],F,n)||" ";B.text!==L&&(B.text=L);const st=V.style;B.style.fontSize=Math.round(43*a.text*(st?.size??1)),B.style.fontWeight=st?.bold?N>.5?"900":"700":N>.5?"700":"500",B.style.letterSpacing=st?.spacing??0;const Ut=540+J*z,it=this.subs[A],Mt=a.subShow!==!1&&V.sub?V.sub:"";if(it.visible=!!Mt,Mt){const ct=43*a.text*(st?.size??1),Ot=Math.round(ct*(a.subScale??.58)),Oe=Mt.split(`
`).length,oe=Ot*1.18,Wt=ct*1.02+6+Oe*oe,gn=a.subPlace==="above";it.text!==Mt&&(it.text=Mt),it.style.fontSize!==Ot&&(it.style.fontSize=Ot,it.style.lineHeight=oe);const mn=gn?Ut+Wt/2-ct*.51:Ut-Wt/2+ct*.51;B.position.set(1408,mn),it.position.set(1408,gn?Ut-Wt/2:mn+ct*.51+6);const Qr=Math.min(1,704/Math.max(1,it.width/it.scale.x));it.scale.set(Qr)}else B.position.set(1408,Ut);const Ie=Math.min(1,704/Math.max(1,B.width/B.scale.x)),It=V.role==="bg"?.8:1;B.scale.set(Ie*(.97+N*.03+P*.05)*It),B.alpha=ot(.94-rt*.17-R.rest*.25*(1-ot(rt)),.08,1)*ot((3.55-rt)/.8)*R.alpha*(It<1?.85:1);const jt=V.echoes;if($.visible=!!jt&&a.subShow!==!1,$.visible){const ct=jt.map(Wt=>Wt.text.replace(/\n/g," ")).join("  ·  ");$.text!==ct&&($.text=ct);const Ot=43*a.text*(st?.size??1),Oe=Mt?it.position.y+it.height+4:B.position.y+Ot*.55;$.position.set(1408,Oe),$.scale.set(Math.min(1,704/Math.max(1,$.width/$.scale.x))*(a.subScale??.58)/.58);const oe=jt.some(Wt=>F>=Wt.t-.12&&F<=Wt.end+.35);$.alpha=B.alpha*(oe?.95:.5),$.tint=oe?this.textTint:this.dimTint}if(B.tint=st?.color?Jn(parseInt(st.color.slice(1),16),N>.4?1:.72):N>.4?this.textTint:this.dimTint,Mt){const ct=/^#[0-9a-f]{6}$/i.test(a.subColor||"")?parseInt(a.subColor.slice(1),16):this.dimTint;this.subs[A].tint=N>.4?ct:Jn(ct,.8),this.subs[A].alpha=B.alpha*(a.subOpacity??.85)}}if(v.bgTint!=="#ffffff"){const A=parseInt(v.bgTint.slice(1),16),E=this.background.tint;this.background.tint=Math.round((E>>16&255)*(A>>16&255)/255)<<16|Math.round((E>>8&255)*(A>>8&255)/255)<<8|Math.round((E&255)*(A&255)/255)}this.sweep.clear();const G=t*.16%1*950-100;return a.reduced||this.sweep.rect(1026+ot(G,0,760),540-(this.rowH??108)/2,Math.min(80,764-ot(G,0,760)),1).fill({color:v.sweep?parseInt(v.sweep.slice(1),16):h,alpha:s.onset*.25*a.glow}),this.fx.ctx=i,this.fx.apply(t,e,n,c,s),this.app.renderer.render(this.app.stage),{active:Ne(e.lyrics,F-C.lead/1e3),position:O,clips:c,...s}}renderTemplate(t,e,n,s,i,o,c){const a=this.paletteAt(e,c,n,t);this.applyPalette(a,this._blending),this.pal=a,this.stripColor=a.strip?parseInt(a.strip.slice(1),16):this.coverStrip??11568499;for(const f of[...this.texts,...this.subs])f.visible=!1;this.bgBlur.strength=0,this.bgBlur.enabled=!1;const l=fa(this,t,e,n,s,i,o),h=c.findLast?.(f=>f.clip.type==="bgClassic"),d=h?{...o,look:h.params.style,cinema:h.params.strength*h.mix,glow:o.glow*h.params.glow,particles:h.params.motes}:{...o,look:"original",cinema:0},u=this.atmosphere.update(t,d,n,s,h?{colorize:h.params.colorize,dark:h.params.dark,mid:h.params.mid,tint:h.params.tint}:null);return this.artGroup.scale.x+=u.push,this.artGroup.scale.y+=u.push,this.artGroup.rotation+=u.tilt,this.artGroup.x+=u.x,this.artGroup.y+=u.y,a.bgTint!=="#ffffff"&&(this.background.tint=parseInt(a.bgTint.slice(1),16)),this.fx.ctx=i,this.fx.apply(t,e,n,c,s),this.app.renderer.render(this.app.stage),{active:l.active,position:l.position,clips:c,...s}}destroy(){for(const t of this.baked.values())t.destroy(!0);this.fx.destroy(),this.back.filters=null,this.atmosphere.destroy(),this.app.destroy(!1,{children:!0,texture:!1})}}const jr={mp4:{label:"MP4 · H.264 + AAC (가장 호환)",container:"mp4",video:"avc",audio:"aac",ext:"mp4",mime:"video/mp4"},"mp4-hevc":{label:"MP4 · H.265/HEVC + AAC (같은 용량에 더 선명)",container:"mp4",video:"hevc",audio:"aac",ext:"mp4",mime:"video/mp4"},"mp4-av1":{label:"MP4 · AV1 + AAC (가장 효율, 느림)",container:"mp4",video:"av1",audio:"aac",ext:"mp4",mime:"video/mp4"},webm:{label:"WebM · VP9 + Opus",container:"webm",video:"vp9",audio:"opus",ext:"webm",mime:"video/webm"}},se={standard:{label:"표준 (작은 용량)",q:26,bpp:.12,audio:192e3},high:{label:"높음 (권장)",q:20,bpp:.3,audio:256e3},veryhigh:{label:"매우 높음",q:16,bpp:.55,audio:32e4},max:{label:"최고 (용량 매우 큼)",q:12,bpp:.95,audio:32e4}},Ra={avc:51,hevc:51,vp9:63,av1:63,vp8:63};function Xr(r,t,e,n,s=!0){const i=se[t]??se.high,o=Math.round(e*9/16),c=Math.round(Math.min(3e8,Math.max(4e6,i.bpp*e*o*n))),a=Math.round(i.q*Ra[r]/51);return s?new Se({quantizer:a,bitrate:c}):new Se({bitrate:c,bitrateMode:"variable"})}function wl(r,t,e){const n=se[r]??se.high;return Math.round(Math.min(3e8,Math.max(4e6,n.bpp*t*Math.round(t*9/16)*e)))}async function Da(r=1920,t=60,e=2,n=44100,s="high"){const i=Math.round(r*9/16),o={},c=(se[s]??se.high).audio,a=async(h,d)=>{for(const u of d)if(await xs(h,{numberOfChannels:e,sampleRate:n,quality:new Se({bitrate:u})}).catch(()=>!1))return u;return 0},l={aac:await a("aac",[...new Set([c,192e3,16e4,128e3])]),opus:await a("opus",[32e4,256e3,192e3,128e3])};o.audioBitrate=l;for(const[h,d]of Object.entries(jr)){const u=await ms(d.video,{width:r,height:i,frameRate:t,quality:Xr(d.video,s,r,t,!1)}).catch(()=>!1);o[h]=!!(u&&l[d.audio])}return o.mp4||=!1,o.webm||=!1,o}function Ua(r,t){return t[r]?r:["mp4","webm","mp4-hevc","mp4-av1"].find(e=>t[e])??null}async function Sl({project:r,analysis:t,audioBuffer:e,coverURL:n,start:s,end:i,width:o,fps:c,format:a,quality:l="high",audioCodec:h="aac",dither:d=!0,signal:u,onProgress:f=()=>{},fileHandle:p}){const b=await Da(o,c,e.numberOfChannels,e.sampleRate,l);if(a=Ua(a,b),!a)throw new Error("현재 브라우저에 이 해상도로 사용할 수 있는 WebCodecs 인코더가 없습니다. 해상도를 낮춰보세요.");let x={...jr[a]};h==="pcm"?x={...x,container:"mov",audio:"pcm-s24",ext:"mov",mime:"video/quicktime"}:(h==="opus"||x.container==="webm")&&(x={...x,audio:"opus"});let g,S,v;try{const y=document.createElement("canvas");g=await new Yr().init(y,n,o);let _=null;d&&(_=new qs({noise:.012,seed:.5}),g.root.filters=[_]),p&&(v=await p.createWritable());const M=v?new bs(v,{chunked:!0}):new ys;S=new vs({format:x.container==="mp4"?new ws({fastStart:v?!1:"in-memory"}):x.container==="mov"?new Ss({fastStart:v?!1:"in-memory"}):new Ms,target:M});const w=O=>new ks(y,{codec:x.video,quality:Xr(x.video,l,o,c,O),keyFrameInterval:2});let k;try{k=w(!0),S.addVideoTrack(k,{frameRate:c})}catch{k=w(!1),S.addVideoTrack(k,{frameRate:c})}const C=new _s({codec:x.audio,quality:new Se({bitrate:b.audioBitrate[x.audio]||192e3})});S.addAudioTrack(C),await S.start();const T=i-s,F=Math.ceil(T*c),I=e.sampleRate;let z=0;for(let O=0;O<F;O++){if(u.aborted)throw new DOMException("취소됨","AbortError");const D=O/c;if(D>=z-1e-6){const R=Math.round((s+z)*I),G=Math.min(e.length,Math.round((s+Math.min(T,z+1))*I));if(G>R){const A=new AudioBuffer({numberOfChannels:e.numberOfChannels,length:G-R,sampleRate:I});for(let E=0;E<A.numberOfChannels;E++)A.copyToChannel(e.getChannelData(E).subarray(R,G),E);await C.add(A)}z=Math.min(T,z+1)}_&&(_.seed=O*.6180339887%1*.98+.01),g.renderAt(s+D,r,t),await k.add(D,1/c),O%12===0&&(f(O/F,x.ext),await new Promise(R=>setTimeout(R,0)))}return k.close(),C.close(),await S.finalize(),f(1,x.ext),{blob:v?null:new Blob([M.buffer],{type:x.mime}),format:x.ext,formatKey:a,width:o,height:Math.round(o*9/16),fps:c,duration:T,frames:F}}catch(y){try{await S?.cancel()}catch{}try{v&&!v.locked&&await v.abort()}catch{}throw y}finally{g?.destroy()}}async function Ml({project:r,analysis:t,audioBuffer:e,coverURL:n,start:s,end:i,width:o,fps:c,signal:a,onProgress:l}){const h=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(y=>globalThis.MediaRecorder?.isTypeSupported(y));if(!h)throw Error("이 브라우저는 WebM 녹화도 지원하지 않습니다. Chrome 또는 Edge에서 실행하세요.");const d=document.createElement("canvas"),u=await new Yr().init(d,n,o),f=new AudioContext,p=f.createMediaStreamDestination(),b=f.createBufferSource();b.buffer=e,b.connect(p);const m=d.captureStream(c);m.addTrack(p.stream.getAudioTracks()[0]);const x=new MediaRecorder(m,{mimeType:h,videoBitsPerSecond:16e6,audioBitsPerSecond:256e3}),g=[];let S,v=!1;try{await f.resume(),u.renderAt(s,r,t);const y=new Promise((w,k)=>{x.ondataavailable=C=>{C.data.size&&g.push(C.data)},x.onstop=w,x.onerror=C=>k(C.error||Error("녹화 실패"))});x.start(500);const _=f.currentTime;b.start(0,s,i-s);const M=()=>{const w=f.currentTime-_;u.renderAt(s+Math.min(w,i-s),r,t),l(Math.min(1,w/(i-s)),"webm · 실시간"),a.aborted||w>=i-s?(v=a.aborted,b.stop(),x.stop()):S=requestAnimationFrame(M)};if(M(),await y,v)throw new DOMException("취소됨","AbortError");return{blob:new Blob(g,{type:h}),format:"webm",width:o,height:o*9/16,fps:c,duration:i-s,realtime:!0}}finally{cancelAnimationFrame(S),m.getTracks().forEach(y=>y.stop()),await f.close(),u.destroy()}}export{Ma as A,xl as B,ga as C,vl as D,ba as E,jr as F,ml as G,qn as H,la as I,Da as J,wl as K,pl as L,yl as M,qs as N,Ua as O,rn as P,se as Q,Wi as R,Yr as S,Qn as T,dl as U,Sl as V,Ml as W,zi as X,rl as a,sl as b,ol as c,il as d,ul as e,ll as f,fl as g,el as h,pi as i,tl as j,nl as k,xi as l,Pa as m,gl as n,ot as o,al as p,Sa as q,hl as r,Za as s,cl as t,bl as u,$r as v,Ia as w,En as x,pn as y,za as z};
