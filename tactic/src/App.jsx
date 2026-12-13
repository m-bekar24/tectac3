import {useEffect,useMemo,useState} from 'react'
import {watches} from './data/watches'
const egp=n=>'EGP '+n.toLocaleString('en-US')
const go=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'})
function useStored(k,init){const [v,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(k))??init}catch{return init}})
useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return [v,set]}

// Shows public/watches/{id}.jpg when present, otherwise a drawn illustration.
function Art({w,view='dial'}){const [bad,setBad]=useState(false)
if(!bad)return <img className={view==='detail'?'art zoom':'art'} src={`/watches/${w.id}.jpg`} alt={`${w.brand} ${w.model}`} loading="lazy" onError={()=>setBad(true)}/>
const sq=w.shape==='s',light=parseInt(w.dial[1],16)>7,ink=light?'#141517':'#F4F2ED'
const box=(d,p)=>sq?<rect x={100-d} y={130-d} width={d*2} height={d*2} rx={d/4} {...p}/>:<circle cx="100" cy="130" r={d} {...p}/>
return <svg className="art" viewBox={view==='detail'?'55 85 90 90':'0 0 200 260'} role="img" aria-label={`${w.brand} ${w.model} illustration`}>
<g transform={view==='angle'?'rotate(-24 100 130)':undefined}>
<path d="M70 5h60l-5 70H75zM75 185h50l5 70H70z" fill={/Steel|Oyster|Jubilee/.test(w.strap)?'#a9a8a4':'#2b2a29'}/>
<rect x="161" y="120" width="10" height="20" fill="#777"/>{box(64,{fill:'#bdbbb5'})}{box(55,{fill:w.dial})}
{[...Array(12)].map((_,i)=><path key={i} d="M100 82v9" stroke={ink} strokeWidth={i%3?1.5:4} transform={`rotate(${i*30} 100 130)`}/>)}
<path d="M100 130L76 114M100 130l34-25" stroke={ink} strokeWidth="4"/><path d="M100 142V84" stroke="#C84B31" strokeWidth="1.5"/><circle cx="100" cy="130" r="4" fill="#C84B31"/></g></svg>}

