(function(){
 "use strict";
 var btn=document.querySelector(".menu-btn"),nav=document.getElementById("nav");
 if(btn&&nav){
  btn.addEventListener("click",function(){var o=nav.classList.toggle("open");btn.setAttribute("aria-expanded",o?"true":"false")});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&nav.classList.contains("open")){nav.classList.remove("open");btn.setAttribute("aria-expanded","false");btn.focus()}});
 }
 var items=document.querySelectorAll(".rv");
 if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
  items.forEach(function(i){io.observe(i)});
 }else{items.forEach(function(i){i.classList.add("in")})}

 var form=document.getElementById("inquiry");
 if(!form)return;
 var status=document.getElementById("form-status");
 var email=form.getAttribute("data-email");
 var endpoint=(window.INOVENTEK_FORM_ENDPOINT||"").trim();
 function show(kind,msg){status.className="status show "+kind;status.textContent=msg}
 function valid(){
  var ok=true;
  form.querySelectorAll("[data-required]").forEach(function(f){
   var wrap=f.closest(".field")||f.closest(".check");var v=f.type==="checkbox"?f.checked:f.value.trim();
   var bad=!v||(f.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim()));
   wrap.classList.toggle("bad",bad);if(bad)ok=false;
  });
  return ok;
 }
 form.addEventListener("submit",function(e){
  e.preventDefault();
  if(form.elements["website"].value){return}
  if(!valid()){show("fail","Please complete the highlighted fields.");var first=form.querySelector(".bad input,.bad textarea,.bad select");if(first)first.focus();return}
  var d={name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),company:form.elements.company.value.trim(),topic:form.elements.topic.value,message:form.elements.message.value.trim()};
  if(endpoint){
   var b=form.querySelector("button[type=submit]");b.disabled=true;show("info","Sending your message...");
   var fd=new FormData();Object.keys(d).forEach(function(k){fd.append(k,d[k])});fd.append("_subject","Website inquiry: "+d.topic);
   fetch(endpoint,{method:"POST",body:fd,headers:{"Accept":"application/json"}}).then(function(r){
    if(r.ok){form.reset();show("ok","Thank you. Your message has been sent and we will reply by email.")}else{throw new Error("x")}
   }).catch(function(){show("fail","The message could not be sent. Please email us directly at "+email+".")}).finally(function(){b.disabled=false});
  }else{
   var body="Name: "+d.name+"\nCompany: "+d.company+"\nEmail: "+d.email+"\nTopic: "+d.topic+"\n\n"+d.message;
   var url="mailto:"+email+"?subject="+encodeURIComponent("Website inquiry: "+d.topic)+"&body="+encodeURIComponent(body.length>1500?body.slice(0,1500)+"\n[...]":body);
   show("info","Your email app should open with the message ready to send. If nothing opens, write to "+email+".");
   window.location.href=url;
  }
 });
})();
