var canvas = document.getElementById('screen');

canvasResize();

window.onresize = canvasResize;
canvas.addEventListener('mousedown', onClick);
canvas.addEventListener("mouseup", onRelease);
canvas.addEventListener('mouseleave', onMouseLeave);
canvas.addEventListener('mousemove', onMouseMove);
canvas.addEventListener('wheel', onWheel, {passive:false});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('keydown', (event) => {
    const keyName = event.key;
    switch(keyName){
        case 'Control':
            return;
        case 'm':
            mousemode+=1;
            if(mousemode>2){
                mousemode=0;
            }
            return;
        case 'Escape':

            return;
        case ' ':
            lat.randomize_basis();
            return;
    }
}, false);


function onClick(event){
    if (event.button === 1) {
        event.preventDefault();
        hideDots = true;
        return;
    }
    if (event.button === 2) {
        event.preventDefault();
        lat.randomize_basis();
        return;
    }
    click = true;
    if (lat.hoverBasis) {
        lat.draggingBasis = lat.hoverBasis;
    }
}

function onRelease(event){
    if (event.button === 1) {
        event.preventDefault();
        hideDots = false;
        return;
    }
    click = false;
    lat.draggingBasis = null;
    lat.resize();
}

function onWheel(event){
    event.preventDefault();
    if (event.deltaY < 0) {
        hideDots = false;
        lat.addRandomPoint();
    } else if (event.deltaY > 0) {
        lat.removeRandomPoint();
    }
}

function onMouseMove(event){
    let rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
}

function onMouseLeave(event){
    click = false;
    lat.draggingBasis = null;
    mouseX = -999;
    mouseY = -999;
}

function canvasResize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    lat.resize();
}