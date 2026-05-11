const list = document.getElementById("list");
const listcont = document.getElementById("list-cont");

function ajouter(){
    if(list.value === ""){
        alert("You should write something");
    }
    else{
        let li = document.createElement("li");
        li.innerHTML = list.value;
        listcont.appendChild(li);
        let span = document.createElement("span");
        span.innerHTML = "\u00d7";
        li.appendChild(span);
    }
    list.value = "";
}
listcont.addEventListener("click", function(e){
    if(e.target.tagName === "LI"){
        e.target.classList.toggle("checked");
    }
    else if(e.target.tagName === "SPAN"){
        e.target.parentElement.remove();
    }
}, false);
function savedata(){
    localStorage.setItem("data", listcont.innerHTML);
}
function showlist(){
    listcont.innerHTML = localStorage.getItem("data");
}
showlist();