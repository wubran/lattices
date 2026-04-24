var canvas = document.getElementById('screen');

canvasResize();

window.onresize = canvasResize;
canvas.addEventListener('mousedown', onClick);
canvas.addEventListener("mouseup", onRelease);
canvas.addEventListener('mouseleave', onMouseLeave);
canvas.addEventListener('mousemove', onMouseMove);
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
    click = true;
    if (lat.hoverBasis) {
        lat.draggingBasis = lat.hoverBasis;
    }
}

function onRelease(event){
    click = false;
    lat.draggingBasis = null;
    lat.resize();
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