function Modal({w,close,add}){const [view,setView]=useState('dial'),[size,setSize]=useState(w.sizes[0]),[finish,setFinish]=useState(w.finishes[0])
const pick=(label,list,val,set)=><fieldset><legend>{label}</legend>{list.map(x=><button key={x} aria-pressed={x===val} onClick={()=>set(x)}>{x}</button>)}</fieldset>
return <div className="veil" onClick={close}><div className="modal" role="dialog" aria-modal="true" aria-label={w.model} onClick={e=>e.stopPropagation()}>
<div className="stage"><Art key={view} w={w} view={view}/><div className="thumbs">{['dial','detail'].map(v=><button key={v} aria-pressed={v===view} onClick={()=>setView(v)}>{v}</button>)}</div></div>
<div className="info"><button className="x" onClick={close} autoFocus>Close</button><p>{w.brand}, {w.gender}, {w.category}</p><h2>{w.model}</h2><p className="mono">Ref. {w.ref}</p>
<dl>{[['Movement',w.movement],['Water resistance',w.water],['Strap',w.strap]].map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
{pick('Case size',w.sizes,size,setSize)}{pick('Finish',w.finishes,finish,setFinish)}
<p className="price">{egp(w.price)}</p><button className="cta" onClick={()=>{add(w,size,finish);close()}}>Add to cart</button></div></div></div>}

export default function App(){
const [f,setF]=useState({gender:'All',category:'All',brand:'All',sort:'',q:''}),[open,setOpen]=useState(null),[search,setSearch]=useState(false),[bag,setBag]=useState(false),[onlyWish,setOnly]=useState(false)
const [cart,setCart]=useStored('tactic-cart',[]),[wish,setWish]=useStored('tactic-wish',[])
const set=(k,v)=>setF(s=>({...s,[k]:v}))
useEffect(()=>{const h=e=>{if(e.key==='Escape'){setOpen(null);setBag(false)}};addEventListener('keydown',h);return()=>removeEventListener('keydown',h)},[])
const list=useMemo(()=>{const r=watches.filter(w=>['gender','category','brand'].every(k=>f[k]==='All'||w[k]===f[k])&&`${w.brand} ${w.model} ${w.ref}`.toLowerCase().includes(f.q.trim().toLowerCase())&&(!onlyWish||wish.includes(w.id)))
return f.sort?r.sort((a,b)=>f.sort==='low'?a.price-b.price:b.price-a.price):r},[f,onlyWish,wish])
const add=(w,size=w.sizes[0],finish=w.finishes[0])=>{const key=[w.id,size,finish].join('|');setCart(c=>c.some(i=>i.key===key)?c.map(i=>i.key===key?{...i,qty:i.qty+1}:i):[...c,{key,id:w.id,size,finish,qty:1}]);setBag(true)}
const qty=(key,d)=>setCart(c=>c.map(i=>i.key===key?{...i,qty:i.qty+d}:i).filter(i=>i.qty>0))
const lines=cart.map(i=>({...i,w:watches.find(w=>w.id===i.id)})).filter(i=>i.w)
const total=lines.reduce((s,i)=>s+i.w.price*i.qty,0),count=lines.reduce((s,i)=>s+i.qty,0)
const shop=(k,v)=>{setOnly(false);setF({gender:'All',category:'All',brand:'All',sort:'',q:'',...(k&&{[k]:v})});go('watches')}
const mail='mailto:orders@example.com?subject=TACTIC order&body='+encodeURIComponent(lines.map(i=>`${i.qty} x ${i.w.brand} ${i.w.model}, ${i.size}, ${i.finish}`).join('\n')+`\nTotal: ${egp(total)}`)
const hero=watches[5]
return <>
<header><a className="logo" href="#home"><i/>TACTIC</a><nav>{[['home','Home'],['watches',`Watches ${watches.length}`],['categories','Categories'],['about','About']].map(([a,b])=><a key={a} href={'#'+a}>{b}</a>)}</nav>
<div className="tools">{search&&<input autoFocus aria-label="Search watches" placeholder="Search model or reference" value={f.q} onChange={e=>{set('q',e.target.value);go('watches')}}/>}
<button onClick={()=>{if(search)set('q','');setSearch(!search)}}>{search?'Close':'Search'}</button><button aria-pressed={onlyWish} onClick={()=>{setOnly(!onlyWish);go('watches')}}>Wishlist {wish.length}</button><button onClick={()=>setBag(true)}>Bag {count}</button></div></header>
<main>
<section id="home" className="hero"><div><h1>Time, measured without noise.</h1><p>{watches.length} watches from Casio to Rolex, priced in Egyptian pounds.</p><button className="cta" onClick={()=>go('watches')}>Shop all {watches.length} watches</button></div>
<button className="show" onClick={()=>setOpen(hero)}><Art w={hero}/><span className="mono">{hero.brand} {hero.model}<br/>{egp(hero.price)}</span></button>
<ul className="strip"><li>{watches.length} models</li><li>Men's, Women's, Unisex</li><li>2-year warranty</li></ul></section>
<section id="categories" className="cats">{['Classic','Sport','Smart'].map(c=><button key={c} onClick={()=>shop('category',c)}>{c}<span className="mono">{watches.filter(w=>w.category===c).length} pieces</span></button>)}</section>
<section id="watches"><div className="head"><h2>The catalog</h2><p className="badge">50+ Curated Timepieces</p><p className="mono" aria-live="polite">Showing {list.length} of {watches.length}</p></div>
<div className="filters">{[['gender',["All","Men's","Women's","Unisex"]],['category',['All','Classic','Sport','Smart']]].map(([k,o])=><div key={k} role="group" aria-label={k}>{o.map(x=><button key={x} aria-pressed={f[k]===x} onClick={()=>set(k,x)}>{x}</button>)}</div>)}
<select aria-label="Brand" value={f.brand} onChange={e=>set('brand',e.target.value)}><option value="All">All brands</option>{[...new Set(watches.map(w=>w.brand))].map(b=><option key={b}>{b}</option>)}</select>
<select aria-label="Sort by price" value={f.sort} onChange={e=>set('sort',e.target.value)}><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
<input aria-label="Search catalog" placeholder="Search" value={f.q} onChange={e=>set('q',e.target.value)}/></div>
{!list.length&&<p className="empty">No watches match. <button onClick={()=>shop()}>Clear filters</button></p>}
<div className="grid">{list.map(w=><article key={w.id}><button className="pic" onClick={()=>setOpen(w)} aria-label={`View ${w.model}`}><Art w={w}/></button>
<button className="heart" aria-label="Toggle wishlist" aria-pressed={wish.includes(w.id)} onClick={()=>setWish(l=>l.includes(w.id)?l.filter(x=>x!==w.id):[...l,w.id])}>{wish.includes(w.id)?'♥':'♡'}</button>
<p className="tags">{w.brand} / {w.gender} / {w.category}</p><h3>{w.model}</h3><p className="price">{egp(w.price)}</p>
<div className="acts"><button onClick={()=>setOpen(w)}>View details</button><button onClick={()=>add(w)}>Add to cart</button></div></article>)}</div></section>
<section id="about" className="why">{[['100% authentic','Every watch is inspected and sourced through verifiable channels.'],['24-month warranty','Two years of cover on every purchase from the delivery date.'],['Insured delivery','Tracked, insured shipping to every Egyptian governorate.']].map(([a,b])=><div key={a}><h3>{a}</h3><p>{b}</p></div>)}</section>
<section className="reviews"><h2>Collector reviews</h2><p className="mono">Sample text. Replace with real, verified reviews before launch.</p><div className="why">{[['The PRX arrived sealed with its papers.','Sample collector, Cairo'],['Clear specs made choosing a size easy.','Sample collector, Alexandria'],['Fast delivery and careful packaging.','Sample collector, Mansoura']].map(([q,n])=><figure key={n}><blockquote>{q}</blockquote><figcaption>{n}</figcaption></figure>)}</div></section>
</main>
<footer id="contact"><div><a className="logo" href="#home"><i/>TACTIC</a><p>Store address, Cairo, Egypt</p></div>
<div>{['Classic','Sport','Smart'].map(c=><button key={c} onClick={()=>shop('category',c)}>{c} collection</button>)}</div></footer>
{open&&<Modal key={open.id} w={open} close={()=>setOpen(null)} add={add}/>}
{bag&&<div className="veil" onClick={()=>setBag(false)}><aside role="dialog" aria-label="Shopping bag" onClick={e=>e.stopPropagation()}><button className="x" onClick={()=>setBag(false)}>Close</button><h2>Your bag</h2>
{!lines.length&&<p>Your bag is empty. Add a watch from the catalog.</p>}
{lines.map(i=><div className="line" key={i.key}><div><b>{i.w.brand} {i.w.model}</b><p className="mono">{i.size}, {i.finish}<br/>{egp(i.w.price*i.qty)}</p></div><div><button aria-label="Decrease" onClick={()=>qty(i.key,-1)}>−</button> {i.qty} <button aria-label="Increase" onClick={()=>qty(i.key,1)}>+</button></div></div>)}
{lines.length>0&&<><p className="price">Total {egp(total)}</p><a className="cta" href={mail}>Send order by email</a></>}</aside></div>}
</>}
