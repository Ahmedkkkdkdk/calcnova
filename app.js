const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let language = "en";
let activeTool = null;
const modal = $("#toolModal"), modalBody=$("#modalBody"), modalTitle=$("#modalTitle");
const titles = {
 percentage:["Percentage Calculator","حاسبة النسبة المئوية"],
 profit:["Profit Margin Calculator","حاسبة هامش الربح"],
 discount:["Discount Calculator","حاسبة الخصم"],
 age:["Age Calculator","حاسبة العمر"],
 datediff:["Date Difference","الفرق بين تاريخين"],
 loan:["Loan Calculator","حاسبة القروض"],
 vat:["VAT Calculator","حاسبة ضريبة القيمة المضافة"],
 word:["Word Counter","عداد الكلمات"],
 convert:["Unit Converter","محوّل الوحدات"],
 breakeven:["Break-even Calculator","حاسبة نقطة التعادل"]
};
function field(id,label,type="number",placeholder="",step="any"){return `<label class="field"><span>${label}</span><input id="${id}" type="${type}" ${type==="number"?`step="${step}"`:""} placeholder="${placeholder}"></label>`}
function result(value,label="RESULT",note=""){return `<div class="result-box"><div class="result-label">${label}</div><div class="result-value">${value}</div>${note?`<div class="result-note">${note}</div>`:""}</div>`}
function button(text="Calculate"){return `<button class="calc-button" id="doCalc" type="button">${text}</button>`}
function num(id){const v=Number($("#"+id)?.value);return Number.isFinite(v)?v:NaN}
function money(v){return new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(v)}
function showResult(html){$("#toolResult")?.remove();modalBody.insertAdjacentHTML("beforeend",`<div id="toolResult">${html}</div>`)}
function openTool(name){
  activeTool = name;
  modalBody.innerHTML=""; modalTitle.textContent=titles[name][language==="en"?0:1];
  const forms={
    percentage:()=>field("part",language==="en"?"What is the value?":"ما القيمة؟")+field("total",language==="en"?"Out of what total?":"من إجمالي قدره؟")+button(language==="en"?"Calculate percentage":"احسب النسبة"),
    profit:()=>field("cost",language==="en"?"Cost price":"سعر التكلفة")+field("selling",language==="en"?"Selling price":"سعر البيع")+button(language==="en"?"Calculate profit":"احسب الربح"),
    discount:()=>field("price",language==="en"?"Original price":"السعر الأصلي")+field("discount",language==="en"?"Discount (%)":"نسبة الخصم (%)")+button(language==="en"?"Calculate final price":"احسب السعر النهائي"),
    age:()=>field("birth",language==="en"?"Date of birth":"تاريخ الميلاد","date")+button(language==="en"?"Calculate age":"احسب العمر"),
    datediff:()=>`<div class="inline-row">${field("date1",language==="en"?"Start date":"تاريخ البداية","date")}${field("date2",language==="en"?"End date":"تاريخ النهاية","date")}</div>`+button(language==="en"?"Calculate days":"احسب الأيام"),
    loan:()=>field("principal",language==="en"?"Loan amount":"مبلغ القرض")+field("rate",language==="en"?"Annual interest rate (%)":"الفائدة السنوية (%)")+field("years",language==="en"?"Loan term (years)":"مدة القرض (سنوات)")+button(language==="en"?"Calculate payment":"احسب القسط"),
    vat:()=>field("base",language==="en"?"Price before tax":"السعر قبل الضريبة")+field("tax",language==="en"?"Tax rate (%)":"نسبة الضريبة (%)","number","", "0.01")+`<label class="field"><span>${language==="en"?"Action":"العملية"}</span><select id="vatMode"><option value="add">${language==="en"?"Add tax":"إضافة الضريبة"}</option><option value="remove">${language==="en"?"Extract included tax":"استخراج ضريبة مشمولة"}</option></select></label>`+button(language==="en"?"Calculate tax":"احسب الضريبة"),
    word:()=>`<label class="field"><span>${language==="en"?"Enter or paste your text":"اكتب النص أو الصقه"}</span><textarea id="textInput" placeholder="${language==="en"?"Start typing here...":"ابدأ الكتابة هنا..."}"></textarea></label><div class="stats-row"><div class="stat"><strong id="words">0</strong><span>${language==="en"?"Words":"كلمات"}</span></div><div class="stat"><strong id="chars">0</strong><span>${language==="en"?"Characters":"حروف"}</span></div><div class="stat"><strong id="sentences">0</strong><span>${language==="en"?"Sentences":"جمل"}</span></div></div>`,
    convert:()=>`<label class="field"><span>${language==="en"?"Conversion type":"نوع التحويل"}</span><select id="unitType"><option value="length">${language==="en"?"Length":"الطول"}</option><option value="weight">${language==="en"?"Weight":"الوزن"}</option><option value="temperature">${language==="en"?"Temperature":"درجة الحرارة"}</option></select></label>`+field("unitValue",language==="en"?"Value":"القيمة")+`<div class="inline-row"><label class="field"><span>${language==="en"?"From":"من"}</span><select id="unitFrom"></select></label><label class="field"><span>${language==="en"?"To":"إلى"}</span><select id="unitTo"></select></label></div>`+button(language==="en"?"Convert":"حوّل"),
    breakeven:()=>field("fixed",language==="en"?"Fixed costs":"التكاليف الثابتة")+field("unitPrice",language==="en"?"Selling price per unit":"سعر بيع الوحدة")+field("variable",language==="en"?"Variable cost per unit":"التكلفة المتغيرة للوحدة")+button(language==="en"?"Calculate break-even":"احسب نقطة التعادل")
  };
  modalBody.innerHTML=forms[name]();
  modal.hidden=false; if(modal.classList.contains("modal-backdrop")) document.body.style.overflow="hidden";
  if(name==="word") $("#textInput").addEventListener("input",updateWordStats);
  if(name==="convert"){setupUnits();$("#unitType").addEventListener("change",setupUnits);}
  $("#doCalc")?.addEventListener("click",()=>calculate(name));
}
function calculate(name){
 if(name==="convert"){convertNow();return;}
 const invalid=language==="en"?"Please enter valid values.":"يرجى إدخال قيم صحيحة.";
 let html="";
 if(name==="percentage"){let a=num("part"),b=num("total");if(!Number.isFinite(a)||!Number.isFinite(b)||b===0)return showResult(result(invalid));html=result(money(a/b*100)+"%","PERCENTAGE");}
 if(name==="profit"){let c=num("cost"),s=num("selling");if(!Number.isFinite(c)||!Number.isFinite(s)||s<=0||c<0)return showResult(result(invalid));let p=s-c;html=result(money(p),"PROFIT",`${language==="en"?"Profit margin":"هامش الربح"}: ${money(p/s*100)}% · ${language==="en"?"Markup":"الزيادة على التكلفة"}: ${c?money(p/c*100):"—"}%`);}
 if(name==="discount"){let p=num("price"),d=num("discount");if(!Number.isFinite(p)||!Number.isFinite(d)||p<0||d<0||d>100)return showResult(result(invalid));html=result(money(p*(1-d/100)),"FINAL PRICE",`${language==="en"?"You save":"قيمة التوفير"}: ${money(p*d/100)}`);}
 if(name==="age"){let raw=$("#birth").value;if(!raw)return showResult(result(invalid));let b=new Date(raw+"T00:00:00"),t=new Date();if(b>t)return showResult(result(language==="en"?"Birth date cannot be in the future.":"تاريخ الميلاد لا يمكن أن يكون في المستقبل."));let y=t.getFullYear()-b.getFullYear(),m=t.getMonth()-b.getMonth(),d=t.getDate()-b.getDate();if(d<0){m--;d+=new Date(t.getFullYear(),t.getMonth(),0).getDate()}if(m<0){y--;m+=12}html=result(`${y} ${language==="en"?"years":"سنة"} · ${m} ${language==="en"?"months":"شهر"} · ${d} ${language==="en"?"days":"يوم"}`,"YOUR AGE");}
 if(name==="datediff"){let a=$("#date1").value,b=$("#date2").value;if(!a||!b)return showResult(result(invalid));let days=Math.abs(Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000));html=result(money(days),language==="en"?"DAYS BETWEEN DATES":"عدد الأيام");}
 if(name==="loan"){let p=num("principal"),r=num("rate")/1200,n=num("years")*12;if(!Number.isFinite(p)||!Number.isFinite(r)||!Number.isFinite(n)||p<=0||r<0||n<=0)return showResult(result(invalid));let pay=r===0?p/n:p*r/(1-Math.pow(1+r,-n));html=result(money(pay),language==="en"?"ESTIMATED MONTHLY PAYMENT":"القسط الشهري التقريبي",`${language==="en"?"Total repayment":"إجمالي السداد"}: ${money(pay*n)} · ${language==="en"?"Total interest":"إجمالي الفائدة"}: ${money(pay*n-p)}`);}
 if(name==="vat"){let p=num("base"),r=num("tax");if(!Number.isFinite(p)||!Number.isFinite(r)||p<0||r<0)return showResult(result(invalid));let add=$("#vatMode").value==="add";let tax=add?p*r/100:p*r/(100+r);html=result(money(add?p+tax:p-tax),"TOTAL",`${language==="en"?"Tax amount":"قيمة الضريبة"}: ${money(tax)}`);}
 if(name==="breakeven"){let f=num("fixed"),p=num("unitPrice"),v=num("variable");if(!Number.isFinite(f)||!Number.isFinite(p)||!Number.isFinite(v)||f<0||p<=v)return showResult(result(language==="en"?"Selling price must be greater than variable cost.":"يجب أن يكون سعر البيع أكبر من التكلفة المتغيرة."));let units=f/(p-v);html=result(`${Math.ceil(units)} ${language==="en"?"units":"وحدة"}`,"BREAK-EVEN POINT",`${language==="en"?"Revenue at break-even":"المبيعات عند التعادل"}: ${money(Math.ceil(units)*p)}`);}
 showResult(html);
}
function updateWordStats(){let t=$("#textInput").value.trim();$("#words").textContent=t?(t.match(/\S+/g)||[]).length:0;$("#chars").textContent=$("#textInput").value.length;$("#sentences").textContent=t?(t.match(/[.!?؟。]+/g)||[]).length:0;}
const units={
 length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254},
 weight:{kg:1,g:.001,mg:.000001,lb:.45359237,oz:.028349523125},
 temperature:{C:"C",F:"F",K:"K"}
};
function setupUnits(){let type=$("#unitType").value,keys=Object.keys(units[type]);$("#unitFrom").innerHTML=keys.map(x=>`<option>${x}</option>`).join("");$("#unitTo").innerHTML=keys.map(x=>`<option>${x}</option>`).join("");if(keys.length>1)$("#unitTo").selectedIndex=1;}
function convertValue(v,from,to,type){if(type!=="temperature")return v*units[type][from]/units[type][to];let c=from==="C"?v:from==="F"?(v-32)*5/9:v-273.15;return to==="C"?c:to==="F"?c*9/5+32:c+273.15;}
function convertNow(){let v=num("unitValue"),f=$("#unitFrom").value,t=$("#unitTo").value,type=$("#unitType").value;if(!Number.isFinite(v))return showResult(result(language==="en"?"Enter a valid value.":"أدخل قيمة صحيحة."));showResult(result(`${money(convertValue(v,f,t,type))} ${t}`,"CONVERTED VALUE"));}
$("#toolsGrid")?.addEventListener("click",e=>{let b=e.target.closest("[data-tool]");if(b)openTool(b.dataset.tool)});
$("#categoryTabs")?.addEventListener("click",e=>{let b=e.target.closest("[data-category]");if(!b)return;$$(".tab").forEach(x=>x.classList.toggle("active",x===b));filterTools();});
$("#searchInput")?.addEventListener("input",filterTools);
function filterTools(){
  const search=$("#searchInput"), activeTab=$(".tab.active"), cards=$$(".tool-card");
  if(!search || !activeTab || !cards.length) return;
  let q=search.value.toLowerCase(),cat=activeTab.dataset.category,count=0;
  cards.forEach(card=>{let show=(cat==="all"||card.dataset.category===cat)&&(!q||(card.dataset.search+" "+card.innerText).toLowerCase().includes(q));card.hidden=!show;if(show)count++;});
  if($("#toolCount")) $("#toolCount").textContent=count+" "+(language==="en"?"TOOLS":"أدوات");
  if($("#emptyState")) $("#emptyState").hidden=count!==0;
}
$("#modalClose")?.addEventListener("click",closeModal);modal?.addEventListener("click",e=>{if(e.target===modal)closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
function closeModal(){modal.hidden=true;if(modal.classList.contains("modal-backdrop"))document.body.style.overflow="";}
$("#languageToggle")?.addEventListener("click",()=>{
  language=language==="en"?"ar":"en";
  document.documentElement.lang=language;
  document.documentElement.dir=language==="ar"?"rtl":"ltr";
  document.body.classList.toggle("rtl",language==="ar");
  $("#languageToggle").textContent=language==="en"?"العربية":"English";
  $$ ("[data-en][data-ar]").forEach(el=>{
    const translated=el.dataset[language];
    if(el.tagName==="INPUT") el.placeholder=translated;
    else el.innerHTML=translated;
  });
  if($("#searchInput")){
    $("#searchInput").placeholder=language==="en"?"What do you need to calculate?":"ابحث عن حاسبة أو أداة";
    $("#searchInput").setAttribute("aria-label",language==="en"?"Search tools":"ابحث عن الأدوات");
  }
  filterTools();
  if(activeTool && !modal.hidden) openTool(activeTool);
});
if($("#year")) $("#year").textContent=new Date().getFullYear();
const standaloneTool=document.body?.dataset.toolPage;
if(standaloneTool && titles[standaloneTool] && modal && modalBody && modalTitle) openTool(standaloneTool);
