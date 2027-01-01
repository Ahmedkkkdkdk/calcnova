const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let language = localStorage.getItem("calcnova-language") || "en";
document.documentElement.lang=language;
document.documentElement.dir=language==="ar"?"rtl":"ltr";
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
 breakeven:["Break-even Calculator","حاسبة نقطة التعادل"],
 bmi:["BMI Calculator","حاسبة مؤشر كتلة الجسم"],
 compound:["Compound Interest Calculator","حاسبة الفائدة المركبة"],
 tip:["Tip Calculator","حاسبة البقشيش"],
 fuel:["Fuel Cost Calculator","حاسبة تكلفة الوقود"],
 salary:["Salary Calculator","حاسبة الراتب"],
 savings:["Savings Calculator","حاسبة الادخار"],
 gpa:["GPA Calculator","حاسبة المعدل التراكمي"],
 time:["Time Calculator","حاسبة الوقت"],
 mortgage:["Mortgage Calculator","حاسبة الرهن العقاري"]
};
function field(id,label,type="number",placeholder="",step="any"){return `<label class="field"><span>${label}</span><input id="${id}" type="${type}" ${type==="number"?`step="${step}"`:""} placeholder="${placeholder}"></label>`}
function result(value,label="RESULT",note=""){return `<div class="result-box"><div class="result-label">${label}</div><div class="result-value">${value}</div>${note?`<div class="result-note">${note}</div>`:""}</div>`}
function button(text="Calculate"){return `<button class="calc-button" id="doCalc" type="button">${text}</button>`}
function num(id){const v=Number($("#"+id)?.value);return Number.isFinite(v)?v:NaN}
function money(v){return new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(v)}
function showResult(html){$("#toolResult")?.remove();modalBody.insertAdjacentHTML("beforeend",`<div id="toolResult">${html}<button type="button" class="print-result" onclick="window.print()">${language==="en"?"Print / Save PDF":"طباعة / حفظ PDF"}</button></div>`)}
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
    breakeven:()=>field("fixed",language==="en"?"Fixed costs":"التكاليف الثابتة")+field("unitPrice",language==="en"?"Selling price per unit":"سعر بيع الوحدة")+field("variable",language==="en"?"Variable cost per unit":"التكلفة المتغيرة للوحدة")+button(language==="en"?"Calculate break-even":"احسب نقطة التعادل"),
    bmi:()=>field("weight",language==="en"?"Weight (kg)":"الوزن (كجم)")+field("height",language==="en"?"Height (cm)":"الطول (سم)")+button(language==="en"?"Calculate BMI":"احسب المؤشر"),
    compound:()=>field("principal",language==="en"?"Starting amount":"المبلغ الأساسي")+field("rate",language==="en"?"Annual interest rate (%)":"الفائدة السنوية (%)")+field("years",language==="en"?"Years":"عدد السنوات")+field("frequency",language==="en"?"Compounds per year":"مرات الاحتساب سنويًا")+button(language==="en"?"Calculate growth":"احسب النمو"),
    tip:()=>field("bill",language==="en"?"Bill amount":"قيمة الفاتورة")+field("tipRate",language==="en"?"Tip (%)":"البقشيش (%)")+field("people",language==="en"?"Number of people":"عدد الأشخاص")+button(language==="en"?"Split bill":"قسّم الفاتورة"),
    fuel:()=>field("distance",language==="en"?"Distance (km)":"المسافة (كم)")+field("efficiency",language==="en"?"Fuel efficiency (L/100 km)":"استهلاك الوقود (لتر/100 كم)")+field("fuelPrice",language==="en"?"Price per liter":"سعر اللتر")+button(language==="en"?"Estimate fuel cost":"احسب تكلفة الوقود"),
    salary:()=>field("salary",language==="en"?"Gross monthly salary":"الراتب الشهري قبل الخصومات")+field("deductions",language==="en"?"Total deductions":"إجمالي الخصومات")+field("bonus",language==="en"?"Additional income":"دخل إضافي")+button(language==="en"?"Calculate take-home pay":"احسب صافي الراتب"),
    savings:()=>field("monthlySave",language==="en"?"Monthly contribution":"الادخار الشهري")+field("saveRate",language==="en"?"Annual return (%)":"العائد السنوي (%)")+field("saveYears",language==="en"?"Years":"عدد السنوات")+button(language==="en"?"Calculate savings":"احسب المدخرات"),
    gpa:()=>field("points",language==="en"?"Total grade points":"مجموع نقاط الدرجات")+field("credits",language==="en"?"Total credit hours":"إجمالي الساعات المعتمدة")+button(language==="en"?"Calculate GPA":"احسب المعدل"),
    time:()=>field("hours1",language==="en"?"Hours":"الساعات")+field("minutes1",language==="en"?"Minutes":"الدقائق")+field("hours2",language==="en"?"Additional hours":"ساعات إضافية")+field("minutes2",language==="en"?"Additional minutes":"دقائق إضافية")+button(language==="en"?"Add time":"اجمع الوقت"),
    mortgage:()=>field("homePrice",language==="en"?"Home price":"سعر العقار")+field("downPayment",language==="en"?"Down payment":"الدفعة المقدمة")+field("mortgageRate",language==="en"?"Annual interest rate (%)":"الفائدة السنوية (%)")+field("mortgageYears",language==="en"?"Loan term (years)":"مدة القرض (سنوات)")+button(language==="en"?"Calculate mortgage":"احسب القسط")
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
 if(name==="bmi"){let w=num("weight"),h=num("height")/100;if(w<=0||h<=0||!Number.isFinite(w+h))return showResult(result(invalid));let bmi=w/(h*h);html=result(money(bmi),"BMI",bmi<18.5?(language==="en"?"Below the usual adult range":"أقل من النطاق المعتاد للبالغين"):bmi<25?(language==="en"?"Within the usual adult range":"ضمن النطاق المعتاد للبالغين"):bmi<30?(language==="en"?"Above the usual adult range":"أعلى من النطاق المعتاد للبالغين"):(language==="en"?"High BMI range":"نطاق مؤشر مرتفع"),language==="en"?"BMI is a screening measure, not a diagnosis.":"مؤشر كتلة الجسم أداة استرشادية وليس تشخيصًا طبيًا.");}
 if(name==="compound"){let p=num("principal"),r=num("rate")/100,y=num("years"),n=num("frequency");if(p<0||r<0||y<0||n<=0||![p,r,y,n].every(Number.isFinite))return showResult(result(invalid));let total=p*Math.pow(1+r/n,n*y);html=result(money(total),language==="en"?"FUTURE VALUE":"القيمة المستقبلية",`${language==="en"?"Interest earned":"العائد المكتسب"}: ${money(total-p)}`);}
 if(name==="tip"){let b=num("bill"),r=num("tipRate"),people=num("people");if(b<0||r<0||people<1||![b,r,people].every(Number.isFinite))return showResult(result(invalid));let tip=b*r/100,total=b+tip;html=result(money(total/people),language==="en"?"PER PERSON":"نصيب الفرد",`${language==="en"?"Total including tip":"الإجمالي شامل البقشيش"}: ${money(total)} · ${language==="en"?"Tip":"البقشيش"}: ${money(tip)}`);}
 if(name==="fuel"){let d=num("distance"),e=num("efficiency"),p=num("fuelPrice");if(d<0||e<=0||p<0||![d,e,p].every(Number.isFinite))return showResult(result(invalid));let liters=d*e/100;html=result(money(liters*p),language==="en"?"ESTIMATED FUEL COST":"تكلفة الوقود التقديرية",`${language==="en"?"Fuel needed":"الوقود المطلوب"}: ${money(liters)} L`);}
 if(name==="salary"){let a=num("salary"),d=num("deductions"),b=num("bonus");if(a<0||d<0||![a,d,b].every(Number.isFinite))return showResult(result(invalid));html=result(money(a-d+b),language==="en"?"ESTIMATED NET PAY":"صافي الراتب التقديري");}
 if(name==="savings"){let m=num("monthlySave"),r=num("saveRate")/1200,y=num("saveYears"),n=y*12;if(m<0||r<0||y<0||![m,r,y].every(Number.isFinite))return showResult(result(invalid));let total=r===0?m*n:m*(Math.pow(1+r,n)-1)/r;html=result(money(total),language==="en"?"PROJECTED SAVINGS":"المدخرات المتوقعة",`${language==="en"?"Contributions":"إجمالي المساهمات"}: ${money(m*n)} · ${language==="en"?"Estimated growth":"النمو التقديري"}: ${money(total-m*n)}`);}
 if(name==="gpa"){let p=num("points"),c=num("credits");if(p<0||c<=0||![p,c].every(Number.isFinite))return showResult(result(invalid));html=result(money(p/c),"GPA",language==="en"?"Based on the grade points and credit hours entered.":"بناءً على نقاط الدرجات والساعات التي أدخلتها.");}
 if(name==="time"){let h=num("hours1"),m=num("minutes1"),h2=num("hours2"),m2=num("minutes2");if(![h,m,h2,m2].every(Number.isFinite)||[h,m,h2,m2].some(v=>v<0))return showResult(result(invalid));let total=h*60+m+h2*60+m2;html=result(`${Math.floor(total/60)} h ${total%60} min`,language==="en"?"TOTAL TIME":"إجمالي الوقت");}
 if(name==="mortgage"){let price=num("homePrice"),down=num("downPayment"),rate=num("mortgageRate")/1200,months=num("mortgageYears")*12;if(price<=0||down<0||down>=price||rate<0||months<=0||![price,down,rate,months].every(Number.isFinite))return showResult(result(invalid));let principal=price-down,payment=rate===0?principal/months:principal*rate/(1-Math.pow(1+rate,-months));html=result(money(payment),language==="en"?"ESTIMATED MONTHLY PAYMENT":"القسط الشهري التقديري",`${language==="en"?"Mortgage amount":"مبلغ التمويل"}: ${money(principal)} · ${language==="en"?"Total repayment":"إجمالي السداد"}: ${money(payment*months)}`);}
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
  localStorage.setItem("calcnova-language",language);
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
const themeButton=$("#themeToggle");
function setTheme(mode){document.documentElement.dataset.theme=mode;localStorage.setItem("calcnova-theme",mode);if(themeButton)themeButton.textContent=mode==="dark"?"☀":"☾";}
setTheme(localStorage.getItem("calcnova-theme")||"light");
if(language==="ar"){
  document.body.classList.add("rtl");
  const lt=$("#languageToggle"); if(lt)lt.textContent="English";
  $$ ("[data-en][data-ar]").forEach(el=>{const v=el.dataset.ar;if(el.tagName==="INPUT")el.placeholder=v;else el.innerHTML=v;});
}
themeButton?.addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
const standaloneTool=document.body?.dataset.toolPage;
if(standaloneTool && titles[standaloneTool] && modal && modalBody && modalTitle) openTool(standaloneTool);
