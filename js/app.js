(() => {
"use strict";
const PAGE_SIZE=9, HOME_YEARS=2, params=new URLSearchParams(location.search);
const requestedYear=params.get("year"), requestedSlug=params.get("slug");
const listMain=document.getElementById("list-content");
const isPostPage=/post\.html$/.test(location.pathname);
let POSTS=[];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const yearOf=p=>{const m=typeof p.date==="string"&&p.date.match(/^(\d{4})-\d{2}-\d{2}$/);return m?m[1]:null};
const sorted=a=>[...a].sort((x,y)=>(Date.parse(y.date||"")||0)-(Date.parse(x.date||"")||0));
// The homepage shows the last HOME_YEARS years; undated posts stay, since no year link leads to them.
// If nothing is that recent, it shows everything rather than an empty page.
function recent(list){
 const from=new Date();from.setFullYear(from.getFullYear()-HOME_YEARS);
 const hits=list.filter(p=>!yearOf(p)||Date.parse(p.date)>=from.getTime());
 return hits.length?hits:list;
}
async function loadPosts(){
 const r=await fetch("./posts/index.json"); if(!r.ok) throw Error("Could not load posts/index.json ("+r.status+")");
 const paths=await r.json(); if(!Array.isArray(paths)) throw Error("posts/index.json must be an array of post file paths.");
 const list=await Promise.all(paths.map(async path=>{const q=await fetch(path);if(!q.ok)throw Error("Could not load "+path+" ("+q.status+")");const p=await q.json();if(!p.slug||!p.title)throw Error(path+" needs slug and title.");return p;}));
 const slugs=new Set(); for(const p of list){if(slugs.has(p.slug))throw Error("Duplicate post slug: "+p.slug);slugs.add(p.slug);} return list;
}
function renderHeader(){
 const nav=document.getElementById("year-nav");if(!nav)return;
 nav.innerHTML=[...new Set(POSTS.map(yearOf).filter(Boolean))].sort((a,b)=>+b-+a).map(y=>`<a href="./index.html?year=${encodeURIComponent(y)}"${!isPostPage&&!listMain&&requestedYear===y?' aria-current="page"':""}>${esc(y)}</a>`).join("");
}
function renderHome(){
 const main=document.getElementById("home-content");if(!main)return;
 const filtered=sorted(requestedYear?POSTS.filter(p=>yearOf(p)===requestedYear):recent(POSTS));
 const total=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE)),page=Math.min(Math.max(1,parseInt(params.get("page")||"1",10)||1),total);
 const cards=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(p=>`<article class="post-card"><a class="post-card-link" href="./post.html?slug=${encodeURIComponent(p.slug)}" aria-label="Read ${esc(p.title)}"><img class="post-card-image" src="${esc(p.image||"")}"${p.imageWidth&&p.imageHeight?` width="${esc(p.imageWidth)}" height="${esc(p.imageHeight)}"`:""} alt="${esc(p.imageAlt||p.title)}" loading="lazy"><h2 class="post-card-title">${esc(p.title)}</h2>${p.dateLabel?`<p class="post-date">${esc(p.dateLabel)}</p>`:""}</a></article>`).join("");
 const yq=requestedYear?"&year="+encodeURIComponent(requestedYear):"";
 main.innerHTML=filtered.length?`<section class="post-grid" aria-label="Recent blog posts">${cards}</section><nav class="pagination" aria-label="Post pages">${page>1?`<a class="pagination-button" href="./index.html?page=${page-1}${yq}">Previous</a>`:'<span class="pagination-button is-disabled">Previous</span>'}<span class="pagination-status">Page ${page} of ${total}</span>${page<total?`<a class="pagination-button" href="./index.html?page=${page+1}${yq}">Next</a>`:'<span class="pagination-button is-disabled">Next</span>'}</nav>`:`<section class="empty-state"><p>No posts found.</p><a href="./index.html">Back to homepage</a></section>`;
 const grid=main.querySelector(".post-grid");if(grid)arrangeGrid(grid);
}
// Photos keep their own proportions, so each post goes under the shortest column, newest first.
// The grid has 1px rows; a post spans its own height plus the same gap as between columns.
function arrangeGrid(grid){
 const cards=[...grid.children];
 const place=()=>{
  // Old positions could keep an extra column alive after the window narrows.
  cards.forEach(c=>{c.style.gridArea="";});
  const style=getComputedStyle(grid),gap=parseFloat(style.columnGap)||0;
  const bottoms=style.gridTemplateColumns.split(" ").map(()=>0);
  const heights=cards.map(c=>Math.ceil(c.getBoundingClientRect().height));
  cards.forEach((card,i)=>{
   const col=bottoms.indexOf(Math.min(...bottoms)),start=bottoms[col]+(bottoms[col]?gap:0);
   card.style.gridArea=`${start+1} / ${col+1} / span ${heights[i]}`;
   bottoms[col]=start+heights[i];
  });
 };
 grid.classList.add("post-grid--arranged");place();
 // Runs again when the window is resized or a photo without a stored size loads.
 const watch=new ResizeObserver(place);watch.observe(grid);cards.forEach(c=>watch.observe(c));
}
function renderPost(){
 const main=document.getElementById("post-content");if(!main)return;
 const p=POSTS.find(x=>x.slug===requestedSlug);
 if(!p){main.innerHTML='<section class="empty-state"><h1>Post not found</h1><a href="./index.html">Back to homepage</a></section>';return;}
 document.title=p.title+" | Stripey Kitten";
 const paras=Array.isArray(p.paragraphs)?p.paragraphs.map(t=>`<p>${esc(t)}</p>`).join(""):"";
 const gallery=Array.isArray(p.gallery)?p.gallery.map(i=>{const src=typeof i==="string"?i:i.src,alt=typeof i==="string"?"":(i.alt||"");return src?`<figure class="article-figure"><img class="article-content-image" src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></figure>`:"";}).join(""):"";
 main.innerHTML=`<article class="article${p.imageSize==="small"?" article--small-images":""}"><header class="article-header"><h1 class="article-title">${esc(p.title)}</h1>${p.dateLabel?`<p class="article-date">${esc(p.dateLabel)}</p>`:""}</header>${p.image?`<img class="article-image" src="${esc(p.image)}" alt="${esc(p.imageAlt||p.title)}">`:""}<div class="article-content">${p.location?`<p><em>${esc(p.location)}</em></p>`:""}${paras}${gallery?`<div class="article-gallery">${gallery}</div>`:""}${p.byline?`<p class="article-byline"><em>${esc(p.byline)}</em></p>`:""}</div><p class="article-back"><a href="./index.html">← Back to homepage</a></p></article>`;
}
async function renderList(){
 const box=document.getElementById("list-items"),path=listMain.dataset.list;
 try{
  const r=await fetch(path);if(!r.ok)throw Error("Could not load "+path+" ("+r.status+")");
  const items=await r.json();if(!Array.isArray(items))throw Error(path+" must be an array.");
  box.innerHTML=items.length?`<ul class="item-list">${items.map(i=>{
   if(!i.title)throw Error("Every item in "+path+" needs a title.");
   const title=/^https?:\/\//.test(i.link||"")?`<a href="${esc(i.link)}">${esc(i.title)}</a>`:esc(i.title);
   const by=[i.by,i.year].filter(Boolean).map(esc).join(", ");
   return `<li><h2 class="item-title">${title}</h2>${by?`<p class="item-by">${by}</p>`:""}${i.note?`<p class="item-note">${esc(i.note)}</p>`:""}</li>`;
  }).join("")}</ul>`:"<p>Nothing here yet.</p>";
 }catch(e){console.error(e);box.innerHTML=`<p>This list could not be loaded.</p><p>${esc(e.message)}</p>`;}
}
async function start(){if(listMain){renderList();try{POSTS=await loadPosts();renderHeader();}catch(e){console.error(e);}return;}try{POSTS=await loadPosts();renderHeader();isPostPage?renderPost():renderHome();}catch(e){console.error(e);const el=document.getElementById(isPostPage?"post-content":"home-content");if(el)el.innerHTML=`<section class="empty-state"><h1>Posts could not be loaded</h1><p>Check posts/index.json and the individual post files.</p><p>${esc(e.message)}</p></section>`;}}
start();
})();